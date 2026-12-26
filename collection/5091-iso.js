window.pixelBatch("5091-iso",[
function(){
const cheesemaker_iso = (() => {
  // 山のチーズ職人　12fps・64コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 64, OX = 41, OY = 57, EDGE = 4;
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

  const coat = ramp("#4fa4e4"), apron = ramp("#e8ecf8", 0.35), skin = ramp("#f6b88a", 0.4), hair = ramp("#7a4028"), hat = ramp("#f4f6fc", 0.35);
  const table = ramp("#d89452"), tableD = ramp("#7a4028"), rind = ramp("#e0961f", 0.45), top = ramp("#ffcb3d", 0.4), topL = ramp("#fff09a", 0.35), hole = ramp("#a5600f"), brush = ramp("#ab6434");

  function build(f, t) {
    const flip = f >= 40;
    const s = flip ? (f - 40) / 24 : 0;
    const lift = flip ? sin(s * PI) * 9 : 0;
    const rub = flip ? 0 : 5 * sin(f * PI / 5);
    // 作業台
    for (const x of [-16.5, 17]) for (const y of [-3, 13]) S.box(x, y, 5, 2, 2, 5, tableD);
    S.box(0, 5, 11.4, 20.5, 12, 1.6, table, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.floor(y) % 6) + 6) % 6 === 0 ? tableD : table));
    // 職人（台の奥）
    S.group(Rz(0), [0, 0, 0], [0, 0, -7]);
    S.ell(0, -11, 14, 9, 7, 6, coat);
    S.ell(0, -11, 24, 9.6, 7.4, 10, coat);
    S.ell(0, -8.6, 21, 6.6, 6, 9, apron);
    for (const k of [-1, 1]) S.chain([[k * 4.5, -4.4, 27], [k * 2.4, -7, 32]], 0.8, 0.8, apron);
    S.group(Rz(-0.3), [0, -11, 0], [0, 0, -9]);
    S.ell(0, -10, 40, 8, 7.8, 8, skin);
    S.ell(0, -12, 40.6, 8.4, 7.4, 7.8, hair, null, [[0, 1, 0, -12]]);
    for (const k of [-1, 1]) {
      S.ell(k * 8, -10, 39.5, 1.8, 1.8, 2.4, skin);
      const e = S.proj(k * 3, -2.3, 40.5);
      S.put(e[0], e[1], "#251728"); S.put(e[0], e[1] + 1, "#251728"); S.put(e[0] + 1, e[1], "#251728"); S.put(e[0] + 1, e[1] + 1, "#251728");
      S.dot(k * 5, -3, 37.4, "#f07a9c"); S.dot(k * 5, -3, 37.4, "#f07a9c", 1, 0);
    }
    S.chain([[-3, -2.4, 36.6], [0, -1.8, 37.6], [3, -2.4, 36.6]], 1.1, 1.1, hair);
    S.ell(0, -2, 38.6, 1.5, 1.4, 1.3, skin);
    S.cyl(0, -10.5, 46, 49, 6.4, 6.4, hat);
    S.ell(0, -10.5, 50.4, 7.8, 7.8, 3.4, hat);
    S.group(null);
    // 大きな丸いチーズ（磨いてから裏返す）
    const cy = 7, cz = 17.4 + lift;
    S.rot(Rx(s * PI), [-5, cy, cz]);
    S.cyl(-5, cy, cz - 4.4, cz + 4.4, 13, 13, rind, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 || nz < -0.5) {
        const r = Math.hypot(x + 5, y - cy);
        return r > 11 ? rind : (r > 7.6 && r < 8.8) ? rind : (x + 5 + y - cy < -7 ? topL : top);
      }
      return Math.abs(z - cz) < 0.7 ? hole : rind;
    });
    S.at(null);
    // 腕と布
    const lx = flip ? -18.5 : -14 + rub * 0.4, ly = flip ? cy : 5, lz = flip ? cz : 23.5;
    const rx = flip ? 8.5 : -2 + rub, ry = flip ? cy : 8 + Math.abs(rub) * 0.3, rz = flip ? cz : 25;
    S.chain([[-8, -10, 22], [-17, -5, 22], [lx, ly, lz]], 3.4, 2.5, coat);
    S.chain([[8, -10, 22], [13, -2, 25], [rx, ry, rz]], 3.4, 2.5, coat);
    S.ell(lx, ly, lz, 3, 3, 2.6, skin);
    S.ell(rx, ry, rz, 3, 3, 2.6, skin);
    if (!flip) S.ell(rx, ry + 1, 23, 4.4, 3.4, 1.6, apron);
    // 穴あきの一切れ
    S.vpr(13, 21, [[10, 7], [20, 4], [20, 15]], top, (x, y, z, nx, ny, nz) => {
      if (hash(Math.floor(x / 2.6 + z), Math.floor(y / 2.6 + z / 3)) % 5 === 0) return hole;
      return nz > 0.5 ? topL : top;
    });
    S.chain([[20, 4.4, 21], [20, 14.6, 21]], 0.6, 0.6, rind);
    const g = f % 20;
    if (g < 10) { const p = S.proj(15, 10, 23); S.spark(p[0], p[1], g < 2 || g > 7 ? 1 : g < 4 || g > 5 ? 2 : 4, "#ffffff", "#fff09a"); }
    if (!flip && f % 10 < 5) { const p = S.proj(-17, 10, 26); S.spark(p[0], p[1], 2, "#ffffff", "#fff09a"); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cheesemaker_iso;
},
function(){
const airplane_mode_iso = (() => {
  // 機内モード　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 60, OX = 40, OY = 54, EDGE = 2;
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

  const rim = ramp("#23386e"), face = ramp("#2f64b4"), faceL = ramp("#4fa4e4"), gloss = ramp("#a6dcff", 0.35);
  const plane = ramp("#eef2ff", 0.4), planeD = ramp("#b4bcda", 0.4), arcC = ramp("#4fa4e4", 0.4), arcL = ramp("#a6dcff", 0.35), arcOff = ramp("#8c8aaa"), shadow = ramp("#23508e");

  function build(f, t) {
    // 厚みのある丸い切替ボタン
    S.cyl(0, 0, 0, 5, 24, 24, rim);
    S.cyl(0, 0, 5, 10, 21.5, 21.5, face, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return face;
      const r = Math.hypot(x, y);
      if (r > 19.5) return x + y > -6 ? faceL : gloss;
      return r > 18 ? face : faceL;
    });
    let d = 0, sc = 1, h = 0;
    if (f >= 10 && f < 28) { const k = (f - 10) / 18; d = k * k * 24; h = k * k * 18; }
    else if (f >= 28 && f < 36) sc = 0;
    else if (f >= 36 && f < 48) { const k = 1 - (f - 36) / 12; d = -k * k * 16; h = k * k * 12; }
    if (f >= 36 && f < 40) sc = 0.45 + (f - 36) * 0.14;
    if (f >= 20 && f < 28) sc = 1 - (f - 20) * 0.09;
    if (f < 10) h = f % 10 < 5 ? 0 : 0.8;
    if (sc > 0) {
      // 機首は画面の右上向き
      const fx = 0.12, fy = -0.993, rx = 0.993, ry = 0.12;
      const P = (u, v, z) => [(u * fx + v * rx) * sc, -d + (u * fy + v * ry) * sc, z];
      const Z = 12.4 + h;
      const part = (pts, m, z, th) => S.slab(pts.map(p => P(p[0], p[1], z)), [0, 0, th * Math.max(0.6, sc)], m);
      if (f >= 10 && h > 1) {
        S.cyl(0, 0, 9.6, 10.3, 9 * sc, 9 * sc, shadow);
      }
      part([[17, -1], [17, 1], [13, 3.2], [-13, 2.4], [-15, 0], [-13, -2.4], [13, -3.2]], plane, Z, 3.6);
      part([[5, 2], [-3, 15.5], [-7.5, 15.5], [-3.5, 2]], plane, Z + 0.6, 2);
      part([[5, -2], [-3.5, -2], [-7.5, -15.5], [-3, -15.5]], plane, Z + 0.6, 2);
      part([[-9, 1.5], [-14, 7.5], [-16.5, 7.5], [-14, 1]], planeD, Z + 1, 1.8);
      part([[-9, -1.5], [-14, -1], [-16.5, -7.5], [-14, -7.5]], planeD, Z + 1, 1.8);
      for (let i = 0; i < 3; i++) { const p = P(8 - i * 3.4, 0, Z + 4); S.dot(p[0], p[1], p[2], "#4fa4e4"); }
      if (f >= 13 && f < 28) {
        for (let k = -1; k <= 1; k++) S.line(P(-18, k * 6, Z), P(-27, k * 6, Z - 3), k ? "#a6dcff" : "#ffffff", 4);
      }
    }
    // 電波の弧
    let arcs = 3;
    if (f >= 13 && f < 17) arcs = 2;
    else if (f >= 17 && f < 21) arcs = 1;
    else if (f >= 21 && f < 46) arcs = 0;
    else if (f >= 46 && f < 50) arcs = 1;
    else if (f >= 50 && f < 54) arcs = 2;
    const ax = -17, ay = -5, az = 23;
    S.chain([[ax, ay, 9], [ax, ay, az - 2]], 1.1, 1.1, arcOff);
    S.ell(ax, ay, az, 2.8, 2.8, 2.8, arcs > 0 ? gloss : arcOff);
    for (let n = 1; n <= arcs; n++) {
      const r = 2 + n * 3.8, pts = [];
      for (let k = 0; k <= 8; k++) {
        const a = PI * 0.27 + k * PI * 0.46 / 8;
        pts.push([ax + cos(a) * r * 0.707, ay - cos(a) * r * 0.707, az + sin(a) * r]);
      }
      S.chain(pts, 1.3, 1.3, n % 2 ? arcL : arcC);
    }
    if (f >= 21 && f < 26) {
      const k = f - 21;
      for (let i = 0; i < 4; i++) {
        const a = PI * 0.25 + i * PI * 0.17, r = 12 + k * 1.6;
        S.dot(ax + cos(a) * r * 0.707, ay - cos(a) * r * 0.707, az + sin(a) * r, "#4fa4e4");
      }
    }
    if (f >= 26 && f < 36) S.spark(63, 21, f < 29 || f > 32 ? 1 : 3, "#ffffff", "#4fa4e4");
    if (f < 10 || f >= 54) S.spark(68, 38, f % 6 < 3 ? 2 : 1, "#ffffff", "#4fa4e4");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return airplane_mode_iso;
},
function(){
const star_nosed_mole_iso = (() => {
  // ホシバナモグラ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, EDGE = 4;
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

  const fur = ramp("#553228"), furD = ramp("#34201e"), furL = ramp("#7c4c34"), pink = ramp("#f07a9c", 0.45), pinkL = ramp("#ffc0cc", 0.4), pinkD = ramp("#b8446c");
  const claw = ramp("#ecd09a", 0.4), soil = ramp("#8a5030"), soilD = ramp("#553228"), soilL = ramp("#ab6434"), pebble = ramp("#8c8aaa"), grass = ramp("#62ac45");

  function build(f, t) {
    const bob = sin(t * 4) > 0.5 ? 1 : 0;
    // 土の山
    S.ell(0, 0, 0, 21.5, 21.5, 6, soil, (x, y, z) => {
      const h = hash(Math.floor(x / 2), Math.floor(y / 2)) % 9;
      return h === 0 ? soilL : h < 3 ? soilD : soil;
    }, [[0, 0, -1, 0]]);
    S.ell(-15, 12, 1.5, 4, 4, 3, soilL);
    S.ell(10, -14, 1.5, 4, 4, 3, soilD);
    S.ell(18, 3, 2.5, 2.4, 2.4, 2, pebble);
    for (const [x, y] of [[-19, -5], [6, -20]]) for (let k = -1; k <= 1; k++) S.chain([[x, y, 3], [x + k * 2.4, y - k, 10 - Math.abs(k) * 2]], 0.9, 0.5, grass);
    S.group(Rz(-0.42), [0, 0, 0]);
    // 丸い胴と頭（正面は手前左）
    const tex = (x, y, z) => {
      const h = hash(Math.floor(x + z * 0.5), Math.floor(z / 2 + y * 0.3)) % 13;
      return h === 0 ? furL : h === 1 ? furD : fur;
    };
    S.ell(0, -7, 19 + bob, 14.6, 14, 17, fur, tex);
    S.chain([[0, -19, 9], [2, -24, 11 + sin(t * 2) * 2]], 1.8, 0.9, pinkD);
    S.ell(0, 4, 25 + bob, 11, 10.5, 11, fur, tex);
    for (let i = -2; i <= 2; i++) S.chain([[i * 2.4, -3, 35 + bob], [i * 3.4, -4, 39.5 + bob - Math.abs(i)]], 1.1, 0.6, fur);
    const blink = f > 30 && f < 34;
    for (const k of [-1, 1]) {
      const e = S.proj(k * 6.4, 12, 31 + bob);
      if (blink) { for (let i = -1; i <= 2; i++) S.put(e[0] + i, e[1], "#251728"); }
      else {
        for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) S.put(e[0] + i, e[1] - 1 + j, "#1a0f1e");
        S.put(e[0], e[1] - 1, "#ffffff");
      }
    }
    // ひくひく動く星形の鼻
    const cy = 16, cz = 23 + bob;
    S.ell(0, 13, cz, 5.4, 4.6, 5, pinkD);
    for (let i = 0; i < 11; i++) {
      const a = i * TAU / 11 + PI / 22;
      const w = sin(t * 6 + i * 2.3);
      const len = 10.6 + (i % 2) * 0.8 + w * 1.4;
      const a2 = a + w * 0.12;
      S.chain([[cos(a) * 3, cy, cz + sin(a) * 3], [cos(a2) * len * 0.65, cy + 2.4, cz + sin(a2) * len * 0.65], [cos(a2) * len, cy + 1.4 + w, cz + sin(a2) * len]], 2, 1.2, i % 2 ? pink : pinkL);
    }
    S.ell(0, cy + 2, cz, 3.6, 2.4, 3.4, pinkL);
    for (const k of [-1, 1]) S.dot(k * 1.6, cy + 4.6, cz, "#6e1423");
    // 大きな前足で土をかく
    const dig = sin(t * 4);
    for (const [k, lift] of [[-1, Math.max(0, dig) * 5], [1, Math.max(0, -dig) * 5]]) {
      const x = k * 13, y = 9 + lift * 0.4, z = 7 + lift;
      S.chain([[k * 9, -1, 17], [x, y - 2, z + 2]], 5, 4.4, fur, tex);
      S.ell(x, y, z, 6, 5.4, 3.2, pink);
      for (let i = -2; i <= 2; i++) {
        const tip = [x + i * 2.7 + k * 1.6, y + 7.6 - Math.abs(i) * 0.8, z - 2.6];
        S.chain([[x + i * 2, y + 2, z + 0.4], [x + i * 2.6 + k, y + 5.6 - Math.abs(i) * 0.6, z]], 1.6, 1.3, pinkL);
        S.chain([[x + i * 2.6 + k, y + 5.6 - Math.abs(i) * 0.6, z], tip], 1.1, 0.6, claw);
      }
    }
    S.group(null);
    // 跳ねる土くれ
    for (let i = 0; i < 6; i++) {
      const d = i % 2 ? 1 : -1;
      const s = (f / 12 + (d > 0 ? 0.5 : 0) + (i >> 1) * 0.13) % 1;
      const r = 21 + s * (4 + (i >> 1) * 2), z = 4 + sin(s * PI) * (9 + (i >> 1) * 3);
      S.ell(d > 0 ? r * 0.8 : -r * 0.3, d > 0 ? r * 0.1 : r * 0.9, z, 1.6, 1.6, 1.4, i % 3 ? soilL : soilD);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return star_nosed_mole_iso;
},
function(){
const tree_kangaroo_iso = (() => {
  // キノボリカンガルー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39, OY = 61, EDGE = 4;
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

  const fur = ramp("#ab5434"), furD = ramp("#7a3424"), furL = ramp("#d0743c"), belly = ramp("#ecd09a", 0.45), paw = ramp("#4a2420"), inner = ramp("#f07a9c");
  const bark = ramp("#7a5038"), barkD = ramp("#4a2a22"), moss = ramp("#62ac45"), leaf = ramp("#34a04a"), leafD = ramp("#23703f");

  function leafAt(x, y, z, a, w, m) {
    S.at(mul(Rz(a), Ry(w)), [x, y, z]);
    S.ell(4.4, 0, 0, 5.4, 3, 1.2, m, (px0, py0) => (Math.abs(py0) < 0.6 ? leafD : m));
    S.at(null);
  }

  function build(f, t) {
    const sw = sin(t);
    const breathe = sin(t * 2) > 0.4 ? 0.8 : 0;
    // 横に伸びる太い枝（画面左上から右下へ）
    const bk = (x, y, z) => (((Math.floor(z * 1.4 + sin(x * 0.4) * 2) % 5) + 5) % 5 === 0 ? barkD : bark);
    S.chain([[-22, -1, 15], [-10, 0, 17], [8, 0, 17], [19, -1, 19]], 5, 4.2, bark, bk);
    S.chain([[14, 0, 19], [17, -7, 27]], 2.4, 1.4, bark, bk);
    S.ell(-22.5, -1, 15, 3, 4.6, 4.6, belly);
    for (const x of [-17, -4, 13]) S.ell(x, 1.6, 20, 3.4, 3, 2, moss);
    const leaves = [[16, -7, 26, -0.6, -0.5], [16, -7, 26, -2.3, -0.3], [15, -1, 20, 0.3, 0.2], [-21, -2, 18, 3.8, -0.5], [-20, 0, 14, 2.0, 0.4], [16, 1, 15, 1.3, 0.5]];
    leaves.forEach(([x, y, z, a, w], i) => leafAt(x, y, z, a, w + sin(t * 2 + i) * 0.14, i % 2 ? leaf : moss));
    // 垂れて揺れる長い尾
    const tail = [[-7, 1, 24], [-12, 6, 20], [-12 + sw * 1.5, 8, 11], [-11 + sw * 4.5, 8.5, 3], [-9 + sw * 6, 9, -3]];
    S.chain(tail, 3.6, 2.8, fur, (x, y, z) => (((Math.floor((x + z) * 0.45) % 3) + 3) % 3 === 0 ? furL : fur));
    S.ell(tail[4][0], tail[4][1], tail[4][2], 3.2, 3.2, 3.6, belly);
    // ふわふわの胴
    const tex = (x, y, z) => {
      const h = hash(Math.floor(x + z * 0.6), Math.floor(z / 2 + y * 0.4)) % 11;
      return h < 2 ? furL : h === 2 ? furD : fur;
    };
    S.ell(-1, -2, 30, 11.4 + breathe * 0.4, 10.4, 12, fur, tex);
    S.ell(1, 4, 29, 6.6, 5.4, 9, belly);
    for (const k of [-1, 1]) {
      S.ell(k * 7 - 1, 1, 23.5, 6, 7, 5.4, fur, tex);
      S.ell(k * 6.4, 7.4, 20.6, 3.2, 4.2, 2.4, paw);
      for (let i = -1; i <= 1; i++) S.dot(k * 6.4 + i * 2, 11.8, 20, "#fff2cc");
    }
    // 大きな頭
    const hz = 41 + breathe;
    const tw = f % 24;
    const twitch = tw === 3 || tw === 4 || tw === 9 ? 0.4 : 0;
    S.group(Rz(-0.4), [1, 1, 0]);
    for (const k of [-1, 1]) {
      const a = k * (0.5 + (k > 0 ? twitch : 0));
      S.at(Ry(a), [1 + k * 6, -1, hz + 5]);
      S.ell(0, 0, 3.4, 4, 2.8, 5.4, fur);
      S.ell(0, 2.2, 3.4, 2.2, 1.2, 3.4, inner);
      S.at(null);
    }
    S.ell(1, 1, hz, 10.6, 9.4, 9.6, fur, tex);
    S.ell(1, 8, hz - 3, 6.6, 4.4, 5, belly);
    S.ell(1, 12.2, hz - 1.6, 2.6, 1.4, 1.8, paw);
    S.dot(1, 13.6, hz - 4.6, "#7a3424"); S.dot(0, 13.6, hz - 5.6, "#7a3424"); S.dot(2, 13.6, hz - 5.6, "#7a3424");
    const blink = f > 36 && f < 40;
    for (const k of [-1, 1]) {
      const e = S.proj(1 + k * 5, 9.4, hz + 2);
      if (blink) { for (let i = -1; i <= 1; i++) S.put(e[0] + i, e[1], "#251728"); }
      else {
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 2; j++) if (!(Math.abs(i) === 1 && (j === -1 || j === 2))) S.put(e[0] + i, e[1] + j, "#1a0f1e");
        S.put(e[0] - 1, e[1], "#ffffff");
      }
      S.dot(1 + k * 8, 8, hz - 2.4, "#f07a9c"); S.dot(1 + k * 8, 8, hz - 2.4, "#f07a9c", 1, 0);
    }
    S.group(null);
    // 枝にしがみつく腕
    for (const k of [-1, 1]) {
      S.chain([[k * 8 - 1, 0, 34], [k * 12.5 - 1, 4, 27], [k * 10, 6, 22]], 3.4, 2.8, fur, tex);
      S.ell(k * 10, 6.6, 21.4, 3, 3.4, 2.6, paw);
      for (let i = -1; i <= 1; i++) S.dot(k * 10 + i * 2, 10, 20.4, "#fff2cc");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tree_kangaroo_iso;
},
function(){
const victoria_pigeon_iso = (() => {
  // オウギバト　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 59, EDGE = 4;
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

  const blue = ramp("#5a74b8"), blueD = ramp("#3c4e8c"), blueL = ramp("#8aa8dc", 0.45), chest = ramp("#8a3a5c"), wingW = ramp("#e8ecf8", 0.35), bar = ramp("#6e1423");
  const leg = ramp("#f07a9c"), beak = ramp("#6c6a86"), beakT = ramp("#d9dce8", 0.4), mask = ramp("#2c2234"), lace = ramp("#a6c4f0", 0.4), tipC = ramp("#f4f8ff", 0.3);
  const ground = ramp("#62ac45"), groundD = ramp("#7a5038");

  function build(f, t) {
    const s = sin(t * 2);
    const hy = s * 2.4, hz = -Math.max(0, s) * 5 + Math.max(0, -s) * 0.6 - 3;
    S.cyl(0, 0, 0, 2.6, 19, 19, groundD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (hash(Math.floor(x / 2), Math.floor(y / 2)) % 4 === 0 ? groundD : ground) : groundD));
    // 脚
    for (const k of [-1, 1]) {
      S.chain([[k * 5, 0, 16], [k * 5, 2, 8], [k * 5, 2, 3.6]], 1.6, 1.4, leg);
      for (const [dx, dy] of [[-3, 4], [0, 6], [3, 4]]) S.chain([[k * 5, 2, 3.6], [k * 5 + dx, 2 + dy, 3.2]], 1, 0.7, leg);
    }
    // 尾羽
    S.hull([[-6, -12, 22], [6, -12, 22], [-7, -24, 17], [7, -24, 17], [-6, -12, 18], [6, -12, 18], [-7, -24, 14.6], [7, -24, 14.6]], blueD, (x, y) => (y < -20.5 ? blueL : blueD));
    // ふくらんだ胴
    S.ell(0, -3, 22, 11, 14, 10.6, blue);
    S.ell(0, 5, 21, 8.4, 8.4, 9.2, chest);
    // 翼
    for (const k of [-1, 1]) {
      S.at(Rx(0.2), [k * 10, -5, 25]);
      S.ell(0, 0, 0, 3, 12.6, 7.4, blueL, (x, y, z) => {
        if (z < -3.2) return y < -2 ? bar : blueD;
        if (z < -0.4 && y < 5) return wingW;
        return ((Math.floor(y * 0.7 + z) % 4) + 4) % 4 === 0 ? blue : blueL;
      });
      S.at(null);
    }
    // 首
    const head = [0, 12 + hy, 40 + hz];
    S.chain([[0, 5, 26], [0, 9 + hy * 0.5, 32 + hz * 0.5], [0, 11 + hy, 39 + hz]], 6.6, 5, blue, (x, y, z) => (z < 31 ? chest : blue));
    // レース状の扇形の冠羽
    for (let i = 0; i < 11; i++) {
      const a = -0.55 + i * 2.35 / 10 + sin(t * 2 - i * 0.3) * 0.07;
      const len = 13.8 + (i % 2) * 0.8 - Math.abs(i - 5) * 0.3;
      const side = (i - 5) * 0.55;
      const base = [0, head[1] - 1, head[2] + 4];
      const tip = [side, base[1] - sin(a) * len, base[2] + cos(a) * len];
      S.chain([base, tip], 0.6, 0.6, lace, null, 1);
      const m = [side * 0.6, base[1] - sin(a + 0.07) * len * 0.66, base[2] + cos(a + 0.07) * len * 0.66];
      S.ell(m[0], m[1], m[2], 1.1, 1.1, 1.1, tipC);
      S.ell(tip[0], tip[1], tip[2], 1.8, 1.8, 1.8, tipC);
      S.dot(tip[0], tip[1], tip[2], "#4fa4e4");
    }
    // 頭・目・くちばし
    S.ell(head[0], head[1], head[2], 6.6, 7, 6.4, blue);
    for (const k of [-1, 1]) S.ell(k * 4.6, head[1] + 3, head[2], 2.8, 4.6, 2.4, mask);
    S.chain([[0, head[1] + 6, head[2] - 0.6], [0, head[1] + 10.5, head[2] - 2.6]], 2, 1.3, beak);
    S.ell(0, head[1] + 11.4, head[2] - 3.4, 1.2, 1.4, 1.2, beakT);
    const e2 = S.proj(1.4, head[1] + 7, head[2] + 2);
    const blink = f > 40 && f < 43;
    {
      const p = e2;
      if (blink) { for (let i = -1; i <= 1; i++) S.put(p[0] + i, p[1], "#d9dce8"); }
      else {
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) S.put(p[0] + i, p[1] + j, "#ff5040");
        S.put(p[0], p[1], "#1a0f1e"); S.put(p[0] + 1, p[1], "#1a0f1e"); S.put(p[0] - 1, p[1] - 1, "#ffffff");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return victoria_pigeon_iso;
},
function(){
const christmas_tree_worm_iso = (() => {
  // イバラカンザシ　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 60, OX = 40, OY = 56, EDGE = 4;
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

  const rock = ramp("#8c8aaa"), rockD = ramp("#55506c"), rockL = ramp("#a7a8c0"), coralP = ramp("#f07a9c"), coralG = ramp("#62ac45"), coralY = ramp("#ffcb3d", 0.45);
  const stem = ramp("#ecd09a", 0.4), tube = ramp("#c9a46e"), hole = flat("#2c2234"), white = ramp("#f4f6fc", 0.3);
  const redR = ramp("#dc3a36"), redL = ramp("#ff7058", 0.45), redT = ramp("#ffc0cc", 0.3);
  const blueR = ramp("#2f7fd4"), blueL = ramp("#4fc4e4", 0.45), blueT = ramp("#a6f0ff", 0.3);

  function ext(k) {
    if (k < 30) return 1;
    if (k < 34) return 1 - (k - 29) / 4;
    if (k < 44) return 0;
    const s = Math.min(1, (k - 43) / 14);
    return 1 - (1 - s) * (1 - s);
  }

  // 螺旋状に羽毛が巻いて積み重なる冠
  function crown(cx, cy, base, h, w, main, light, tip, e, phase, t) {
    S.cyl(cx, cy, base - 3, base + 1, 4.6, 4, tube);
    S.ell(cx, cy, base + 1, 3, 3, 0.8, hole);
    if (e <= 0.02) return;
    const H = h * e;
    S.chain([[cx, cy, base], [cx + sin(t * 2 + phase) * 1.4, cy, base + H + 2]], 2.2, 1, stem);
    const n = 42, turns = 4.3;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const a = u * turns * TAU + phase + sin(t * 2 + phase) * 0.35;
      const r = w * (1 - u * 0.82) * (0.45 + 0.55 * e);
      const z = base + 3 + H * u * 0.94;
      const sway = sin(t * 2 + phase + u * 2) * 1.5 * u;
      const flick = sin(t * 3 + i * 0.7 + phase) * 0.6;
      const ex = cx + sway + cos(a) * r, ey = cy + sway * 0.4 + sin(a) * r;
      S.chain([[cx + sway, cy, z + 1.4], [ex, ey, z + flick - 0.6]], 1.4, 1.15, (i >> 2) % 2 ? light : main, null, 1.4);
      S.ell(ex, ey, z + flick - 1, 1.4, 1.4, 1.2, i % 3 === 0 ? tip : light);
    }
    S.ell(cx + sin(t * 2 + phase + 2) * 1.5, cy, base + H + 3, 1.5, 1.5, 2.4, tip);
  }

  function build(f, t) {
    const tex = m => (x, y, z) => {
      const h = hash(Math.floor(x / 1.6 + z), Math.floor(y / 1.6 + z / 2)) % 11;
      return h === 0 ? rockL : h === 1 ? rockD : m;
    };
    // 岩
    S.ell(0, 0, 0, 21, 20, 11, rock, tex(rock), [[0, 0, -1, 0]]);
    S.ell(-12, 8, 2, 10, 10, 9, rock, tex(rock), [[0, 0, -1, 0]]);
    S.ell(11, -8, 3, 10, 10, 10, rockD, tex(rockD), [[0, 0, -1, 0]]);
    S.ell(13, 14, 1, 8, 7, 6, rock, tex(rock), [[0, 0, -1, 0]]);
    // 小さなサンゴと海藻
    for (const k of [-2, 0, 2]) S.chain([[15, 16, 4], [15 + k, 16 - k, 11 - Math.abs(k)]], 1.4, 1, coralP);
    S.ell(-17, 12, 8, 3.4, 3.4, 2.2, coralY);
    for (const k of [-1, 1]) S.chain([[-2, 18, 3], [-2 + k * 2 + sin(t * 2 + k), 19, 9], [-2 + k * 3, 19, 12]], 1.1, 0.7, coralG);
    crown(-8, 6, 10, 32, 12, redR, redL, redT, ext(f), 0, t);
    crown(9, -8, 13, 27, 11, blueR, blueL, blueT, ext((f + 58) % 60), 2.4, t);
    // 引っ込むときに立つ泡
    if (f >= 33 && f < 45) {
      const s = f - 33;
      for (const [x, y, z] of [[-8, 6, 14], [9, -8, 17]]) {
        S.ell(x - 4 + sin(s) * 2, y, z + s * 1.8, 1.6, 1.6, 1.6, blueT);
        S.ell(x + 4 - sin(s) * 2, y, z + s * 2.4 + 2, 1.1, 1.1, 1.1, white);
      }
    }
    for (let i = 0; i < 5; i++) {
      const s = (f / 60 + i / 5) % 1;
      const x = [8, 40, 68, 42, 66][i] + rd(sin(s * 8 + i)), y = 50 - s * 42;
      S.bg(x, y, "#4fa4e4"); S.bg(x + 1, y, "#a6dcff"); S.bg(x, y + 1, "#a6dcff"); S.bg(x + 1, y + 1, "#4fa4e4");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return christmas_tree_worm_iso;
},
function(){
const lahmacun_iso = (() => {
  // 薄焼きのラフマジュン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 47, EDGE = 3;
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

  const board = ramp("#ab6434"), boardD = ramp("#7a4028"), dough = ramp("#ecc07c", 0.45), doughL = ramp("#f6dcaa", 0.4), crust = ramp("#c98a44");
  const meat = ramp("#b8302c"), meatD = ramp("#7a1c24"), meatL = ramp("#e05a3c"), oil = ramp("#ff8a2a"), herb = ramp("#62ac45"), herbD = ramp("#34793f");
  const onion = ramp("#f4ecf8", 0.3), lemon = ramp("#ffe94a", 0.35), lemonR = ramp("#f2a81d"), pith = ramp("#fff2cc", 0.3);

  function meatTex(x, y, z) {
    const h = hash(Math.floor(x / 1.7), Math.floor(y / 1.7)) % 13;
    return h < 3 ? meatD : h < 5 ? meatL : h === 5 ? oil : meat;
  }

  function build(f, t) {
    const curl = 0.5 - 0.5 * cos(t);
    // 木の皿板
    S.cyl(0, 0, 0, 3, 24, 24, boardD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (((Math.floor(y * 0.6 + sin(x * 0.2)) % 4) + 4) % 4 === 0 ? boardD : board) : boardD));
    // 薄い生地（左端はまくれ上がる分を欠く）
    const cut = -16 + curl * 6;
    const disc = (z0, z1, r, m, pat) => {
      const pts = [];
      for (let i = 0; i < 28; i++) {
        const a = i * TAU / 28;
        let x = cos(a) * r, y = sin(a) * r;
        const d = (x - y) * 0.707;
        if (d < cut) { x += (cut - d) * 0.707; y -= (cut - d) * 0.707; }
        pts.push([x, y]);
      }
      S.vpr(z0, z1, pts, m, pat);
    };
    disc(3, 5.4, 21, dough, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return crust;
      const r = Math.hypot(x, y);
      const h = hash(Math.floor(x / 2), Math.floor(y / 2)) % 11;
      return r > 18 ? (h < 2 ? crust : h < 5 ? dough : doughL) : meatTex(x, y, z);
    });
    // 香草と玉ねぎ
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 24) * 16;
      const x = cos(a) * r, y = sin(a) * r;
      if ((x - y) * 0.707 < cut + 3) continue;
      S.ell(x, y, 5.6, 1.9, 1.2, 0.9, i % 3 ? herb : herbD);
      S.dot(x + 1, y + 1, 6.4, "#aedb5c");
    }
    for (const [x, y] of [[-3, -9], [8, 9], [-4, 13]]) S.chain([[x - 2, y, 5.8], [x, y + 1.6, 6], [x + 2, y, 5.8]], 0.9, 0.9, onion);
    // くるりと巻いた端
    const roll = 2.2 + curl * 2.8;
    const u = cut - roll * 0.3;
    const P = (v, dz) => [(u + v * 0) * 0.707 + v * 0.707, -u * 0.707 + v * 0.707, 3 + roll + dz];
    const len = 15 - curl * 2;
    S.chain([P(-len, 0), P(len, 0)], roll, roll, dough, (x, y, z) => (z < 3 + roll * 0.55 ? meat : hash(Math.floor(x / 2), Math.floor(z)) % 7 === 0 ? crust : z > 3 + roll * 1.5 ? doughL : dough), 0.9);
    const e = P(len, 0);
    S.ell(e[0] + 0.6, e[1] + 0.6, e[2], roll * 0.68, roll * 0.68, roll * 0.68, meat);
    S.ell(e[0] + 1.3, e[1] + 1.3, e[2], roll * 0.34, roll * 0.34, roll * 0.34, doughL);
    // くし切りレモン（切り口を上にして置く）
    S.group(Rz(-0.62), [10, 3, 0]);
    S.ell(10, 3, 12, 9.4, 6, 6.6, lemon, (x, y, z) => {
      if (z < 11.9) return Math.hypot(x - 10, z - 12) > 6.4 ? lemonR : lemon;
      const u = (x - 10) / 9.4, v = (y - 3) / 6, d = Math.hypot(u, v);
      if (d > 0.84) return lemonR;
      if (d > 0.68 || Math.abs(v) < 0.1) return pith;
      return ((Math.floor((Math.atan2(v, u) + PI) / (PI / 4))) % 2) ? lemon : lemonR;
    }, [[0, 0, 1, 12]]);
    const g = S.proj(8, 1, 13);
    S.group(null);
    if (f % 24 < 10) S.spark(g[0], g[1], f % 24 < 3 || f % 24 > 6 ? 1 : 2, "#ffffff", "#fff09a");
    // 湯気
    for (const [x0, y0, off] of [[24, 34, 0], [40, 26, 5], [56, 32, 9]]) {
      for (let k = 0; k < 16; k++) {
        const s = (((k - rd(f * 24 / 48) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        S.put(x, y0 - k, "#ffffff"); S.put(x + 1, y0 - k, "#a7a8c0");
        if (s > 1 && s < 6) S.put(x - 1, y0 - k, "#d9dce8");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lahmacun_iso;
},
function(){
const banh_xeo_iso = (() => {
  // ベトナムの米粉クレープ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 47, EDGE = 3;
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

  const leaf = ramp("#34a04a"), leafL = ramp("#62c045"), leafD = ramp("#23703f"), plate = ramp("#e8ecf8", 0.35), plateR = ramp("#4fa4e4");
  const egg = ramp("#ffc22e", 0.4), eggL = ramp("#ffe05a", 0.35), eggD = ramp("#e0901c"), eggB = ramp("#b86a20"), inside = ramp("#fff09a", 0.35);
  const sprout = ramp("#f4f6e8", 0.3), sproutTip = ramp("#ffe94a"), shrimp = ramp("#ff7a3a"), shrimpL = ramp("#ffb48a", 0.35), shrimpD = ramp("#d84a28");
  const bowl = ramp("#2f64b4"), sauce = ramp("#e0661a"), chili = ramp("#dc3a36");

  function crepe(x, y, z) {
    const h = hash(Math.floor(x / 2.2), Math.floor((y + z) / 2.2)) % 13;
    const r = (x / 22) * (x / 22) + (y / 17) * (y / 17);
    if (r > 0.82) return h < 5 ? eggB : h < 9 ? eggD : egg;
    return h === 0 ? eggB : h < 3 ? eggD : h < 6 ? eggL : egg;
  }

  function build(f, t) {
    // 皿とバナナの葉
    S.cyl(0, 0, 0, 2, 22.6, 24.4, plate, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 21.6 ? plateR : plate));
    S.ell(-1, 0, 2.4, 23, 14, 0.9, leaf, (x, y) => (Math.abs(y) < 0.7 ? leafL : ((Math.floor(x * 0.7 + Math.abs(y)) % 6) + 6) % 6 === 0 ? leafD : leaf));
    // 下側の生地
    S.ell(0, -2, 4, 20.5, 16, 2, eggD, crepe);
    // もやし
    for (let i = 0; i < 17; i++) {
      const x = -16 + i * 2, y = 1 + hash(i, 1) % 4 + sin(i / 16 * PI) * 5;
      const m = [x + (i % 2 ? 3 : -2.4), y + 4, 8 + (i % 3)];
      S.chain([[x, y - 4, 8], m, [x + (i % 3) * 2 - 2, y + 7, 6.4]], 0.9, 0.9, sprout);
      S.ell(x + (i % 3) * 2 - 2, y + 7.4, 6.4, 1.1, 1.1, 1.1, sproutTip);
    }
    // 海老
    for (const [x, y, d] of [[-11, 8, 1], [2, 11, -1], [13, 7, 1]]) {
      const pts = [];
      for (let k = 0; k <= 7; k++) {
        const a = PI * 0.1 + k * PI * 0.19;
        pts.push([x + cos(a * d) * 4.4, y + sin(a) * 3.6, 9 + sin(a) * 1.4]);
      }
      S.chain(pts, 2.5, 1.2, shrimp, (px0, py0) => (((Math.floor((px0 + py0) * 0.8) % 3) + 3) % 3 === 0 ? shrimpL : shrimp));
      S.chain([pts[7], [pts[7][0] - d * 2.4, pts[7][1] - 1.4, 11.6]], 0.9, 0.7, shrimpD);
    }
    // 半月に折った上側の生地（少し持ち上がる）
    const lift = sin(t) > 0.5 ? 1 : 0;
    const z0 = 10.6 + lift;
    S.ell(0, -1, z0, 20, 16, 12, egg, (x, y, z) => (y > -1.4 ? inside : z < z0 + 1.4 ? eggB : crepe(x, y, z)), [[0, 1, 0, 0], [0, -0.22, -1, -z0 + 0.22]]);
    S.chain([[-18.8, -0.6, z0 + 0.4], [-13, -0.6, z0 + 8.6], [0, -0.6, z0 + 11.8], [13, -0.6, z0 + 8.6], [18.8, -0.6, z0 + 0.4]], 1.2, 1.2, eggD);
    S.dot(-8, -8, z0 + 10, "#ffffff"); S.dot(-9, -7.4, z0 + 9.4, "#fff09a");
    // 香草
    for (const [x, y, a] of [[-19, 8, 2.3], [-14, 14, 1.7], [-19, 1, 3.1], [18, -10, -0.7], [20, -2, 0]]) {
      const w = sin(t * 2 + x) * 0.1;
      S.at(mul(Rz(a + w), Ry(-0.28)), [x, y, 4.2]);
      S.ell(0, 0, 0, 5.2, 3.2, 1.3, leafL, (px0, py0) => (Math.abs(py0) < 0.6 ? leaf : leafL));
      S.at(null);
    }
    // たれの小鉢
    S.cyl(14, 17, 2, 8, 4.6, 6.2, bowl, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x - 14, y - 17) > 4.8 ? plate : sauce) : bowl));
    S.dot(13, 16, 8.4, "#dc3a36"); S.dot(16, 18, 8.4, "#dc3a36"); S.dot(12, 19, 8.4, "#fff09a");
    // 湯気
    for (const [x0, y0, off] of [[27, 27, 0], [40, 22, 5], [54, 26, 9]]) {
      for (let k = 0; k < 14; k++) {
        const s = (((k - rd(f * 24 / 48) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        S.bg(x, y0 - k, "#ffffff"); S.bg(x + 1, y0 - k, "#a7a8c0");
        if (s > 1 && s < 6) S.bg(x - 1, y0 - k, "#d9dce8");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return banh_xeo_iso;
},
function(){
const kunafa_iso = (() => {
  // とろけるクナーファ　12fps・64コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 64, OX = 40, OY = 54, EDGE = 4;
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

  const plate = ramp("#d9dce8", 0.4), plateR = ramp("#a7a8c0"), syrup = ramp("#e0961f", 0.45);
  const crisp = ramp("#f08a1c", 0.45), crispL = ramp("#ffb430", 0.4), crispD = ramp("#c05c14"), thread = ramp("#ffd45a", 0.35);
  const cheese = ramp("#ffeeb4", 0.3), cheeseD = ramp("#ecd09a", 0.4), nut = ramp("#62ac45"), nutL = ramp("#aedb5c", 0.45), nutD = ramp("#34793f");
  const R = 20, SEG = 24, GAP = 4;

  function noodle(x, y, z) {
    const h = hash(Math.floor((x + y * 0.5) / 3), Math.floor(y * 0.9)) % 8;
    return h < 1 ? thread : h < 3 ? crispL : h < 6 ? crisp : crispD;
  }
  // 扇形 a0..a1 の菓子（下段は焼き色、中はチーズ、上は細麺）
  function wedge(a0, a1, cx, cy, z) {
    const pts = [[cx, cy]];
    for (let a = a0; a <= a1; a++) pts.push([cx + cos(a * TAU / SEG) * R, cy + sin(a * TAU / SEG) * R]);
    S.vpr(z, z + 10, pts, crisp, (x, y, zz, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x - cx, y - cy) > R - 2.4 ? (hash(Math.floor(x), Math.floor(y)) % 2 ? crispD : syrup) : noodle(x, y, zz);
      const h = zz - z;
      if (h > 3.4 && h < 6.2) return Math.abs(Math.hypot(x - cx, y - cy) - R) < 1 && Math.sin((x - y) * 0.7) > 0.3 ? cheeseD : cheese;
      const k = hash(Math.floor((x + y) / 4), Math.floor(zz)) % 6;
      return k < 2 ? crispD : k < 5 ? crisp : syrup;
    });
  }
  function pistachio(cx, cy, z, i) {
    S.ell(cx, cy, z, 1.6, 1.3, 1, i % 3 ? nut : i % 2 ? nutD : nutL);
  }

  function build(f, t) {
    const up = 0.5 - 0.5 * cos(t);
    const lift = up * 19;
    S.cyl(0, 0, 0, 2.2, 23, 24.6, plate, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      return nz > 0.5 && r > 21.8 && r < 23.2 ? plateR : plate;
    });
    // 一切れ（手前）を除いた丸い菓子
    S.cyl(0, 0, 2.2, 3.4, R, R, syrup);
    wedge(GAP + 1, SEG / 2 + GAP + 1, 0, 0, 2.2);
    wedge(SEG / 2 + GAP + 1, SEG + 1, 0, 0, 2.2);
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 46) * 10;
      const x = cos(a) * r - 3, y = sin(a) * r - 2;
      const ang = (Math.atan2(y, x) + TAU) % TAU * SEG / TAU;
      if (ang > 1 && ang < GAP + 1) continue;
      pistachio(x, y, 12.6, i);
    }
    // 持ち上げた一切れ
    const am = (1 + (GAP + 1)) / 2 * TAU / SEG;
    const ox = cos(am) * (4 + up), oy = sin(am) * (4 + up), z = 4 + lift;
    // 伸びるチーズ
    const strands = [[1.6, 0.9, 0], [3.1, 0.96, 1.6], [4.7, 0.9, 3.1]];
    for (const [a, k, o] of strands) {
      const g = a * TAU / SEG;
      const from = [cos(g) * R * k, sin(g) * R * k, 6];
      const to = [ox + cos(g) * R * k, oy + sin(g) * R * k, z + 4];
      const mid = [(from[0] + to[0]) / 2 + sin(t * 2 + o) * 1.6, (from[1] + to[1]) / 2 - sin(t * 2 + o) * 1.6, (from[2] + to[2]) / 2 - 1];
      const thin = 1.5 - up * 0.8;
      S.chain([from, mid], 2, thin, cheese, null, 0.8);
      S.chain([mid, to], thin, 1.8, cheese, null, 0.8);
    }
    wedge(1, GAP + 1, ox, oy, z);
    for (let i = 0; i < 9; i++) {
      const a = (1.6 + (i * 1.3) % 2.8) * TAU / SEG, r = 5 + (i * 5) % 10;
      pistachio(ox + cos(a) * r, oy + sin(a) * r, z + 10.6, i);
    }
    // 湯気
    for (const [x0, y0, off] of [[16, 30, 0], [30, 24, 6]]) {
      for (let k = 0; k < 16; k++) {
        const s = (((k - rd(f * 24 / 64) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        S.bg(x, y0 - k, "#ffffff"); S.bg(x + 1, y0 - k, "#a7a8c0");
      }
    }
    const s = f % 32;
    if (s < 12) { const p = S.proj(-12, 7, 13); S.spark(p[0], p[1], s < 3 || s > 8 ? 1 : 3, "#ffffff", "#fff09a"); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kunafa_iso;
},
function(){
const gohei_mochi_iso = (() => {
  // 五平餅　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, EDGE = 4;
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

  const clay = ramp("#8a889c"), clayD = ramp("#55506c"), ash = ramp("#4a3a50"), coal = ramp("#34242c"), ember = flat("#ff6a2a"), emberL = flat("#ffcb3d");
  const iron = ramp("#3d3a52"), wood = ramp("#ecd09a", 0.45), woodD = ramp("#c9a46e");
  const rice = ramp("#fff2cc", 0.35), riceD = ramp("#ecd09a", 0.45), miso = ramp("#c46a1c", 0.45), misoL = ramp("#e8962c", 0.4), misoD = ramp("#8a3c14"), char = ramp("#4a2014"), seed = ramp("#fff2cc", 0.3);

  function build(f, t) {
    // 炭火の焼き台
    S.box(0, 0, 1, 13, 20, 1, clayD);
    for (const x of [-12, 12]) S.box(x, 0, 6, 2, 20, 4.4, clay, (px0, py0, z) => (((Math.floor(py0 / 7 + (z > 6 ? 0.5 : 0)) % 2) && z < 6.4) ? clayD : clay));
    S.box(0, -18.5, 6, 10, 1.5, 4.4, clay);
    S.box(0, 0, 3, 10, 18, 1, ash);
    for (let i = 0; i < 18; i++) {
      const x = -6.5 + (i % 3) * 6 + hash(i, 2) % 3, y = -14 + Math.floor(i / 3) * 5.6;
      S.ell(x, y, 4.6, 3.8, 3.2, 2.4, coal);
      const glow = (hash(i, 5) % 7 + Math.floor(f / 4)) % 7;
      if (glow < 4) S.ell(x + 1.2, y + 1.2, 6, 1.7, 1.5, 1.2, glow < 2 ? emberL : ember);
    }
    // 渡した鉄の棒
    for (const y of [-13, 11]) S.chain([[-13, y, 11.4], [13, y, 11.4]], 0.9, 0.9, iron);
    // 平たい串
    S.box(0, 10, 13.4, 3, 18, 1.2, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x) < 0.7 ? woodD : wood));
    S.ell(0, 28, 13.4, 3, 3, 1.2, woodD);
    // わらじ形のご飯
    S.ell(0, -6, 16, 12, 17.4, 4.6, rice, (x, y, z) => (hash(Math.floor(x / 1.6), Math.floor(y / 1.6 + z)) % 5 === 0 ? riceD : rice));
    // 味噌だれと焦げ目
    const marks = [[-3, -20, 3.6], [4, -13, 3], [-5, -7, 2.8], [3, -1, 3.2], [-2, 5, 2.4], [7, -5, 2], [1, -16, 1.8]];
    S.ell(0, -6, 17.4, 10.4, 15.4, 4.4, miso, (x, y, z) => {
      for (const [mx, my, r] of marks) {
        const d = Math.hypot(x - mx, (y - 2 - my) * 1.2) / r;
        if (d < 0.55) return char;
        if (d < 1) return misoD;
      }
      const h = hash(Math.floor(x / 1.5), Math.floor(y / 1.5)) % 17;
      if (h === 0) return seed;
      return x * 0.6 - y * 0.25 < -1 ? misoL : miso;
    }, [[0, 0, -1, -17.2]]);
    // 照りが流れる
    const p = (f % 48) / 48;
    if (p < 0.85) {
      const q = S.proj(-4, 4 - p * 24, 22.4);
      S.spark(q[0], q[1], p < 0.1 || p > 0.75 ? 1 : 3, "#ffffff", "#fff09a");
    }
    if (f % 16 < 8) { const q = S.proj(4, -20, 21); S.spark(q[0], q[1], f % 16 < 2 || f % 16 > 5 ? 1 : 2, "#ffffff", "#fff09a"); }
    // 香ばしい煙
    for (const [x0, y0, h, off] of [[12, 30, 24, 0], [30, 17, 14, 6], [68, 40, 20, 3]]) {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(f * 24 / 48) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        S.bg(x, y0 - k, "#d9dce8"); S.bg(x + 1, y0 - k, "#a7a8c0");
        if (s > 1 && s < 6) S.bg(x - 1, y0 - k, "#a7a8c0");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gohei_mochi_iso;
}
]);
