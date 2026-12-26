window.pixelBatch("5591-iso",[
function(){
const incline_cart_iso = (() => {
  // 斜面の台車実験　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 46; K = 0.84;
const ply = ramp("#ba7a34"), plyHi = ramp("#e0a454"), plyD = ramp("#8a5422"), lab = ramp("#98a0bc"), labD = ramp("#646c8c"), red = ramp("#c8242c"), redHi = ramp("#f0483c"), yel = ramp("#eeb818"), tyre = ramp("#2c2c40"), hub = ramp("#ccd2e6"), mark = ramp("#3484e8", 0.45);

function build(f, S) {
  const t = (f + 33) % N;
  const x0 = -24, z0 = 29, x1 = 26, z1 = 6;
  const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z0 - z1, x1 - x0);
  // 実験台と支え柱
  S.box(1, 0, 1.6, 29, 13, 1.8, lab, (x, y, z, nx, ny, nz) => (nz > 0.5 ? ((Math.round(x) % 7 + 7) % 7 === 0 ? labD : lab) : labD));
  for (const y of [-7, 7]) S.box(-20, y, 14, 2.4, 2, 12, plyD);
  S.box(-20, 0, 15, 1.4, 6, 1.4, plyD);
  // 斜面の板
  const M = Ry(ang), O = [x0, 0, z0];
  S.tf(M, O);
  S.box(len / 2, 0, -2, len / 2 + 2, 11, 2, ply, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.abs(y) > 9.4 ? plyHi : (Math.round(y + Math.sin(x * 0.1) * 2) % 5 === 0 ? plyD : ply);
    return plyHi;
  });
  const u = clamp(t / 36, 0, 1);
  const start = 9, end = len - 8;
  // 記録の点
  for (let k = 0; k <= 5; k++) {
    const uk = k / 6;
    if (t >= uk * 36) S.cyl(start + uk * uk * (end - start), 8, 0, 0.9, 2.1, 2.1, mark);
  }
  // 台車
  const fade = t >= 44;
  const d = fade ? start : start + u * u * (end - start);
  if (!fade || t % 2 === 0) {
    for (const x of [-5.5, 5.5]) for (const y of [-6.4, 4.4]) {
      S.rod([d + x, y, 3.6], [d + x, y + 2, 3.6], 3.6, 3.6, tyre);
      S.ball([d + x, y + 2.2, 3.6], 1.3, hub);
      const a = d / 3.6;
      if (y > 0) S.dot([d + x + Math.cos(a) * 2.5, y + 2.4, 3.6 - Math.sin(a) * 2.5], WHITE, 1, 4);
    }
    S.box(d, -1, 7.6, 9.5, 5, 3, red, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > 9.2 ? redHi : red));
    S.box(d - 1.5, -1, 13, 4.5, 3.6, 2.4, yel);
    if (t > 14 && t < 44) {
      for (let k = 0; k < 3; k++) {
        const l = 4 + u * 7 - k;
        S.line([d - 12, -1 + k * 2, 6 + k * 4], [d - 12 - l, -1 + k * 2, 6 + k * 4], hex("#6a9ad8"), 30);
      }
    }
  }
  const q = S.proj([len - 2, 0, 16]);
  S.tf(null);
  if (t >= 36 && t < 42) S.spark(Math.min(73, q[0]), q[1], 4 - ((t - 36) >> 1), WHITE, hex("#ffe36b"));
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return incline_cart_iso;
},
function(){
const vyshyvanka_shirt_iso = (() => {
  // 刺繍シャツのヴィシヴァンカ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 62;
const linen = ramp("#e6d4ae", 0.4), linenHi = ramp("#f8ecce", 0.35), linenD = ramp("#c4ac88", 0.45), neck = ramp("#8c7458"), red = flat("#c4182c"), black = flat("#1c1420"), glow = flat("#ff8a70"), cordR = ramp("#d8242c"), gold = hex("#ffd23a");

const motif = ["..r.r..", ".rkrkr.", "rk.r.kr", ".rrkrr.", "rk.r.kr", ".rkrkr.", "..r.r.."];
function build(f, S) {
  const p = f / N, sway = Math.sin(p * TAU * 2);
  const t = (f + 36) % N;
  const thr = 2 + t * 1.3;
  const paint = (c, z, base) => {
    if (t >= 38 || z <= thr) return t < 38 && z > thr - 3 ? glow : c;
    return base;
  };
  // 身頃（u:左右 w:高さ）
  const body = (x, y, z, nx, ny) => {
    if (ny < 0.5) return linenD;
    const u = Math.round(x + 0.5), w = Math.round(z);
    const base = Math.abs(u) > 11 ? linen : linenHi;
    // 裾
    if (w >= 3 && w <= 8 && Math.abs(u) <= 14) {
      const k = ((u + 60) % 6), a = k < 4 ? k : 6 - k;
      if (w === 8 || w === 3) return paint(red, w, base);
      if (w === 4 + a) return paint(black, w, base);
      if (w === 7 - a) return paint(red, w, base);
      return base;
    }
    // 胸の前立て
    if (Math.abs(u) === 5 && w > 17 && w < 45) return paint(red, w, base);
    if (Math.abs(u) <= 3 && w > 17 && w <= 45) {
      const j = (45 - w) % 7, c = motif[j][u + 3];
      return c === "." ? base : paint(c === "r" ? red : black, w, base);
    }
    if (w >= 44 && w <= 46 && Math.abs(u) > 5 && Math.abs(u) < 11) return paint((u + w) % 2 ? red : black, w, base);
    if (Math.abs(Math.abs(u) - 11) < 1 && w < 15 && w > 10) return linenD;
    return base;
  };
  S.ypr(-2.5, 2.5, [[-14, 1], [14, 1], [12, 24], [13, 40], [13, 48], [-13, 48], [-13, 40], [-12, 24]], linen, body);
  // 袖
  for (const s of [-1, 1]) {
    S.ypr(-2, 2, [[s * 12, 48], [s * 20, 43], [s * 27, 12], [s * 18, 9], [s * 12, 36]], linen, (x, y, z, nx, ny) => {
      if (ny < 0.5) return linenD;
      const u = Math.round(Math.abs(x)), w = Math.round(z);
      const base = s < 0 ? linenHi : linen;
      // 肩の模様
      for (const q of [[16, 40], [18, 32], [20, 24]]) {
        const d = Math.abs(u - q[0]) + Math.abs(w - q[1]);
        if (d === 3) return paint(red, w, base);
        if (d === 1) return paint(black, w, base);
      }
      const v = z - (u - 22) * 0.3;
      if (v > 11.5 && v < 17.5 && u > 16) {
        if (v < 13 || v > 16) return paint(red, w, base);
        return (u + Math.round(v)) % 2 ? paint(black, w, base) : base;
      }
      return base;
    });
  }
  // 襟ぐり
  S.ypr(2.4, 3, [[-6, 48.5], [6, 48.5], [3, 43], [-3, 43]], neck);
  S.ypr(-2.5, 3, [[-7, 48], [-5.4, 51], [5.4, 51], [7, 48]], linenHi, (x, y, z, nx, ny) => (ny > 0.5 && Math.round(z) === 49 ? paint(Math.round(x) % 2 ? red : black, 46, linenHi) : linenHi));
  // 結び紐と房
  for (const s of [-1, 1]) {
    const ex = s * 7 + sway * 2.5, ez = 29 - s * 2;
    S.path([[s, 4, 43], [s * 4 + sway, 4.5, 37], [ex, 5, ez]], cordR[2], 5);
    S.cyl(ex + sway * 0.5, 5, ez - 8, ez, 3, 1, cordR);
    S.ball([ex, 5, ez], 1.4, cordR);
    S.dot([ex, 7, ez - 2], gold, 2, 6);
  }
  if (t >= 38 && t < 46) { S.spark(12, 14, 2, WHITE, hex("#ffe36b")); S.spark(68, 66, 1, WHITE); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return vyshyvanka_shirt_iso;
},
function(){
const overheat_gauge_iso = (() => {
  // 武器の過熱ゲージ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 37; OY = 64; K = 0.91;
const steel = ramp("#8890ac"), steelD = ramp("#545a78"), steelDD = ramp("#343850"), win = flat("#14101e"), panel = ramp("#545a78"), panelHi = ramp("#8890ac");

function build(f, S) {
  const t = (f + 20) % N;
  const rise = ease(0, 26, t), cool = ease(34, 47, t);
  const level = clamp(0.12 + rise * 0.88 - cool * 0.88, 0.12, 1);
  const hot = t >= 24 && t < 37, blue = t >= 37;
  const x0 = -6 + (hot ? (f % 2) * 0.8 : 0), y0 = 6 - (hot ? (f % 2) * 0.8 : 0);
  const top = 12 + level * 33;
  let cols;
  const h = level;
  if (blue) cols = ["#1c58b8", "#3c9ae8", "#a4e4ff"];
  else if (h > 0.72) cols = ["#9c1020", "#e42c28", "#ff8a6a"];
  else if (h > 0.45) cols = ["#b04808", "#f87c14", "#ffc060"];
  else cols = ["#b88408", "#ffc820", "#fff08c"];
  if (hot && f % 4 < 2) cols = [cols[1], cols[2], "#ffffff"];
  const fc = cols.map(flat);
  // 台尻
  S.cyl(x0, y0, 0, 5, 11, 11, steelD);
  S.cyl(x0, y0, 5, 10, 13, 13, steel);
  // 銃身と目盛り窓
  S.cyl(x0, y0, 10, 47, 10, 10, steel, (x, y, z) => {
    const u = (x - x0) - (y - y0), front = (x - x0) + (y - y0) > 0;
    if (front && Math.abs(u) < 7.6 && z > 11 && z < 46.5) {
      if (Math.abs(u) > 6 || z < 12.4 || z > 45) return steelDD;
      if (z < top) return z > top - 1.6 ? fc[2] : u < -3 ? fc[2] : u > 2.5 ? fc[0] : fc[1];
      return win;
    }
    return steel;
  });
  for (let z = 16; z <= 43; z += 6) S.line([x0 + 9.4, y0 + 4.8, z], [x0 + 8.2, y0 + 6.4, z], hex("#f4f8ff"), 3);
  S.cyl(x0, y0, 47, 51, 12, 12, steelD);
  S.cyl(x0, y0, 51, 59, 8.6, 8.6, steel, (x, y, z) => (z > 58.5 && Math.hypot(x - x0, y - y0) < 4.6 ? win : steel));
  // 印の板
  const F = hot && f % 6 < 4 ? ["#e4281c", "#ff9a1c", "#fff08c"] : blue ? ["#1c4a78", "#2c6aa0", "#58a0d0"] : ["#4a3040", "#6a4450", "#8a6060"];
  const ff = F.map(flat);
  S.box(15, -5, 2, 10, 3, 2, steelDD);
  S.box(15, -5, 15, 10, 2.5, 11, panel, (x, y, z, nx, ny) => {
    if (ny < 0.5) return panelHi;
    const u = x - 15, w = z - 15;
    if (Math.abs(u) > 8 || Math.abs(w) > 9) return panelHi;
    const fl = (ru, hh, base) => {
      const k = (w - base) / hh;
      if (k < 0 || k > 1) return false;
      const wid = ru * (k < 0.4 ? Math.sqrt(k / 0.4) * 0.5 + 0.5 : (1 - k) / 0.6);
      return Math.abs(u - (k > 0.5 ? Math.sin(k * 6) * 1.2 : 0)) < wid;
    };
    if (fl(2, 7, -7)) return ff[2];
    if (fl(3.8, 11, -7.5)) return ff[1];
    if (fl(6, 16, -8)) return ff[0];
    return win;
  });
  // 煙と火花、冷却
  const smoke = ease(24, 30, t) - ease(40, 46, t);
  if (smoke > 0.1) {
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 6) % 24) / 24;
      const x = x0 + 8 + u * 14 + Math.sin(u * TAU + k) * 3, y = y0 - 6 - u * 8, z = 50 + u * 6;
      S.ball([x, y, z], (1.6 + u * 3.8) * smoke, ramp(u < 0.5 ? "#9a9ab0" : "#d4d4e0", 0.35));
    }
    for (const q of [[13, 22], [62, 18], [12, 44]]) if ((f + q[0]) % 8 < 4) S.spark(q[0], q[1], 2, hex("#ffe36b"), hex("#ff6a26"));
  } else {
    const c = S.proj([15, -5, 34]), ice = hex("#58b8ff");
    S.sline(c[0], c[1] - 6, c[0], c[1] + 6, ice); S.sline(c[0] - 6, c[1], c[0] + 6, c[1], ice);
    if (blue) { S.sline(c[0] - 4, c[1] - 4, c[0] + 4, c[1] + 4, hex("#a4e4ff")); S.sline(c[0] + 4, c[1] - 4, c[0] - 4, c[1] + 4, hex("#a4e4ff")); S.spark(14, 18, 2, WHITE, hex("#a4e4ff")); }
    S.spark(c[0], c[1], 2, hex("#e4f8ff"), ice);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return overheat_gauge_iso;
},
function(){
const retiarius_net_iso = (() => {
  // 闘士の重り付き投網　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 38; OY = 41; K = 0.87;
const rope = ramp("#d8ac60"), ropeHi = hex("#f8dc98"), ropeC = hex("#d8ac60"), ropeD = hex("#8a5c28"), lead = ramp("#7c82a0"), skin = ramp("#f4b786", 0.45), band = ramp("#a87838"), sleeve = ramp("#8a3a24"), wind = hex("#8aa8d8"), windHi = hex("#c4d8f8");

function build(f, S) {
  const p = f / N;
  const open = 0.5 + 0.5 * Math.cos(p * TAU);
  const spin = p * TAU + Math.sin(p * TAU) * 1.2;
  const R = 10 + open * 15, apex = 8 + (1 - open) * 12;
  const tw = (1 - open) * 2.4;
  const at = (k, u) => {
    const a = k / 10 * TAU + spin + tw * u;
    const sag = 1 + (1 - open) * 0.12 * Math.sin(u * Math.PI * 3 + k);
    const z = apex * (1 - u * u) - (1 - open) * 8 * u + Math.sin(a * 2 + p * TAU * 2) * 1.6 * u;
    return [Math.cos(a) * R * u * sag, Math.sin(a) * R * u * sag, z];
  };
  const cord = (a, b, c) => {
    S.line([a[0], a[1], a[2] - 1], [b[0], b[1], b[2] - 1], ropeD, 3);
    S.line(a, b, c, 3.2);
  };
  for (let ring = 1; ring <= 4; ring++) {
    const u = ring / 4;
    for (let k = 0; k < 10; k++) {
      const a = at(k, u), b = at(k + 1, u), m = at(k + 0.5, u * 0.92);
      cord(a, m, ring === 4 ? ropeHi : ropeC); cord(m, b, ring === 4 ? ropeHi : ropeC);
    }
  }
  for (let k = 0; k < 10; k++) for (let j = 0; j < 4; j++) cord(at(k, j / 4), at(k, (j + 1) / 4), ropeC);
  // 引き綱と手
  const c = [0, 0, apex], hand = [27, 9, -2];
  const ctl = [20 + Math.sin(p * TAU * 2) * 4, -8, apex + 2];
  let prev = c;
  for (let i = 1; i <= 12; i++) {
    const u = i / 12, v = 1 - u;
    const q = [0, 1, 2].map(m => v * v * c[m] + 2 * u * v * ctl[m] + u * u * hand[m]);
    S.line([prev[0], prev[1], prev[2] - 1], [q[0], q[1], q[2] - 1], ropeD, 6);
    S.line(prev, q, ropeHi, 6.2);
    prev = q;
  }
  S.ball(c, 3, band);
  S.ball(hand, 4.4, skin);
  S.ball([hand[0], hand[1], hand[2] + 2], 2.6, skin);
  S.rod([hand[0] + 2, hand[1] + 1, hand[2] - 1], [hand[0] + 8, hand[1] + 4, hand[2] - 4], 3.6, 4.2, sleeve);
  // 鉛玉
  for (let k = 0; k < 10; k++) {
    const b = at(k, 1);
    S.ball(b, 3, lead);
    S.dot([b[0] - 0.6, b[1] + 0.6, b[2] + 2.4], WHITE, 1, 4);
  }
  // 回転の風
  if (open > 0.6) {
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 9; i++) {
        const a = spin * 1.5 + k * TAU / 3 + i * 0.05;
        const q = S.proj([Math.cos(a) * 28, Math.sin(a) * 28, 3]);
        S.back(q[0], q[1], i > 5 ? windHi : wind);
      }
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return retiarius_net_iso;
},
function(){
const capillary_net_iso = (() => {
  // 網目の毛細血管　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 46;
const stops = ["#c4202c", "#b02864", "#7c34ac", "#4448c4", "#1c64c8"];
const vessel = stops.map(h => ramp(h, 0.5)), cell = ["#ff7a6a", "#f880ac", "#c488e8", "#8c98f8", "#6cb8ff"].map(h => ramp(h, 0.35));

function build(f, S) {
  const beat = Math.sin(f / N * TAU * 4) > 0.6 ? 0.45 : 0;
  // 画面上の横位置 a と縦位置 b、高さ z から立体上の点を作る
  const P = (a, b, z) => { const s = (b - 32) * 2 + z * 2 - 6, d = a - 34; return [(s + d * 1.12) / 2, (s - d * 1.12) / 2, z]; };
  const idx = a => clamp(Math.floor((a - 10) / 48 * 5), 0, 4);
  const routes = [
    [[9, 33, 4], [15, 32, 6], [20, 22, 9], [27, 15, 11], [35, 13, 9], [44, 17, 11], [50, 26, 9], [53, 33, 6], [59, 33, 4]],
    [[9, 33, 4], [15, 32, 6], [21, 33, 12], [27, 29, 17], [34, 32, 19], [42, 36, 16], [49, 33, 10], [53, 33, 6], [59, 33, 4]],
    [[9, 33, 4], [15, 32, 6], [19, 44, 8], [26, 51, 6], [35, 53, 9], [44, 48, 6], [50, 41, 9], [53, 33, 6], [59, 33, 4]]
  ];
  const twigs = [
    [[20, 22, 9], [15, 15, 5], [11, 12, 4]], [[27, 15, 11], [25, 8, 7], [19, 6, 4]], [[35, 13, 9], [40, 7, 7], [47, 6, 4]], [[50, 26, 9], [54, 19, 6], [57, 14, 4]],
    [[19, 44, 8], [14, 49, 6], [11, 54, 3]], [[26, 51, 6], [24, 57, 5], [19, 60, 3]], [[44, 48, 6], [47, 56, 4], [54, 60, 3]], [[50, 41, 9], [54, 46, 6], [57, 52, 3]],
    [[20, 22, 9], [27, 29, 17]], [[35, 13, 9], [37, 23, 14], [34, 32, 19]], [[35, 43, 12], [35, 53, 9]], [[42, 36, 16], [44, 48, 6]], [[27, 29, 17], [26, 40, 12], [19, 44, 8]]
  ];
  const seg = (a, b, ra, rb) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    for (const [u, v, r0, r1] of [[a, m, ra, (ra + rb) / 2], [m, b, (ra + rb) / 2, rb]]) {
      const mat = vessel[idx((u[0] + v[0]) / 2)];
      const q = P(u[0], u[1], u[2]), w = P(v[0], v[1], v[2]);
      S.rod(q, w, r0, r1, mat);
      S.ball(w, r1, mat);
    }
  };
  for (const tw of twigs) for (let i = 0; i < tw.length - 1; i++) seg(tw[i], tw[i + 1], 1.1, 0.8);
  for (const r of routes) {
    const w = k => (k === 0 || k === r.length - 1 ? 3.6 : k === 1 || k === r.length - 2 ? 2.8 + beat : 1.6);
    S.ball(P(r[0][0], r[0][1], r[0][2]), w(0), vessel[0]);
    for (let i = 0; i < r.length - 1; i++) seg(r[i], r[i + 1], w(i), w(i + 1));
  }
  // 流れる血球
  routes.forEach((r, j) => {
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3 + j * 0.11) % 1;
      const n = r.length - 1, i = Math.min(n - 1, Math.floor(u * n)), v = u * n - i;
      const q = [0, 1, 2].map(m => r[i][m] + (r[i + 1][m] - r[i][m]) * v);
      const c = P(q[0], q[1], q[2] + 2);
      S.ball(c, 2.9, cell[idx(q[0])]);
      S.dot([c[0], c[1], c[2] + 2.6], WHITE, 1, 4);
    }
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return capillary_net_iso;
},
function(){
const crokinole_iso = (() => {
  // 指ではじくクロキノール盤　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 40; K = 0.88;
const maple = ramp("#dca454", 0.45), mapleHi = ramp("#f2c87a", 0.4), mapleD = ramp("#b87c36", 0.45), dark = ramp("#4e2010"), rimC = ramp("#78361a"), pit = flat("#14060a");
const post = ramp("#b8c0d8"), cap = ramp("#e8b83c"), blue = ramp("#2c60c8"), blueD = ramp("#1c3a8c"), red = ramp("#cc2428"), redD = ramp("#94141e"), skin = ramp("#f4b786", 0.45);

function build(f, S) {
  const t = (f + 6) % N;
  // 盤
  S.cyl(0, 0, -7, 0, 27, 27, rimC);
  S.cyl(0, 0, 0, 3, 27, 27, rimC, (x, y) => {
    const r = Math.hypot(x, y);
    return r < 23 ? null : r < 24.2 ? dark : rimC;
  });
  S.cyl(0, 0, -1, 0.4, 23.2, 23.2, maple, (x, y) => {
    const r = Math.hypot(x, y);
    if (r > 21.6) return mapleD;
    if (r < 3.8) return pit;
    if (r < 5 || (r > 11.2 && r < 12.3) || (r > 17.4 && r < 18.5)) return dark;
    if (r >= 18.5 && Math.abs(Math.abs(x) - Math.abs(y)) < 0.8) return dark;
    if (r < 11.2) return mapleHi;
    return Math.round(y + Math.sin(x * 0.2) * 2) % 7 === 0 ? mapleD : maple;
  });
  // 円盤の軌道
  let dx, dy, sink = 0;
  if (t < 8) { dx = 7; dy = 19; }
  else if (t < 15) { const u = (t - 8) / 7; dx = 7 + u * 1; dy = 19 - u * 10; }
  else if (t < 24) { const u = (t - 15) / 9; dx = 8 - u * 1; dy = 9 - u * 13; }
  else if (t < 30) { const u = (t - 24) / 6; dx = 7 - u * 7; dy = -4 + u * 4; }
  else { dx = 0; dy = 0; sink = ease(30, 34, t); }
  if (t >= 42) { dx = 7; dy = 19; sink = 0; }
  const disc = (x, y, z, a, b) => {
    S.cyl(x, y, z, z + 2.8, 3.6, 3.6, a, (lx, ly, lz) => (lz > z + 2.4 && Math.hypot(lx - x, ly - y) < 1.7 ? b : a));
  };
  if (sink < 0.95) disc(dx, dy, 0.4 - sink * 2, blue, blueD);
  else S.cyl(0, 0, 0.3, 0.8, 2.6, 2.6, blueD);
  disc(-16, 4, 0.4, red, redD);
  disc(5, -16, 0.4, red, redD);
  // 杭
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + TAU / 16;
    let x = Math.cos(a) * 9.6, y = Math.sin(a) * 9.6;
    if (i === 7 && t >= 22 && t < 28) x += t % 2 ? 0.9 : -0.9;
    S.cyl(x, y, 0.4, 4.4, 1, 1, post);
    S.ball([x, y, 5], 1.6, cap);
  }
  // 指
  if (t < 11 || t >= 42) {
    const flick = t >= 8 && t < 11;
    S.tube([[12, 31, 6], [11, 27, 7.5], flick ? [8, 22, 3.6] : [9, 24.5, 3.6]], 2.4, 1.6, skin);
    S.tube([[9, 32, 5], [5, 27, 7], [4.6, 23, 4]], 2.3, 1.7, skin);
    S.ell(12, 32, 5, 5, 5, 3.8, skin);
  }
  if (t >= 11 && t < 15) for (let i = 0; i < 3; i++) S.line([dx - 2 + i * 2, dy + 5 + i, 2], [dx - 2 + i * 2, dy + 10 + i * 2, 2], WHITE, 3);
  if (t >= 22 && t < 26) { const q = S.proj([9, -4, 6]); S.spark(q[0], q[1], 3 - ((t - 22) >> 1), WHITE, hex("#ffe36b")); }
  if (t >= 32 && t < 41) {
    const q = S.proj([0, 0, 13]);
    S.spark(q[0], q[1], t < 36 ? 3 : 2, WHITE, hex("#ffe36b"));
    S.spark(q[0] - 12, q[1] + 6, 1, hex("#ffe36b")); S.spark(q[0] + 12, q[1] + 5, 1, hex("#ffe36b"));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return crokinole_iso;
},
function(){
const barber_chair_iso = (() => {
  // 理髪店の昇降椅子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 41; OY = 63; K = 0.69;
const leather = ramp("#b01a28"), leatherHi = ramp("#dc3438"), leatherD = ramp("#7c0e1c"), chrome = ramp("#9aa4c0", 0.55), chromeHi = ramp("#d4dcf0", 0.45), chromeD = ramp("#60688a");

function build(f, S) {
  const t = (f + 22) % N;
  const rise = (ease(2, 16, t) - ease(34, 46, t)) * 5;
  const rec = (ease(17, 25, t) - ease(27, 34, t)) * 0.55;
  const pump = t >= 2 && t < 16 && t % 6 < 3;
  const z = 18 + rise;
  // 台座と支柱
  S.cyl(0, 0, 0, 3, 17, 16, chromeD);
  S.cyl(0, 0, 3, 5, 14, 12, chromeHi);
  S.cyl(0, 0, 5, 14, 5.6, 5, chrome);
  S.cyl(0, 0, 14, z, 3.4, 3.4, chromeHi);
  // 足踏み
  S.rod([2, 6, 8], [6, 20, pump ? 3 : 7], 1.4, 1.4, chrome);
  S.box(7, 21, pump ? 2.6 : 6.6, 4.5, 3, 1.4, chromeD);
  // 座面
  S.box(0, 0, z + 1.5, 11, 12, 2, chrome);
  S.box(1, 0, z + 6, 11.5, 10, 3, leather, (x, y, zz, nx, ny, nz) => (nz > 0.5 ? leatherHi : leather));
  // 背もたれ
  S.rot(Ry(-rec - 0.1), [-9, 0, z + 6]);
  S.box(-12, 0, z + 21, 3.4, 10, 14, leather, (x, y, zz, nx) => {
    if (nx > 0.5 && (Math.round(zz - z) % 7 === 0) && Math.round(y) % 6 === 0) return leatherD;
    return nx > 0.5 ? leatherHi : leather;
  });
  S.rod([-12, 0, z + 35], [-12, 0, z + 39], 1.4, 1.4, chromeHi);
  S.rod([-12, -6, z + 41], [-12, 6, z + 41], 3.8, 3.8, leather);
  S.ball([-12, -6, z + 41], 3.8, leather); S.ball([-12, 6, z + 41], 3.8, leather);
  S.tf(null);
  // 足置き
  const fz = z + 3 + rec * 12;
  S.rod([12, 0, z + 5], [19, 0, fz - 3], 2.4, 2.4, leatherD);
  S.box(19.5, 0, fz - 4, 2.6, 8, 2.6, leather);
  for (const s of [-1, 1]) S.rod([20, s * 4, fz - 6], [23, s * 4, fz - 12], 1, 1, chromeHi);
  S.box(24, 0, fz - 13, 3.2, 8, 1.2, chrome);
  // 肘掛け
  for (const s of [-1, 1]) {
    for (const x of [-6, 8]) S.rod([x, s * 12.5, z + 3], [x, s * 12.5, z + 13], 1.4, 1.4, chromeHi);
    S.rod([-8, s * 12.5, z + 14], [11, s * 12.5, z + 14], 2.2, 2.2, chrome);
    S.ball([11, s * 12.5, z + 14], 2.4, chromeHi);
    S.box(0, s * 12.5, z + 16.4, 8, 2.4, 1.2, leather);
  }
  if (t >= 2 && t < 16) {
    for (const x of [8, 70]) {
      const y = 40 - (t % 4) - rise, c = hex("#8ab8f0");
      S.sline(x, y, x, y + 6, c); S.sline(x, y, x - 2, y + 2, c); S.sline(x, y, x + 2, y + 2, c);
    }
  }
  if (t >= 38 || t < 2) S.spark(66, 24, 2, WHITE, hex("#a4d8ff"));
  if (f % 24 < 6) { const q = S.proj([4, 4, 12]); S.spark(q[0], q[1], 1, WHITE); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return barber_chair_iso;
},
function(){
const hk_milk_tea_iso = (() => {
  // 香港の布こしミルクティー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 39; OY = 55; K = 0.84;
const enam = ramp("#dce2f2", 0.45), enamB = ramp("#2c5ab0"), tea = ramp("#b84c12"), teaD = ramp("#82280a"), milk = ramp("#daa872", 0.4), milkHi = ramp("#f0cc98", 0.35), milkP = ramp("#fce8c4", 0.3);
const cloth = ramp("#d4b478", 0.45), clothW = ramp("#84461c"), metal = ramp("#8890ac"), wood = ramp("#8a4c20"), skin = ramp("#f4b786", 0.45), red = ramp("#c4202c");

function build(f, S) {
  const p = f / N, bob = Math.sin(p * TAU * 2) * 1.5 + 1;
  // 琺瑯の壺（左奥）
  const ax = -8, ay = 9;
  S.tube([[ax - 7, ay + 7, 15], [ax - 11, ay + 11, 13], [ax - 10, ay + 10, 5], [ax - 7, ay + 7, 3]], 1.7, 1.7, enam);
  S.cyl(ax, ay, 0, 5, 8.5, 12.5, enam, (x, y, z) => (z < 1.8 ? enamB : enam));
  S.cyl(ax, ay, 5, 12, 12.5, 12.5, enam, (x, y, z) => (z > 7.5 && z < 10 ? enamB : enam));
  S.cyl(ax, ay, 12, 17, 12.5, 8, enam);
  S.cyl(ax, ay, 17, 19, 8, 9, enam);
  S.cyl(ax, ay, 19, 20.6, 10.4, 10.4, enamB, (x, y, z) => (z > 20 && Math.hypot(x - ax, y - ay) < 8.4 ? teaD : enamB));
  // 布の袋こし
  const top = 49 + bob;
  S.cyl(ax, ay, 26 + bob, 36 + bob, 2.6, 6.5, cloth, (x, y, z) => (z < 34 + bob ? clothW : cloth));
  S.cyl(ax, ay, 36 + bob, top, 6.5, 10.5, cloth, (x, y, z) => (z < 40 + bob + Math.sin((x - y) * 0.7) * 1.5 ? ramp("#b08448", 0.45) : cloth));
  S.cyl(ax, ay, top, top + 2, 11.6, 11.6, metal, (x, y, z) => (z > top + 1.4 && Math.hypot(x - ax, y - ay) < 9.4 ? tea : metal));
  S.rod([ax + 8, ay - 8, top + 1], [ax + 16, ay - 18, top + 4], 1.5, 1.5, wood);
  S.ball([ax + 16, ay - 18, top + 4], 3.8, skin);
  // 落ちる紅茶
  for (let z = 20; z <= 26 + bob; z += 1) {
    const w = Math.sin(z * 0.9 + f * TAU / 8) * 0.7;
    S.ball([ax + w, ay - w, z], 1.5, (Math.round(z) + f) % 5 === 0 ? ramp("#ffc060", 0.3) : tea);
  }
  for (let k = 0; k < 4; k++) {
    const u = ((f + k * 3) % 12) / 12, s = k % 2 ? 1 : -1;
    S.dot([ax + s * (2 + u * 5), ay - s * (2 + u * 5), 22 + Math.sin(u * Math.PI) * 4], tea[3], 1, 8);
  }
  // 受け皿とカップ（右手前）
  const bx = 11, by = -6;
  S.cyl(bx, by, 0, 2, 13, 15, enam);
  S.tube([[bx + 9, by - 6, 13], [bx + 13, by - 9, 12], [bx + 13, by - 9, 7], [bx + 8, by - 6, 5]], 1.8, 1.8, enam);
  S.cyl(bx, by, 2, 17, 8, 10, enam, (x, y, z) => (z > 6 && z < 8.6 ? red : enam));
  const spread = 2 + ((f % 24) / 24) * 7.5, sx = Math.sin(p * TAU * 2) * 1.6;
  S.cyl(bx, by, 17, 18, 10.6, 10.6, enam, (x, y, z) => {
    if (z < 17.6) return enam;
    const r = Math.hypot(x - bx, y - by);
    if (r > 8.6) return enam;
    if (Math.hypot(x - bx - sx, y - by + sx) < spread * 0.55) return milkP;
    return r < spread ? milkHi : milk;
  });
  // 湯気
  for (let k = 0; k < 2; k++) {
    const u = ((f + k * 12) % 24) / 24;
    const q = S.proj([bx - 4 + k * 8, by + k * 1, 22]);
    for (let i = 0; i < 7; i++) {
      const y = q[1] - u * 13 - i, x = q[0] + Math.sin(y * 0.55 + k * 2) * 1.8;
      if (i < 7 - u * 5) { S.spx(x, y, hex("#c4d0f0")); if (i % 2) S.spx(x + 1, y, hex("#98a8d4")); }
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hk_milk_tea_iso;
},
function(){
const peg_light_art_iso = (() => {
  // 光るペグのお絵かき盤　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 63; K = 0.86;
const frame = ramp("#3870d0"), frameHi = ramp("#68a0f0"), frameD = ramp("#2444a0"), screen = flat("#14101e"), holeC = flat("#3a3450"), brass = ramp("#f0b832");
const COL = {
  y: ["#c87c0c", "#ffc41c", "#fff27c"], p: ["#b0145c", "#ff3c90", "#ff94c4"],
  g: ["#127834", "#2cc454", "#8cf48c"], b: ["#1c4cc0", "#38a0ff", "#94dcff"], r: ["#9c1428", "#f4343c", "#ff8c78"]
};
const PEG = {};
for (const k in COL) PEG[k] = { base: ramp(COL[k][1], 0.45), lit: ramp(COL[k][2], 0.3), glow: hex(COL[k][0]) };
// [x, y, 色] 差す順に並べる（正面の 68×68 の図面上の位置）
const pegs = [
  [34, 53, "g"], [34, 47, "g"], [28, 47, "g"], [22, 41, "g"], [34, 41, "g"], [40, 47, "g"], [46, 41, "g"],
  [34, 23, "y"], [31, 29, "y"], [37, 29, "y"],
  [34, 15, "p"], [28, 17, "p"], [40, 17, "p"], [25, 23, "p"], [43, 23, "p"], [26, 30, "p"], [42, 30, "p"], [30, 35, "r"], [38, 35, "r"],
  [16, 15, "b"], [52, 17, "b"], [15, 29, "b"], [53, 31, "b"], [17, 52, "b"], [51, 52, "b"]
];

function build(f, S) {
  const t = (f + 36) % N;
  const P = (x, y) => [(x - 34) * 0.86, 0, 29 - (y - 34) * 0.86];
  // 盤と脚
  for (const x of [-15, 15]) S.box(x, 0, 2.5, 4, 9, 2.5, frameD);
  S.box(0, -3, 29, 24, 3, 24, frame, (x, y, z, nx, ny, nz) => {
    if (ny > 0.5) {
      const u = Math.abs(x), w = Math.abs(z - 29);
      if (u < 21 && w < 21) {
        const i = ((Math.round(x + 0.5) % 6) + 6) % 6, j = ((Math.round(z) % 6) + 6) % 6;
        return i === 0 && j === 0 ? holeC : screen;
      }
      return u < 22.4 && w < 22.4 ? frameD : frame;
    }
    return nz > 0.5 ? frameHi : frame;
  });
  for (const x of [-22.6, 22.6]) for (const z of [7, 51]) S.ball([x, 0.4, z], 1.4, brass);
  pegs.forEach((q, i) => {
    const born = i * 1.4;
    if (t < born) return;
    const c = PEG[q[2]], fresh = t - born < 3 && t < 40;
    const tw = (t >= 36 && (i + f) % 8 < 3) || fresh;
    const a = P(q[0], q[1]);
    S.rod([a[0], 0, a[2]], [a[0], 2.6, a[2]], 2.4, 2.4, tw ? c.lit : c.base);
    S.dot([a[0] - 1, 3, a[2] + 1], tw ? WHITE : c.lit[4], tw ? 2 : 1, 4);
    if (fresh) { const s = S.proj([a[0], 3, a[2]]); S.spark(s[0], s[1], 4, WHITE, c.lit[2]); }
  });
  // 次に差す棒
  const next = Math.floor(t / 1.4) + 1;
  if (next < pegs.length) {
    const q = pegs[next], a = P(q[0], q[1]);
    S.rod([a[0], 6, a[2] + 1], [a[0] + 1, 13, a[2] + 3], 2, 2, PEG[q[2]].base);
  }
  if (t >= 36) {
    for (const s of [[24, 26, 0], [56, 56, 3], [52, 28, 6], [22, 50, 9]]) if ((t + s[2]) % 12 < 6) S.spark(s[0], s[1], 2, WHITE, hex("#8ca8ff"));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return peg_light_art_iso;
},
function(){
const skeleton_sled_iso = (() => {
  // 頭から滑るスケルトン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 手前の部品の縁に濃い線、外周に輪郭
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
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 39; OY = 45; K = 0.72;
const ice = ramp("#94d0ec", 0.45), iceHi = ramp("#d0f4fc", 0.3), iceD = ramp("#5898cc"), suit = ramp("#2c5cd8"), suitD = ramp("#1c38a0"), red = ramp("#c4202c"), redHi = ramp("#f04a3c");
const helm = ramp("#ffc820", 0.5), visor = ramp("#3c5884"), runner = ramp("#c4cce0"), dark = ramp("#343850"), white = ramp("#f4f8ff", 0.3), yel = ramp("#ffd23a");

function build(f, S) {
  const bob = [0, 0, 1, 0, -1, 0][f % 6] * 0.7;
  // 氷の走路（奥が斜面になって立ち上がる）
  const streak = (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return ((Math.round(x) + f * 4) % 16 + 16) % 16 < 6 && (Math.round(y) % 6 === 0) ? iceHi : ice;
    return z > -1 ? iceHi : iceD;
  };
  S.box(0, 3, -4, 27, 13, 4, ice, streak);
  S.xpr(-27, 27, [[-10, -8], [-10, 0], [-16, 4], [-21, 12], [-23, 12], [-23, -8]], iceD, (x, y, z, nx, ny, nz) => {
    if (z > 10.5) return iceHi;
    if (nz > 0.3) return ((Math.round(x) + f * 4) % 16 + 16) % 16 < 6 && Math.round(z) % 4 === 0 ? iceHi : ice;
    return iceD;
  });
  S.box(0, 16.5, -1.5, 27, 1.2, 2.5, iceHi);
  // そりの刃と台
  for (const y of [-2, 9]) {
    S.tube([[-19, y, 1.4], [20, y, 1.4], [24, y, 5]], 1.1, 1.1, runner);
    for (const x of [-12, 12]) S.rod([x, y, 1.4], [x, y, 4.5], 1, 1, dark);
  }
  S.box(0, 3.5, 5.4 + bob * 0.3, 18, 6, 1.4, red, (x, y, z, nx, ny, nz) => (nz > 0.5 ? redHi : red));
  const b = 10 + bob, y0 = 3.5;
  // 脚
  for (const s of [-1, 1]) {
    S.tube([[-9, y0 + s * 3, b + 1], [-18, y0 + s * 4, b], [-24, y0 + s * 4.4, b + 1]], 3.2, 2.2, s < 0 ? suitD : suit);
    S.tube([[-24, y0 + s * 4.4, b + 1], [-28, y0 + s * 4.6, b + 4]], 2.4, 1.9, red);
  }
  // 胴
  S.tube([[-9, y0, b + 1.5], [8, y0, b + 2.5]], 5.4, 6.8, suit, (x, y, z) => suit);
  S.cyl(-4, y0, b + 3, b + 3.1, 0.1, 0.1, suit);
  for (let i = 0; i < 3; i++) S.path([[-6 + i * 5, y0 - 3, b + 7.6 + i * 0.4], [-7 + i * 5, y0 + 2, b + 8 + i * 0.4], [-9 + i * 5, y0 + 6.4, b + 3.5]], i === 1 ? yel[2] : white[2], 4);
  // 頭とヘルメット
  S.ball([17, y0, b + 5], 8.4, helm, (x, y, z) => (z - b > 8.6 && Math.abs(y - y0) < 1.6 ? red : helm));
  S.ell(22.4, y0, b + 3.4, 4.6, 6, 4, visor);
  S.dot([27.4, y0 + 1.5, b + 5], WHITE, 2, 5);
  // 腕（体の横で台をつかむ）
  for (const s of [-1, 1]) {
    S.tube([[8, y0 + s * 6, b + 3], [2, y0 + s * 9.4, b - 2], [-7, y0 + s * 7.5, b - 3]], 2.8, 2, suit);
    S.ball([-9, y0 + s * 7.2, b - 3], 2.4, dark);
  }
  // 速度線
  for (let k = 0; k < 6; k++) {
    const u = ((f * 2 + k * 7) % 24) / 24;
    const x = -8 - u * 15, y = -6 + (k % 3) * 9, z = 14 + k * 3.2;
    const a = S.proj([x, y, z]), len = 6 + (k * 3) % 7;
    S.sline(a[0], a[1], Math.max(9, a[0] - len), a[1] - Math.round(len / 2), k % 2 ? hex("#8ac4f4") : hex("#c4e4ff"));
  }
  // 氷片
  for (let k = 0; k < 14; k++) {
    const u = ((f + k * 5) % 12) / 12;
    const x = -18 - u * 13 + (k % 4) * 2, y = -3 + (k % 5) * 3.4, z = 1 + Math.sin(u * Math.PI) * (3 + (k * 3) % 8);
    S.dot([x, y, z], k % 2 ? iceHi[4] : iceD[2], k % 3 === 0 ? 2 : 1, 10);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return skeleton_sled_iso;
}
]);
