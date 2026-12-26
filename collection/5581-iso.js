window.pixelBatch("5581-iso",[
function(){
const nazar_amulet_iso = (() => {
  // 青い目玉の魔除けガラス　12fps・48コマ（アイソメトリック立体）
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
const navy = ramp("#2036ae"), navyHi = ramp("#3458d6"), white = ramp("#eef3ff", 0.35), aqua = ramp("#62c8f4", 0.45), black = ramp("#100c1e", 0.4);
const gold = ramp("#f0b832"), goldD = ramp("#b8862a"), red = ramp("#d8343a"), bead = ramp("#40c0e0");

function build(t, S) {
  const a = Math.sin(t / N * TAU) * 0.2;
  const M = Ry(-a), pivot = [0, 0, 36];
  // 吊り金具
  S.ball([0, 0, 36], 3.4, goldD);
  S.ball([0, 0, 40], 2, gold);
  S.rot(M, pivot);
  S.rod([0, 0, 34], [0, 0, 20], 1, 1, red);
  S.ball([0, 0, 29], 3.4, bead);
  S.ell(0, 0, 21, 4.4, 4.4, 2.6, gold);
  // 平たいガラス玉（同心円）
  const face = (x, y, z) => {
    const r = Math.hypot(x, y), r1 = Math.hypot(x, y + 1.2), r2 = Math.hypot(x, y + 2.6), r3 = Math.hypot(x, y + 3.6);
    if (z < 6.5) return navy;
    if (r3 < 4.6) return black;
    if (r2 < 9.4) return aqua;
    if (r1 < 14) return white;
    return r > 17 ? navyHi : navy;
  };
  S.rod([0, -3.5, -0.5], [0, 3.5, -0.5], 19.5, 19.5, navy, face);
  // 艶
  for (let i = 0; i <= 16; i++) {
    const q = Math.PI * (0.55 + i / 16 * 0.45), r = 17;
    S.dot([Math.cos(q) * r, 4, -0.5 + Math.sin(q) * r], hex("#cfe0ff"), 1, 3);
    if (i > 4 && i < 12) S.dot([Math.cos(q) * 15.6, 4, -0.5 + Math.sin(q) * 15.6], hex("#8fb0ff"), 1, 3);
  }
  S.dot([-9, 4, 8], WHITE, 3, 4);
  S.dot([-13, 4, 3], WHITE, 1, 4);
  const c = S.proj([-2, 4, -2.6]);
  const gl = t % 24, r = gl < 8 ? [1, 2, 3, 5, 4, 3, 2, 1][gl] : 0;
  S.spx(c[0] - 1, c[1] - 1, WHITE, 2);
  if (r) S.spark(c[0], c[1], r, WHITE, aqua[3]);
  S.tf(null);
  if (gl > 11 && gl < 17) S.spark(14, 24, 2, WHITE, aqua[2]);
  if (gl > 17) S.spark(66, 60, 1, aqua[3]);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return nazar_amulet_iso;
},
function(){
const janggu_iso = (() => {
  // 砂時計形の杖鼓チャング　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 59; K = 0.95;
const wood = ramp("#ad5024"), woodD = ramp("#7c3218"), woodHi = ramp("#d67a34"), hide = ramp("#f0d8ac", 0.4), hideD = ramp("#d6b483", 0.4);
const rim = ramp("#44425a"), cord = hex("#e8343a"), cordD = hex("#7a0c18"), gold = ramp("#d8981c"), skin = ramp("#f4b786", 0.45), sleeve = ramp("#2a5ca4"), stick = ramp("#d8a85c");

function build(f, S) {
  const t = f % 12, left = Math.floor(f / 12) % 2 === 0;
  const hitL = left && t < 3, hitR = !left && t < 3;
  const lift = hit => (hit ? 0 : Math.sin(clamp((t - 3) / 9, 0, 1) * Math.PI));
  const vib = [1.2, -1, 0.6][t] || 0;
  const Z = 19;
  // 台
  for (const x of [-13, 13]) S.box(x, 0, 2.5, 3, 11, 2.5, woodD);
  // くびれた胴
  const grain = (x, y, z) => (Math.round(z) % 6 === 0 ? woodD : wood);
  S.rod([-13, 0, Z], [-3, 0, Z], 13, 6, wood, grain);
  S.rod([3, 0, Z], [13, 0, Z], 6, 13, wood, grain);
  S.rod([-4.5, 0, Z], [4.5, 0, Z], 6.8, 6.8, gold, (x, y, z) => (z < 1.5 || z > 7.5 ? woodHi : gold));
  // 皮の面（両端）
  const head = (x, sh) => {
    S.rod([x - 1.8 + sh, 0, Z], [x + 1.8 + sh, 0, Z], 16.5, 16.5, rim, (lx, ly) => {
      const r = Math.hypot(lx, ly);
      if (r > 14.2) return rim;
      return r < 6 ? hideD : hide;
    });
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; S.dot([x + 2 + sh, Math.cos(a) * 15.4, Z + Math.sin(a) * 15.4], gold[3], 1, 4); }
  };
  head(-15.5, hitL ? vib : 0);
  head(15.5, hitR ? vib : 0);
  // 締め紐（胴の見える側を斜めに渡す）
  const P = (x, a) => [x, Math.cos(a) * 14.6, Z + Math.sin(a) * 14.6];
  for (const [a0, a1] of [[1.35, 0.55], [0.55, -0.25], [1.35, 2.0]]) {
    const pts = [P(-13.5, a0), P(13.5, a1), P(-13.5, a1 - 0.8)];
    for (let i = 0; i < 2; i++) {
      S.line(pts[i], pts[i + 1], cord, 2);
      S.line([pts[i][0], pts[i][1], pts[i][2] - 1], [pts[i + 1][0], pts[i + 1][1], pts[i + 1][2] - 1], cordD, 1.8);
    }
  }
  // 左の手（奥の皮を打つ）
  const ll = lift(hitL), lx = -20 - ll * 5 - (left ? 0 : 2), lz = 30 + ll * 5;
  S.rod([lx - 4, 2, lz + 7], [lx - 1, 2, lz + 3], 4, 3, sleeve);
  S.ell(lx, 2, lz, 3.4, 3.6, 4, skin);
  for (let k = 0; k < 3; k++) S.rod([lx + 1, -0.5 + k * 2.6, lz - 2], [lx + 2.4, -0.5 + k * 2.6, lz - 7], 1.3, 1.1, skin);
  // 右の手と撥（手前の皮を打つ）
  const l2 = lift(hitR), tip = [19.5 + l2 * 3, 0, 22 + l2 * 14 + (left ? 2 : 0)];
  const hand = [30, 2, 34 + l2 * 6];
  S.rod(tip, hand, 1.1, 1.2, woodD);
  S.ball(tip, 2, stick);
  S.ball(hand, 3.6, skin);
  S.rod([hand[0] + 1, hand[1], hand[2] + 2], [hand[0] + 3, hand[1], hand[2] + 8], 3, 3.6, sleeve);
  // 打音
  if (hitL || hitR) {
    const q = S.proj(hitL ? [-18, 4, 34] : [20, 0, 26]);
    S.spark(q[0], q[1], 3 - t, WHITE, hex("#ffe36b"));
    const s = hitL ? -1 : 1, o = S.proj(hitL ? [-18, 0, Z] : [18, 0, Z]);
    for (let k = 0; k < 3 + t; k++) { S.spx(o[0] + s * (10 + Math.min(k, 3)), o[1] - 6 - k, hex("#ffe36b")); S.spx(o[0] + s * (10 + Math.min(k, 3)), o[1] + 6 + k, hex("#ffe36b")); }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return janggu_iso;
},
function(){
const cardboard_sheets_iso = (() => {
  // 波芯の段ボール板　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 61; K = 0.93;
const top = ramp("#ca985a", 0.5), topHi = ramp("#e4bc7e", 0.5), edge = ramp("#e4bc7e", 0.5), flute = ramp("#f6dca8", 0.5), gap = ramp("#5a3618", 0.45), fib = ramp("#86552a", 0.5);

function sheet(S, x, y, z) {
  S.box(x, y, z + 4.5, 17, 13, 4.5, top, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.5) {
      const h = (Math.round(lx) * 7 + Math.round(ly) * 13 + 990) % 23;
      return h === 0 ? fib : h === 5 ? topHi : top;
    }
    const k = lz - z;
    if (k > 7.6 || k < 1.4) return edge;
    const u = Math.abs(ny) > 0.5 ? lx - x : ly - y;
    const w = 4.5 + Math.sin(u * TAU / 7) * 2.4;
    return Math.abs(k - w) < 1.1 ? flute : gap;
  });
}
function build(f, S) {
  const t = (f + 30) % N;
  sheet(S, 0, 0, 0);
  sheet(S, -1.5, 1.5, 9.4);
  sheet(S, 0.5, -0.5, 18.8);
  const fall = ease(2, 24, t), away = ease(40, 48, t);
  const z = 29.5 + (1 - fall) * 5 + away * 5;
  const tilt = Math.sin(t / 24 * TAU * 1.5) * 0.14 * (1 - fall);
  const sw = Math.sin(t / 24 * TAU) * 2.5 * (1 - fall);
  S.rot(mul(Rx(tilt), Ry(tilt * 0.6)), [0, 0, z + 4], [sw, -sw, 0]);
  sheet(S, 0, 0, z);
  S.tf(null);
  // 紙の繊維
  for (let k = 0; k < 16; k++) {
    const u = ((f + k * 9) % 24) / 24;
    const sx = k % 2 ? 8 + (k % 4) * 2 : 70 - (k % 5), sy = 24 + (k * 7) % 40;
    const x = sx + (k % 2 ? -1 : 1) * u * 4 + Math.sin(u * TAU + k) * 1.5, y = sy - u * 9;
    S.spx(x, y, u < 0.6 ? topHi[2] : top[1]);
    if (k % 3 === 0) S.spx(x + 1, y - 1, flute[3]);
  }
  if (t >= 24 && t < 30) {
    const d = t - 23;
    for (const s of [-1, 1]) {
      S.spx(40 + s * (29 + d * 0.8), 46, topHi[2], d < 4 ? 3 : 2);
      S.spx(40 + s * (27 + d), 40 - d, flute[3], 2);
    }
  }
  if (f % 24 < 6) S.spark(66, 16, 1, hex("#fff7bd"));
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cardboard_sheets_iso;
},
function(){
const airboat_iso = (() => {
  // 湿地のエアボート　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 53; K = 0.88;
const hull = ramp("#2c8460"), hullHi = ramp("#48aa74"), deck = ramp("#98a0bc"), metal = ramp("#98a0bc"), steel = ramp("#646c8c"), yellow = ramp("#f4d35a");
const red = ramp("#c22a30"), orange = ramp("#e8761c"), pants = ramp("#35488a"), skin = ramp("#f4b786", 0.45), hat = ramp("#e0b858"), blade = ramp("#d8a050");
const water = ramp("#2684b8"), waterHi = ramp("#62c8e4", 0.4), foam = ramp("#d8fbff", 0.3), reed = ramp("#6a9a34"), reedTip = ramp("#8a5428"), dark = flat("#232840");

function build(f, S) {
  const p = f / N, bob = Math.sin(p * TAU * 4) * 0.9;
  // 水面
  S.zpr(-4, 0, [[-27, -8], [-20, -15], [22, -15], [30, -5], [30, 6], [20, 15], [-22, 15], [-27, 8]], water, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return water;
    const u = ((Math.round(x + f * 2) + Math.round(y) * 5) % 16 + 16) % 16;
    if (Math.abs(y) < 11.5 && x < -15 && u < 7) return foam;
    return u < 4 && Math.round(y) % 3 === 0 ? waterHi : water;
  });
  // 奥の葦
  for (let k = 0; k < 6; k++) {
    const x = ((k * 13 - f) % 48 + 48) % 48 - 22, h = 11 + (k * 7) % 10, y = -13.5 - (k % 2);
    S.tube([[x, y, 0], [x - 1, y, h * 0.6], [x - 3.5, y, h]], 0.8, 0.7, reed);
    S.ell(x - 3.8, y, h + 2, 1.4, 1.4, 3, reedTip);
  }
  // 船体
  S.zpr(1 + bob, 6 + bob, [[-18, -8], [12, -8], [24, 0], [12, 8], [-18, 8]], hull, (x, y, z) => (z - bob > 2.6 && z - bob < 4.2 ? yellow : hull));
  S.zpr(6 + bob, 8 + bob, [[-19, -9], [13, -9], [27, 0], [13, 9], [-19, 9]], deck, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y) < 7 && x < 14 && x > -17 ? hullHi : deck));
  const B = 8 + bob;
  // 推進器（籠の中で羽根が回る）
  const cx = -14, cz = B + 19;
  for (const s of [-1, 1]) S.rod([cx, s * 4, B], [cx, s * 5, cz - 10], 1.2, 1.2, metal);
  const ring = (x, r, c, w) => {
    const pts = [];
    for (let k = 0; k <= 16; k++) pts.push([x, Math.cos(k / 16 * TAU) * r, cz + Math.sin(k / 16 * TAU) * r]);
    S.tube(pts, w, w, c);
  };
  ring(cx, 14, metal, 1.2);
  for (let k = 0; k < 3; k++) {
    const a = f * TAU / 16 + k * TAU / 3;
    S.rod([cx, 0, cz], [cx, Math.cos(a) * 11.5, cz + Math.sin(a) * 11.5], 1.2, 2.6, blade);
  }
  S.ball([cx + 1, 0, cz], 2.8, metal);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; S.line([cx + 2, Math.cos(a) * 14, cz + Math.sin(a) * 14], [cx + 2, -Math.cos(a) * 14, cz - Math.sin(a) * 14], steel[1], 1); }
  S.xpr(cx - 9, cx - 2, [[-1, cz + 8], [1, cz + 8], [1, cz + 17], [-1, cz + 17]], red);
  // 座席と操縦者
  for (const s of [-1, 1]) S.rod([-3, s * 3, B], [-3, s * 3, B + 9], 1, 1, metal);
  S.box(-2, 0, B + 9.5, 4, 5, 1.2, steel);
  S.box(-6, 0, B + 14, 1.2, 5, 5, red);
  for (const s of [-1, 1]) S.tube([[-1, s * 2.6, B + 11.5], [6, s * 3, B + 10], [7, s * 3, B + 2]], 2.3, 1.9, pants);
  S.cyl(-1.5, 0, B + 11, B + 19, 4.2, 4.6, orange);
  S.ball([-1, 0, B + 23.5], 4.6, skin);
  S.cyl(-1.5, 0, B + 26, B + 29, 4.4, 3.6, hat);
  S.cyl(-1.5, 0, B + 25.6, B + 26.6, 6.4, 6.4, hat);
  S.dot([3, 1.8, B + 24], dark[0], 2, 4);
  S.tube([[0, 4, B + 17], [5, 5.5, B + 13]], 1.8, 1.5, orange);
  S.rod([8, 5.5, B], [5.5, 5.5, B + 15], 0.8, 0.8, metal);
  // 水しぶき
  for (let k = 0; k < 26; k++) {
    const u = ((f + k * 5) % 16) / 16;
    const x = -18 - u * (6 + k % 7), y = ((k * 7) % 19) - 9, z = 1 + Math.sin(u * Math.PI) * (3 + (k * 5) % 10);
    S.dot([x, y, z], k % 2 ? WHITE : foam[2], k % 4 === 0 ? 2 : 1, 6);
  }
  for (let k = 0; k < 8; k++) S.dot([25 - k * 2 - (f % 4), 6 + k, 1 + (k * 3 + f) % 4], foam[2 + k % 2], 1, 5);
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 8) % 24) / 24;
    const q = S.proj([8 - u * 24, -13, 10 + Math.sin(u * Math.PI) * 14 + k * 3]);
    S.sline(q[0], q[1], q[0] + 2, q[1] - 1, reed[3]);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return airboat_iso;
},
function(){
const turf_house_iso = (() => {
  // 草屋根の芝土の家　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 57; K = 0.84;
const plank = ramp("#bd7c3c"), plankD = ramp("#96582a"), plankL = ramp("#6e3c1c"), turf = ramp("#4a9a30"), turfHi = ramp("#70c23c"), turfD = ramp("#2f7028");
const stone = ramp("#9a9aae"), stoneD = ramp("#6e6e82"), glow = ramp("#ffc83a", 0.3), glowHi = ramp("#fff09a", 0.2), dirt = ramp("#6e4a2c");

function build(f, S) {
  const p = f / N, sw = Math.sin(p * TAU * 2);
  S.box(0, 1, 1.5, 22, 18, 1.5, turfD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? ((Math.round(x * 3 + y * 5) % 11 + 11) % 11 < 2 ? turfHi : turf) : dirt));
  // 壁（正面の扉と窓）
  S.box(0, 0, 11, 17, 12, 8, plank, (x, y, z, nx, ny, nz) => {
    if (ny > 0.5) {
      if (Math.abs(x) < 5 && z < 16) return Math.abs(x) > 3.6 || z > 14.6 ? plankL : Math.round(x + 10) % 3 === 0 ? plankL : plankD;
      for (const wx of [-11, 11]) {
        if (Math.abs(x - wx) < 4 && z > 8 && z < 15) {
          if (Math.abs(x - wx) < 0.7 || Math.abs(z - 11.5) < 0.7) return plankL;
          return z > 11.5 ? glowHi : glow;
        }
      }
    }
    return Math.round(z) % 4 === 0 ? plankL : Math.round(z) % 4 === 1 ? plank : plankD;
  });
  S.ball([2.8, 12.4, 9], 1, glow);
  // 妻壁（三角）と丸窓
  S.xpr(-17, 17, [[-12, 19], [12, 19], [0, 33]], plank, (x, y, z, nx) => {
    if (nx > 0.5) {
      const r = Math.hypot(y, z - 24);
      if (r < 4.6) return r > 3 || Math.abs(y) < 0.7 || Math.abs(z - 24) < 0.7 ? plankL : glow;
    }
    return Math.round(y) % 4 === 0 ? plankL : plank;
  });
  // 草屋根
  const grass = (x, y, z) => {
    const n = ((Math.round(x) * 7 + Math.round(z) * 13) % 11 + 11) % 11;
    return n < 2 ? turfHi : n > 8 ? turfD : turf;
  };
  S.xpr(-20, 20, [[16, 17], [16, 20], [0, 38], [-1, 35]], turf, grass);
  S.xpr(-20, 20, [[-16, 17], [-16, 20], [0, 38], [1, 35]], turfD, grass);
  // 煙突
  S.box(-9, -5, 37, 3.4, 3.4, 8, stone, (x, y, z) => (Math.round(z) % 4 === 0 ? stoneD : stone));
  S.box(-9, -5, 46, 4.4, 4.4, 1.4, stoneD);
  // 屋根の草
  for (let k = 0; k < 26; k++) {
    const x = -19 + (k * 11) % 39, v = ((k * 5) % 13) / 13;
    const y = 15 * (1 - v), z = 20.5 + 17 * v;
    const s = sw * (k % 2 ? 1.4 : 0.7) + Math.sin(p * TAU * 3 + k) * 0.6;
    S.line([x, y, z], [x + s, y + 1, z + 3 + (k % 3)], turfHi[k % 4 === 0 ? 4 : 3], 3);
  }
  for (let x = -20; x <= 20; x += 3) S.line([x, 0, 38], [x + sw, 0, 41 + ((x + 20) % 2)], turfHi[3], 3);
  // 花
  const flowers = [["#ff6a8a", -16, 0.2], ["#ffffff", -10, 0.62], ["#ffe36b", -3, 0.35], ["#ff9ad0", 4, 0.75], ["#ffffff", 9, 0.25], ["#ffe36b", 15, 0.55], ["#c49aff", 1, 0.1], ["#ff6a8a", 17, 0.85]];
  flowers.forEach((q, k) => {
    const x = q[1] + Math.sin(p * TAU * 2 + k) * 0.8, y = 16 * (1 - q[2]) + 0.5, z = 20.5 + 17.5 * q[2];
    const s = S.proj([x, y, z]), c = hex(q[0]);
    S.spx(s[0] - 1, s[1], c); S.spx(s[0] + 1, s[1], c); S.spx(s[0], s[1] - 1, c); S.spx(s[0], s[1] + 1, c); S.spx(s[0], s[1], hex("#ffd23a"));
  });
  for (let k = 0; k < 9; k++) {
    const x = -20 + k * 5;
    if (Math.abs(x) > 6) S.line([x, 17 + (k % 2), 3], [x + sw, 17 + (k % 2), 6 + (k % 3)], turfHi[3], 3);
  }
  // 煙
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 16) % N) / N;
    const x = -9 + Math.sin(u * TAU * 1.3) * 3 + u * 9, y = -5 - u * 4, z = 49 + u * 4;
    S.ball([x, y, z], 1.6 + Math.sin(u * Math.PI) * 2.2, ramp("#d4d4e4", 0.25));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return turf_house_iso;
},
function(){
const markhor_iso = (() => {
  // ねじれ角のマーコール　12fps・48コマ（アイソメトリック立体）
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

OX = 42; OY = 62; K = 0.82;
const fur = ramp("#a88c70"), furHi = ramp("#d0b896"), furD = ramp("#7a604c"), pale = ramp("#eee0c4", 0.45), muzzle = ramp("#7a604c"), horn = ramp("#96704a"), hornD = ramp("#66442a"), hoof = ramp("#3a2418");
const rock = ramp("#666e86"), rockHi = ramp("#8e98ac"), rockD = ramp("#454a60"), eye = ramp("#ffd23a", 0.3), dark = flat("#251728"), wind = hex("#9fc4f4");

function build(f, S) {
  const p = f / N, up = (Math.sin(p * TAU) + 1) * 1.3, w = Math.sin(p * TAU * 3);
  // 岩場
  S.zpr(0, 6, [[-19, -9], [-8, -15], [14, -13], [21, -2], [17, 12], [-4, 15], [-20, 7]], rockD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? rock : (Math.round(x - y) % 8 === 0 ? rock : rockD)));
  S.zpr(6, 9, [[-15, -7], [-6, -11], [11, -10], [15, -1], [11, 8], [-6, 10], [-16, 4]], rock, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.sin(x * 0.7) + Math.cos(y * 0.8) > 0.9 ? rockHi : rock));
  S.ell(17, -8, 4, 4, 4, 4, rockHi);
  S.ell(-13, 12, 3.4, 4, 4, 3.4, rockHi);
  // 脚
  for (const s of [-1, 1]) {
    S.tube([[-9, s * 5, 23], [-12, s * 5.6, 17], [-9.6, s * 5.6, 11]], 3, 1.7, s < 0 ? furD : fur);
    S.cyl(-9.4, s * 5.6, 8.8, 11.4, 2.3, 1.9, hoof);
    S.tube([[7, s * 5, 23], [8.4, s * 5.4, 17], [8.2, s * 5.4, 11]], 2.8, 1.7, s < 0 ? furD : fur);
    S.cyl(8.6, s * 5.4, 8.8, 11.4, 2.3, 1.9, hoof);
  }
  // 胴と尾
  S.ell(-2, 0, 25, 13.5, 8.2, 8.4, fur, (x, y, z) => (z < 22 ? furHi : fur));
  S.tube([[-14, 0, 28], [-18, 0, 30 + w], [-19, 0, 34 + w]], 2.4, 1, furD);
  // 首と胸毛
  const hz = 39 + up;
  S.rod([6, 0, 27], [13, 0, hz - 3], 7, 4.6, fur);
  for (let k = 0; k < 9; k++) {
    const u = (k % 5) / 4, y = k < 5 ? (k - 2) * 2.2 : (k - 6.5) * 2.6;
    const x = 9 + u * 1 + (k < 5 ? 4 - Math.abs(k - 2) : 2.4), z = k < 5 ? 29 + up * 0.5 : 24;
    S.tube([[x, y, z], [x + 1 - w, y * 1.1, z - 5], [x - w * 1.8, y * 1.15, z - 10 - (k % 2) * 2]], 2, 0.6, k % 2 ? pale : furHi);
  }
  // らせん角
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, a = u * TAU * 2.2;
      const x = 13 - u * 7 + Math.cos(a) * 2.2 * (1 - u * 0.4), y = s * (3 + u * 9) + Math.sin(a) * 2.2 * (1 - u * 0.4), z = hz + 4 + u * 19;
      S.ball([x, y, z], 2.7 - u * 1.7, i % 3 === 0 ? hornD : horn);
    }
  }
  // 頭
  S.ell(14, 0, hz, 6.2, 5.6, 5.8, fur);
  S.rod([15, 0, hz - 0.5], [22, 0, hz - 4], 4.2, 2.8, fur);
  S.ell(22, 0, hz - 4.2, 3, 3, 2.6, muzzle);
  S.dot([24.6, 1, hz - 3.6], dark[0], 2, 5);
  for (const s of [-1, 1]) {
    S.ball([17, s * 4.4, hz + 0.8], 1.8, eye);
    S.dot([18.6, s * 5, hz + 0.8], dark[0], 2, 5);
    S.rod([11.5, s * 5, hz + 1], [8, s * 12, hz - 1], 2.2, 0.8, furHi);
  }
  // あごひげ
  for (let k = -1; k <= 1; k++) S.tube([[20 - Math.abs(k), k * 1.8, hz - 6], [20 - w * 0.8, k * 2.2, hz - 11], [18.5 - w * 2.2, k * 2.4, hz - 16 + Math.abs(k) * 2]], 1.6, 0.5, pale);
  // 風
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 16) % 24) / 24, x = 17 - u * 12, y = 20 + k * 9;
    S.sline(x, y, x + Math.round(6 * Math.sin(u * Math.PI)), y, wind);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return markhor_iso;
},
function(){
const sharps_box_iso = (() => {
  // 注射針の回収ボックス　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 62; K = 0.95;
const yel = ramp("#eeb818", 0.5), yelHi = ramp("#ffd93c", 0.4), crim = ramp("#cc2428"), crimHi = ramp("#f04a3c"), hole = flat("#22040c"), label = ramp("#e4e8f2", 0.35), mark = flat("#c4202c"), markD = flat("#5c0a18");
const barrel = ramp("#a8e4f4", 0.35), grad = flat("#2a6a8a"), plunger = ramp("#d0d6e8"), tip = ramp("#e8761c"), steel = flat("#c8cee0");

function build(f, S) {
  const t = (f + 6) % 24;
  const open = t < 15 ? 1 : 1 - ease(15, 18, t) + ease(22, 24, t);
  // 本体
  S.zpr(0, 29, [[-13, -11], [13, -11], [15, -9], [15, 11], [13, 13], [-13, 13], [-15, 11], [-15, -9]], yel, (x, y, z, nx, ny, nz) => {
    if (ny > 0.5 && Math.abs(x) < 11 && z > 5 && z < 24) {
      const d = (cx, cz) => Math.hypot(x - cx, z - cz);
      if (d(0, 14) < 1.8) return markD;
      for (const q of [[0, 18], [-3.8, 12], [3.8, 12]]) { const r = d(q[0], q[1]); if (r > 2.4 && r < 4.2) return mark; }
      return label;
    }
    return z < 3 ? yel : yelHi;
  });
  // ふた
  S.zpr(29, 36, [[-15, -13], [15, -13], [17, -11], [17, 13], [15, 15], [-15, 15], [-17, 13], [-17, -11]], crim, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) {
      if (Math.abs(x) < 9 && Math.abs(y - 1) < 6.5) return hole;
      return Math.abs(x) < 11 && Math.abs(y - 1) < 8.5 ? crim : crimHi;
    }
    return z > 33.5 ? crimHi : crim;
  });
  // 回転ぶた（奥の辺を軸に立ち上がる）
  S.rot(Rx(open * 1.15), [0, -5.5, 36.6]);
  S.box(0, 1, 36.8, 9, 6.5, 1, crim, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x) < 7 && Math.abs(y - 1) < 4.5 ? crimHi : crim));
  S.tf(null);
  // 使い終えた針が落ちる
  if (t < 14) {
    const u = t / 14, z = 43 - u * u * 28, x = 1 - u * 1, y = 2;
    const seg = (a, b, r, m, pat) => { const lo = Math.max(36.5, z + a), hi = z + b; if (hi > lo) S.cyl(x, y, lo, hi, r, r, m, pat); };
    seg(-10, -4, 0.6, steel);
    seg(-4, -2, 1.6, tip);
    seg(-2, 9, 3.2, barrel, (lx, ly, lz) => (Math.round(lz - z + 20) % 3 === 0 && lx + ly > 0 && lx - ly < 1 ? grad : barrel));
    seg(9, 10.4, 4.4, plunger);
    seg(10.4, 13.5, 1.2, plunger);
    seg(13.5, 15, 3, plunger);
    if (t > 3 && t < 11) { const q = S.proj([x, y, z]); S.sline(q[0] - 9, q[1] - 14, q[0] - 9, q[1] - 6, hex("#8ab8e8")); S.sline(q[0] + 9, q[1] - 12, q[0] + 9, q[1] - 4, hex("#8ab8e8")); }
  }
  if (t >= 18 && t < 22) {
    const a = S.proj([10, -12, 45]), b = S.proj([-14, 8, 46]);
    S.spark(a[0], a[1], t - 16, WHITE, hex("#ffe36b"));
    S.spark(b[0], b[1], 2, WHITE, hex("#ffe36b"));
    for (const s of [-1, 1]) { const c = S.proj([s * 18, -s * 10, 39]); S.sline(c[0], c[1], c[0] + s * 4, c[1] - 3, hex("#ffd23a")); }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sharps_box_iso;
},
function(){
const night_light_iso = (() => {
  // 足元の常夜灯　12fps・48コマ（アイソメトリック立体）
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

OX = 36; OY = 62;
const plate = ramp("#d4d8ea", 0.45), plateHi = ramp("#f0f2fa", 0.4), plug = ramp("#aab0ca"), slot = flat("#2a2c44");
const moonOn = ramp("#ffdc4c", 0.3), moonOnH = ramp("#fff28c", 0.2), moonHalf = ramp("#dcbc5c", 0.4), moonOff = ramp("#8286a6"), face = flat("#6a3a14"), cheek = flat("#ff9a6a");

function build(f, S) {
  const p = f / N;
  const glow = 1 - (ease(0.6, 0.72, (p + 0.25) % 1) - ease(0.86, 0.98, (p + 0.25) % 1));
  const on = glow > 0.6, half = glow > 0.2;
  const M = on ? moonOn : half ? moonHalf : moonOff;
  // 壁の差込口（下の板）
  S.box(0, -7, 12, 16, 2, 13, plate, (x, y, z, nx, ny) => (ny > 0.5 && (Math.abs(x) > 14.5 || Math.abs(z - 12) > 11.5) ? plateHi : plate));
  for (const x of [-12, 12]) for (const z of [3, 21]) S.dot([x, -4.8, z], slot[0], 2, 4);
  S.box(0, -4.6, 6, 7, 0.6, 4.4, plug);
  for (const x of [-3, 3]) S.box(x, -3.8, 6, 0.9, 0.4, 2.2, slot);
  // 差し込み部
  S.box(0, -1, 17, 8, 4.5, 6.5, plug, (x, y, z) => (z > 14 && z < 18 && Math.round(z) % 2 === 0 ? slot : plug));
  // 月形の灯り
  S.rod([0, -2, 39], [0, 4, 39], 15, 15, M, (x, y, z) => {
    const u = -x, v = y; // u:右 v:上
    const e = Math.hypot(u - 9, v - 5.5);
    if (e < 11.5) return null;
    if (z > 5.5) {
      if (e < 13.8) return on ? moonOnH : M;
      for (const c of [[-9, -4.5, 2], [-2.5, -11, 1.5], [-8, 8, 1.2]]) if (Math.hypot(u - c[0], v - c[1]) < c[2]) return half ? moonHalf : moonOff;
    }
    return M;
  });
  // 寝顔
  const F = (u, v) => S.dot([u * 0.9, 4.4, 39 + v * 0.9], face[0], 1, 4);
  F(-11, 4); F(-10, 3); F(-9, 3); F(-8, 3); F(-7, 4);
  F(-7, -3); F(-6, -4); F(-5, -4); F(-4, -3);
  if (on) { S.dot([-10, 4.4, 38], cheek[0], 2, 4); }
  // 光のにじみ
  if (glow > 0.2) {
    const c = S.proj([-2, 4, 40]), r = 19 + glow * 4 + Math.sin(p * TAU * 4);
    for (let y = 3; y < 66; y++) for (let x = 3; x < 77; x++) {
      const d = Math.hypot(x - c[0], y - c[1]);
      if (d > r) continue;
      if (d > r - 3) { if (x % 2 === 0 && y % 2 === 0) S.back(x, y, hex("#e8b43c")); }
      else if ((x + y) % 2 === 0) S.back(x, y, hex(d > r - 7 ? "#f8c848" : "#ffdc5c"));
    }
  }
  // 星の粒
  const stars = [[58, 12, 0], [68, 30, 7], [62, 46, 13], [13, 10, 19], [8, 33, 4], [45, 6, 10], [70, 58, 16], [10, 52, 22]];
  for (const s of stars) {
    const t = (f + s[2]) % 24, r = [0, 1, 2, 3, 2, 1][Math.floor(t / 2)] || 0;
    if (t < 12 && glow > 0.4) S.spark(s[0], s[1], r, hex("#fffbd8"), hex("#ffc83a"));
    else S.spx(s[0], s[1], hex("#c9922c"));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return night_light_iso;
},
function(){
const shrink_light_iso = (() => {
  // 体が縮む縮小光　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 52; K = 0.8;
const vio = ramp("#7434cc"), vioHi = ramp("#a864f4", 0.45), vioPale = ramp("#d4a8ff", 0.4), vioD = ramp("#4c1c94"), white = flat("#ffffff"), core = ramp("#f8ecff", 0.3);

function build(f, S) {
  const t = (f + 4) % 24, u = t / 24;
  // 床をはう同心の輪
  for (let k = 0; k < 3; k++) {
    const v = (u + k / 3) % 1, r = 26 - v * 19, th = 3.6 - v * 1.4, rot = f / N * TAU + k;
    S.cyl(0, 0, 0, 3 - v * 1.2, r, r, k % 2 ? vioHi : vio, (x, y) => {
      if (Math.hypot(x, y) < r - th) return null;
      return Math.floor((Math.atan2(y, x) + rot + TAU * 3) / (TAU / 16)) % 4 === 0 ? null : (Math.hypot(x, y) > r - 1.2 ? vioPale : vioHi);
    });
  }
  // 内向きの矢じり
  const inward = ease(0, 0.8, u);
  for (let k = 0; k < 8; k++) {
    const q = k / 8 * TAU;
    const r = 28 - inward * 13 - (k % 2) * 1.5;
    const c = Math.cos(q), s = Math.sin(q);
    const pt = (d, side) => [c * d - s * side, s * d + c * side];
    const z = 5 + inward * 4;
    S.zpr(z, z + 3, [pt(r - 7, 0), pt(r + 1, -5), pt(r - 2, 0)], vio);
    S.zpr(z, z + 3, [pt(r - 7, 0), pt(r - 2, 0), pt(r + 1, 5)], vio);
    const a = pt(r + 2, 0), b = pt(Math.min(31, r + 7), 0);
    S.line([a[0], a[1], z + 1], [b[0], b[1], z + 1], vioHi[3], 3);
  }
  // 光の球
  const rad = t < 18 ? 12.5 - ease(0, 17, t) * 10 : t < 21 ? 1.6 : 1.6 + (t - 20) * 3.6;
  const cz = 27;
  S.ell(0, 0, 0.5, rad * 0.9 + 1, rad * 0.9 + 1, 0.6, vioD);
  if (rad > 2.2) {
    S.ball([0, 0, cz], rad, vioHi, (x, y, z, nx, ny, nz) => {
      const l = -0.1 * nx + 0.5 * ny + 0.86 * nz;
      return l > 0.9 ? white : l > 0.66 ? core : l > 0.2 ? vioPale : vioHi;
    });
    const q = S.proj([0, 0, cz]);
    for (let k = 0; k < 4; k++) {
      const a = k * TAU / 4 + f / N * TAU * 2, d = rad * 1.25 + 4;
      S.spx(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d, vioPale[2], 2);
    }
  } else {
    S.ball([0, 0, cz], 2.6, core);
  }
  if (t >= 17 && t < 21) {
    const q = S.proj([0, 0, cz]);
    S.spark(q[0], q[1], [7, 11, 8, 5][t - 17], WHITE, vioPale[2]);
    for (let a = 1; a < 8; a += 2) {
      const g = a / 8 * TAU, d = 5 + (t - 17) * 3;
      S.spx(q[0] + Math.cos(g) * d, q[1] + Math.sin(g) * d, core[3], 2);
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return shrink_light_iso;
},
function(){
const bleeding_heart_iso = (() => {
  // ハート形のケマンソウ　12fps・48コマ（アイソメトリック立体）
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

OX = 43; OY = 58;
const stem = ramp("#46943a"), stemD = ramp("#2c6c30"), leafC = ramp("#46943a"), leafHi = ramp("#72bc4a"), pink = ramp("#ec4c8c"), pinkHi = ramp("#ff80b0", 0.45), pinkD = ramp("#c02868"), white = ramp("#e4ecff", 0.35), soil = ramp("#6a4228"), soilD = ramp("#4a2c1c");

function build(f, S) {
  const p = f / N, sway = Math.sin(p * TAU);
  // 株元の土
  S.ell(-19, 0, 0.5, 9, 10, 3, soil);
  S.ell(-15, 5, 0.5, 4, 4, 2.4, soilD);
  // 葉
  const leaf = (x, y, z, dir, len, tilt, m) => {
    const c = Math.cos(dir), s = Math.sin(dir);
    const w = v => [x + c * v - s * 0, y + s * v, z + Math.sin(v / len * Math.PI) * tilt];
    for (let i = 1; i <= 5; i++) {
      const q = w(len * i / 6), r = Math.sin(i / 6 * Math.PI) * len * 0.2 + 0.8;
      S.ell(q[0], q[1], q[2], r + 0.8, r + 0.8, 1.2, m);
    }
    S.line([x, y, z + 1.5], w(len * 0.85).map((v, i) => (i === 2 ? v + 1.5 : v)), stemD[2], 3);
  };
  leaf(-18, 2, 3, 1.3 + sway * 0.04, 22, 6, leafHi);
  leaf(-18, -2, 3, -1.5 - sway * 0.04, 18, 7, leafC);
  leaf(-17, 3, 4, 0.55, 20, 5, leafC);
  leaf(-19, 0, 6, 2.5 + sway * 0.04, 13, 9, leafHi);
  leaf(-17, 0, 3, 0.02, 24, 5, leafHi);
  // 弓なりの茎
  const path = [[-19, 0, 2], [-20, 0, 18], [-17, 0, 33], [-10, 0, 43], [0, 0, 49], [10, 0, 50], [19, 0, 46], [25, 0, 38]];
  S.tube(path, 1.9, 0.9, stem);
  // ハート形の花
  const blooms = [[-9, 43, 8, 0], [3, 49, 7.2, 1], [14, 48, 6.2, 2], [23, 41, 5.2, 3]];
  for (const b of blooms) {
    const a = Math.sin(p * TAU * 2 - b[3] * 0.8) * 0.3;
    const L = 5 + (3 - b[3]) * 0.4, r = b[2];
    const x = b[0], z = b[1], y = 1;
    S.rot(Ry(a), [x, y, z]);
    const hz = z - L - r * 0.5;
    S.line([x, y, z], [x, y, hz], stem[3], 3);
    const m = b[3] % 2 ? pinkHi : pink;
    for (const s of [-1, 1]) S.ball([x + s * r * 0.42, y + 0.6, hz], r * 0.6, m);
    S.cyl(x, y + 0.6, hz - r * 1.25, hz - r * 0.1, 0.5, r * 0.98, m);
    S.ell(x - r * 0.45, y + r * 0.6 + 0.8, hz + r * 0.2, 1.2, 1, 1.2, white);
    S.line([x, y + r, hz + r * 0.2], [x, y + r, hz - r * 0.5], pinkD[1], 5);
    // 下の白い雫と反り返る花びら
    const tz = hz - r * 1.25;
    for (const s of [-1, 1]) S.rod([x, y + 0.6, tz + 1], [x + s * r * 0.55, y + 0.6, tz - 0.4], 1, 0.7, pinkD);
    S.rod([x, y + 0.6, tz + 1], [x, y + 0.6, tz - r * 0.45], 0.8, 1.1, white);
    S.ball([x, y + 0.6, tz - r * 0.55], r * 0.2 + 0.5, white);
    S.tf(null);
  }
  for (let k = 0; k < 6; k++) {
    const u = ((f + k * 8) % N) / N;
    const x = -8 + k * 6 + Math.sin(u * TAU * 2) * 2, y = 8 + (k % 3) * 3, z = 24 - u * 22;
    if (k % 2 === 0) { S.dot([x, y, z], pinkHi[2], 2, 2); }
  }
  if (f % 24 < 6) { const q = S.proj([24, 0, 52]); S.spark(q[0], q[1], 2, WHITE, pinkHi[4]); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bleeding_heart_iso;
}
]);
