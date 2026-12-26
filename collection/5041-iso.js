window.pixelBatch("5041-iso",[
function(){
const egg_coffee_iso = (() => {
  // ベトナムのたまごコーヒー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 39; OY = 55; K = 0.89;
const china = ramp("#d0e0f4", 0.45), rim = ramp("#94acd0"), coffee = ramp("#3a1a10", 0.4), coffeeHi = ramp("#6c3618"), glass = ramp("#bcd4f0", 0.4), cream = ramp("#ffd038", 0.35), creamL = ramp("#ffe874", 0.3), creamS = ramp("#eaa822", 0.35), foam = ramp("#fff8c4", 0.25), spoon = ramp("#aab4cc", 0.55);
function build(t, S) {
  const ph = t * TAU / 48, wob = Math.sin(ph * 2), sink = 2.5 - 2.5 * Math.cos(ph);
  S.cyl(0, 0, 0, 2, 22, 25, rim);
  S.cyl(0, 0, 2, 3.4, 25, 25.4, china, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 18 && Math.hypot(x, y) < 20 ? rim : china));
  S.cyl(0, 0, 3.4, 6, 10.4, 11, glass);
  S.cyl(0, 0, 6, 27, 11, 13.6, coffee, (x, y, z) => {
    const a = Math.atan2(y, x);
    if (a > 1.75 && a < 1.98) return glass;
    if (a > 2.08 && a < 2.2 && z > 12) return china;
    if (z > 20 + 2.6 * Math.sin(a * 4 + ph)) return cream;
    return z > 14 && a > 0.1 && a < 0.35 ? coffeeHi : coffee;
  });
  S.cyl(0, 0, 27, 29, 13.8, 14, glass, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y) > 12.4 ? china : creamS) : glass));
  // ふわふわの卵クリーム
  const h = (x, y) => {
    const r = Math.hypot(x, y) / 12.6;
    if (r > 1) return -9;
    return 29 + 9 * Math.sqrt(1 - r * r) + 0.9 * Math.sin(x * 0.7 + ph * 2) * Math.cos(y * 0.6 - ph) * (1 - r);
  };
  S.hmap(-13, 13, -13, 13, 27, 40, h, cream, (x, y, z) => {
    const r = Math.hypot(x, y), a = Math.atan2(y, x), s = (((r - a * 1.6 + wob * 0.6) % 6) + 6) % 6;
    return s < 1.3 && r > 2 && r < 10.5 ? foam : s < 3.4 ? creamL : cream;
  });
  S.ell(0.5, 0.5, 38, 3, 3, 2.6, foam);
  S.ell(1.5, -0.5, 40.6, 1.4, 1.4, 1.8, creamL);
  for (let k = 0; k < 6; k++) {
    const a = k * 1.9, r = 5 + (k * 3) % 6;
    if ((t + k * 8) % 24 < 14) { const x = Math.cos(a) * r, y = Math.sin(a) * r; S.glint([x, y, h(x, y) + 0.5], 0, hex("#fff8c4")); }
  }
  // 沈む匙
  const tip = [6, -5, 37 - sink], end = [19, -17, 52 - sink];
  S.rod(tip, end, 1.3, 1.8, spoon);
  S.ell(end[0], end[1], end[2], 3.2, 3.2, 3.2, spoon);
  S.ell(tip[0], tip[1], tip[2], 3, 3, 1.8, spoon);
  // 湯気
  for (let j = 0; j < 2; j++) {
    const q = S.proj(-7 + j * 6, 1 - j * 6, 42);
    for (let k = 0; k < 12; k++) {
      const u = (k + t / 2) % 12;
      if (k % 6 < 4) {
        const x = q[0] + Math.sin(u * 0.6 + j * 2) * 2, y = q[1] - u;
        S.spark(x, y, 0, hex("#d0e0f4")); S.spark(x + 1, y, 0, hex("#94acd0"));
      }
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return egg_coffee_iso;
},
function(){
const tequila_sunrise_iso = (() => {
  // 朝焼けカクテル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 39; OY = 63; K = 0.8;
const layers = ["#8c0c28", "#b81428", "#e83024", "#ff6018", "#ff8c14", "#ffb420", "#ffd838"].map(c => ramp(c, 0.32));
const glass = ramp("#dcecfa", 0.4), glassD = ramp("#a4bcdc"), straw = ramp("#5cc444"), strawD = ramp("#2c8434"), peel = ramp("#e86c0c", 0.4), pith = ramp("#ffd060", 0.3), pulp = ramp("#ff9c1c", 0.3), light = flat("#fff088"), coaster = ramp("#6a7ca8");
function build(t, S) {
  const ph = t * TAU / 48;
  S.cyl(0, 0, 0, 2.2, 17, 17, coaster, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 14 ? glassD : coaster));
  S.cyl(0, 0, 2.2, 6, 9.4, 9.8, glassD);
  // 氷（グラス越し）
  const ice = [[1.95, 34, 0.35], [0.5, 25, -0.3]];
  S.cyl(0, 0, 6, 45, 10, 13, layers[3], (x, y, z, nx, ny, nz) => {
    const a = Math.atan2(y, x), r = Math.hypot(x, y);
    if (nz > 0.5) {
      const u = x + 3, v = y - 3;
      return (Math.abs(u) < 3.6 && Math.abs(v) < 3.6) || (Math.abs(x - 4) < 3 && Math.abs(y + 3) < 3) ? pith : layers[6];
    }
    if (a > 1.8 && a < 2.02 && z < 42) return glass;
    if (z > 41.5) return glass;
    for (const [ia, iz, tilt] of ice) {
      const du = (a - ia) * 12, dv = z - iz - Math.sin(ph + ia * 3) * 1.2;
      const u = du * Math.cos(tilt) + dv * Math.sin(tilt), v = dv * Math.cos(tilt) - du * Math.sin(tilt), m = Math.max(Math.abs(u), Math.abs(v));
      if (m < 5 && m > 3.8) return light;
    }
    let lv = (z - 6) / 35 + 0.05 * Math.sin(a * 3 + ph * 2) + 0.03 * Math.sin(a * 7 - ph);
    // 赤が底へ沈んでにじむ
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48, da = (a - (0.2 + k * 0.85)) * 12 - Math.sin(u * 5 + k) * 2, dz = z - (34 - u * 24);
      if (da * da / Math.pow(3 - u, 2) + dz * dz / 40 < 1) lv -= 0.34 * (1 - u * 0.6);
    }
    const d = ((Math.round(x * 2) + Math.round(z)) & 1) * 0.07 - 0.035;
    return layers[Math.max(0, Math.min(6, Math.floor((lv + d) * 7)))];
  });
  S.cyl(0, 0, 45, 46.4, 13.4, 13.6, glass, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 11.8 ? null : glass));
  S.ell(-3.6, 3.6, 45.6, 3.4, 3.4, 2, pith);
  // ストロー
  S.rod([-2, -3, 36], [-10, -11, 62], 1.5, 1.5, straw, (x, y, z) => (z % 7 < 2.6 ? strawD : straw));
  // 縁の輪切り果実
  S.xf(Rz(-0.5), [13, 2, 45]);
  S.fpr(-1.6, 1.6, Array.from({ length: 16 }, (_, i) => [Math.cos(i * TAU / 16) * 10, Math.sin(i * TAU / 16) * 10]), peel, (x, y, z, nx, ny) => {
    const r = Math.hypot(x, z);
    if (ny < 0.5) return peel;
    if (r > 8.8) return peel;
    if (r > 7.2 || r < 1.6) return pith;
    const a = ((Math.atan2(z, x) - 0.3) / (TAU / 8) + 8) % 1;
    return a < 0.18 ? pith : pulp;
  });
  S.xf(null);
  // 気泡と水滴
  for (let k = 0; k < 5; k++) {
    const u = ((t + k * 10) % 48) / 48, a = 0.3 + (k * 0.47) % 2.2 + Math.sin(u * 9) * 0.06, z = 9 + u * 30, r = 10.2 + (z - 6) * 0.077;
    S.glint([Math.cos(a) * r, Math.sin(a) * r, z], 0, hex("#fff088"));
  }
  const d = (t % 48) / 48;
  S.glint([-4, 12.6, 30 - d * 18], 0, WHITE);
  S.glint([-4, 12.6, 31 - d * 18], 0, hex("#a4bcdc"));
  if (t % 24 < 6) S.glint([22, 0, 56], t % 3 === 0 ? 3 : 2, hex("#ffd838"), WHITE);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tequila_sunrise_iso;
},
function(){
const baobab_dusk_iso = (() => {
  // バオバブ並木の夕暮れ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 52; K = 0.82;
const sky = ["#2c1c54", "#56286c", "#8c3474", "#c4486c", "#ec6c54", "#ff9c48", "#ffc854"].map(flat);
const sun = flat("#fff0a0"), cl = flat("#d4587c"), clHi = flat("#fcd0b0"), soil = ramp("#7c2c24", 0.4), grass = ramp("#54202c", 0.35), road = ramp("#cc6430", 0.4), rut = ramp("#e8904c", 0.35), earth = ramp("#4c1c28"), trunk = ramp("#3c1830", 0.5), leaf = ramp("#2c1028", 0.45), M = hex("#2a1024");
function build(t, S) {
  // 夕空の二面
  const paint = (x, y, z) => {
    const w = x - y;
    const lv = (33 - z) / 30 * 6 + ((Math.round(w) + Math.round(z)) & 1) * 0.5 - 0.25;
    const sx = w - 2, sz = z - 9;
    if (sx * sx + sz * sz < 70) return sun;
    for (const [x0, cz, len] of [[5, 29, 10], [50, 22, 8], [80, 16, 11]]) {
      const c = (((x0 + t) % 96) + 96) % 96 - 48, du = (w - c) / len;
      if (du * du + Math.pow((z - cz) / 2.2, 2) < 1) return z < cz - 0.6 ? clHi : cl;
      if (du * du * 3.5 + Math.pow((z - cz - 1.8) / 1.8, 2) < 1) return cl;
    }
    return sky[Math.max(0, Math.min(6, Math.round(lv)))];
  };
  S.bx(-22, -20, -20, 21, -5, 37, sky[1], paint);
  S.bx(-22, 21, -22, -20, -5, 37, sky[1], paint);
  // 大地と赤土の道
  S.bx(-20, 21, -20, 21, -5, 0, earth, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return z < -2.5 ? earth : soil;
    const d = Math.abs(x - y);
    if (d < 9 + (x + y) * 0.06) return Math.abs(d - 4) < 1 ? rut : (Math.round(x) * 7 + Math.round(y) * 17 + 999) % 23 === 0 ? soil : road;
    return (Math.round(x) * 5 + Math.round(y) * 11 + 999) % 9 === 0 ? soil : grass;
  });
  // バオバブ
  const tree = (x, y, s) => {
    S.cyl(x, y, 0, 8 * s, 4.6 * s, 3.6 * s, trunk);
    S.cyl(x, y, 8 * s, 24 * s, 3.6 * s, 2.6 * s, trunk, (px, py, z, nx, ny) => (nx > 0.9 ? soil : trunk));
    for (const [du, dz] of [[-9, 30], [-4, 33], [2, 34], [8, 30], [0, 29]]) {
      const e = [x + du * s * 0.7, y - du * s * 0.7, dz * s];
      S.rod([x, y, 22 * s], e, 1.5 * s, 0.7 * s, trunk);
      S.ell(e[0], e[1], e[2] + 0.6, 3.6 * s, 3.6 * s, 2 * s, leaf);
    }
  };
  tree(-13, -2, 0.62);
  tree(-2, -13, 0.62);
  tree(-9, 9, 0.85);
  tree(9, -9, 0.85);
  tree(1, 16, 0.9);
  tree(16, 1, 0.9);
  // 横切る鳥の影
  for (let k = 0; k < 3; k++) {
    const x = Math.round((((t * 2 + 30 - k * 7) % 96) + 96) % 96 - 8), y = 24 + [0, 5, -4][k] + Math.round(Math.sin((t + k * 4) * TAU / 16));
    if (x < 9 || x > 70) continue;
    const w = (t + k * 3) % 8 < 4 ? -1 : 1, lift = Math.abs(x - 40) * 0.3;
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [-2, w], [2, w], [-3, w], [3, w]]) S.spark(x + dx, y + lift + dy, 0, M);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return baobab_dusk_iso;
},
function(){
const glow_shroom_forest_iso = (() => {
  // 光るキノコの幻想林　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 52; K = 0.82;
const night = ["#110c30", "#1e1650", "#2c1f62", "#3a2878"].map(flat);
const moss = ramp("#104c48", 0.4), mossHi = ramp("#1c7860", 0.35), soil = ramp("#241c48"), stem = ramp("#d8d0ee", 0.45), gill = ramp("#8c78bc"), far = flat("#0c0824"), spot = flat("#e8fff4");
const kinds = {
  cyan: [ramp("#14a4a4", 0.45), ramp("#38dcc8", 0.35)],
  pink: [ramp("#d038ac", 0.45), ramp("#ff70cc", 0.35)],
  lilac: [ramp("#8c48c8", 0.45), ramp("#b478ec", 0.35)]
};
function build(t, S) {
  const ph = t * TAU / 48;
  const paint = (x, y, z) => {
    const w = x - y, edge = Math.abs((((w + 45) % 19) + 19) % 19 - 9);
    if (edge < 2 + (z < 6 ? (6 - z) * 0.3 : 0)) return far;
    return night[Math.max(0, Math.min(3, Math.floor((34 - z) / 10 + ((Math.round(w) + Math.round(z)) & 1) * 0.4)))];
  };
  S.bx(-22, -20, -20, 21, -5, 36, night[1], paint);
  S.bx(-22, 21, -22, -20, -5, 36, night[1], paint);
  S.bx(-20, 21, -20, 21, -5, 0, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > -1.6 ? ((Math.round(x) * 5 + Math.round(y) * 11 + 999) % 7 === 0 ? mossHi : moss) : soil));
  const shroom = (x, y, h, r, kind, beat) => {
    const glow = Math.max(0, Math.sin(ph * 2 - beat));
    const m = kinds[kind][glow > 0.4 ? 1 : 0];
    S.cyl(x, y, 0, h, r * 0.3, r * 0.2, stem);
    S.cyl(x, y, h - 1.4, h + 0.4, r * 0.7, r, gill);
    S.ell(x, y, h, r, r, r * 0.72, m, (px, py, pz) => {
      if (pz < h) return null;
      const a = Math.atan2(py - y, px - x), u = (pz - h) / (r * 0.72);
      const dots = [[0.3, 0.55], [1.5, 0.3], [2.4, 0.6], [1, 0.82], [-0.5, 0.35], [2, 0.12]];
      for (const [da, du] of dots) if (Math.hypot((a - da) * Math.sqrt(1 - u * u), (u - du) * 1.2) * r < 1.6) return spot;
      return u < 0.12 ? kinds[kind][1] : m;
    });
    if (glow > 0.6) for (let i = 0; i < 5; i++) S.glint([x + Math.cos(i * 0.8 - 1.2) * (r + 2.5), y - Math.sin(i * 0.8 - 1.2) * 3, h + 3 + Math.sin(i * 0.8) * r * 0.8], 0, hex("#90fce0"));
  };
  shroom(-9, -9, 20, 11, "pink", 2.6);
  shroom(-14, 7, 11, 6, "lilac", 1.3);
  shroom(8, -13, 25, 7.4, "cyan", 0);
  shroom(-2, 11, 8, 4.4, "cyan", 4.4);
  shroom(12, -1, 12, 7, "lilac", 3.9);
  shroom(6, 13, 6, 5, "pink", 0.8);
  shroom(16, 13, 7, 3.6, "cyan", 5.2);
  // 舞う胞子
  for (let k = 0; k < 16; k++) {
    const u = ((t + k * 9) % 48) / 48;
    const x = 12 + (k * 23) % 56 + Math.sin(u * TAU + k) * 3;
    const y = 16 + ((((k * 17) % 50 - u * 50) % 50) + 50) % 50;
    S.spark(x, y, k % 5 === 0 ? 1 : 0, hex(k % 3 === 0 ? "#90fce0" : k % 3 === 1 ? "#ffb8e8" : "#e8fff4"), hex("#14a4a4"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glow_shroom_forest_iso;
},
function(){
const witch_study_iso = (() => {
  // 魔女の調合部屋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 52; K = 0.79;
const mortar = flat("#1e1a30"), stone = ["#35304a", "#4c4662", "#66607c"].map(flat), floorW = ramp("#66384a", 0.45), floorD = ramp("#3c2030"), wood = ramp("#a86434", 0.45), woodD = ramp("#4a2418"), iron = ramp("#4c4662", 0.65), ironHi = ramp("#88829a"), brew = ramp("#38c83c", 0.35), brewHi = flat("#90f450"), wax = ramp("#f4e8b0", 0.3), flame = flat("#ff6c24"), flameHi = flat("#fff29a"), cork = ramp("#d4924c"), herb = ramp("#5c7a34"), herbHi = ramp("#8ca448");
const jars = { v: ramp("#9c50c8", 0.4), y: ramp("#2c88d4", 0.4), r: ramp("#d83450", 0.4), n: ramp("#28a848", 0.4), t: ramp("#ffa424", 0.4) };
function build(t, S) {
  const ph = t * TAU / 48;
  const paint = (x, y, z) => {
    const u = x - y + 60, row = Math.floor((z + 70) / 6), s = (u + (row % 2) * 6) % 12;
    if ((z + 70) % 6 < 1 || s < 1) return mortar;
    return stone[((Math.floor((u + (row % 2) * 6) / 12) + row) % 3 === 0 ? 0 : 1) + (x - y > 0 ? 1 : 0)];
  };
  S.bx(-22, -20, -20, 21, -4, 38, stone[1], paint);
  S.bx(-22, 21, -22, -20, -4, 38, stone[1], paint);
  S.bx(-22, 21, -22, -19, 38, 40.5, wood);
  S.bx(-22, -19, -19, 21, 38, 40.5, wood);
  S.bx(-20, 21, -20, 21, -4, 0, floorW, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (((x + 40) % 8) < 1 ? floorD : floorW) : floorD));
  // 吊るした薬草
  const bunch = (x, y, k, tip) => {
    const sw = Math.sin(ph + k) * 1.3;
    S.line([[x, y, 39], [x + sw * 0.4, y, 34]], cork[2], 3);
    for (let i = -2; i <= 2; i++) S.rod([x + sw * 0.4, y, 34], [x + sw + i * 1.7, y - i * 0.5, 26 + Math.abs(i)], 0.6, 1.5, i % 2 ? herb : herbHi);
    if (tip) for (let i = -2; i <= 2; i += 2) S.ell(x + sw + i * 1.7, y - i * 0.5, 25.6 + Math.abs(i), 1.7, 1.7, 1.7, tip);
  };
  bunch(-11, -18, 1, jars.v); bunch(3, -18, 2, null); bunch(-18, -6, 3, jars.r); bunch(-18, 9, 4, null);
  // 棚と瓶
  S.bx(-20, -15.6, -14, 8, 17, 19, wood);
  S.bx(-10, 14, -20, -15.6, 17, 19, wood);
  const jar = (x, y, z, c, tall) => {
    if (tall) S.cyl(x, y, z, z + 7, 2, 2, c);
    else S.ell(x, y, z + 3, 3, 3, 3.2, c);
    const h = tall ? 7 : 5.6;
    S.cyl(x, y, z + h, z + h + 2, 1, 1, ramp("#8cd4f4"));
    S.cyl(x, y, z + h + 2, z + h + 3.2, 1.3, 1.3, cork);
    S.glint([x + 1, y + 1.8, z + 4], 0, WHITE);
  };
  jar(-17.6, -10, 19, jars.v); jar(-17.6, -3, 19, jars.y, true); jar(-17.6, 4, 19, jars.r);
  jar(-5, -17.6, 19, jars.n); jar(3, -17.6, 19, jars.t, true); jar(10, -17.6, 19, jars.y);
  // ろうそく
  for (const [x, y, k, h] of [[-15, 15, 0, 11], [15, -14, 3, 9]]) {
    const fl = [0, 1, 1, 0, -1, 0, 1, -1][(t + k) % 8];
    S.cyl(x, y, 0, 1.4, 3.4, 3.4, cork);
    S.cyl(x, y, 1.4, h, 1.6, 1.6, wax);
    S.ell(x, y, h + 2.4, 1.6, 1.6, 2.4, flame);
    S.rod([x, y, h + 2], [x + fl * 0.8, y - fl * 0.8, h + 7 + (k + t) % 2], 1.2, 0.2, flame);
    S.ell(x + 0.6, y + 0.6, h + 2, 0.9, 0.9, 1.6, flameHi);
  }
  // 大鍋と火
  const cx = 3, cy = 3;
  for (let k = 0; k < 5; k++) {
    const a = -0.6 + k * 0.6, h = 5 + ((t + k * 3) % 6 < 3 ? 2 : 0);
    S.rod([cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, 0], [cx + Math.cos(a) * 11.6, cy + Math.sin(a) * 11.6, h], 2, 0.2, k % 2 ? flame : flameHi);
  }
  for (const a of [0.1, 1.5, 3.9]) S.cyl(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 0, 6, 1.6, 2, iron);
  S.ell(cx, cy, 11, 13, 13, 10, iron, (x, y, z) => (z > 16 ? null : z > 8 && z < 9.4 ? ironHi : iron));
  S.cyl(cx, cy, 15, 18, 11, 11.6, iron, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return ironHi;
    const r = Math.hypot(x - cx, y - cy);
    return r > 9 ? ironHi : Math.hypot(x - cx + 2, y - cy - 2) < 4 ? brewHi : brew;
  });
  // 緑の泡と湯気
  for (let k = 0; k < 8; k++) {
    const u = ((t + k * 6) % 24) / 24, a = k * 2.3, r = 2 + (k * 3) % 6;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, z = 18 + u * 12;
    if (u < 0.75) {
      const s = k % 3 === 0 ? 2.2 : 1.5;
      S.ell(x, y, z, s, s, s, brew);
      S.glint([x, y + 1, z + 1], 0, hex("#e4ffa0"));
    } else {
      const q = S.proj(x, y, z);
      for (const d of [[-2, -1], [2, -1], [0, -3], [-2, 2], [2, 2]]) S.spark(q[0] + d[0], q[1] + d[1], 0, hex("#90f450"));
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return witch_study_iso;
},
function(){
const rainbow_mountain_iso = (() => {
  // 虹色の縞模様の山　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 52; K = 0.83;
const bands = ["#c0342c", "#e8a424", "#489c50", "#2c989c", "#94448c", "#c0844c"].map(c => ({ n: ramp(c, 0.55), lit: ramp(mixHex(c), 0.5), sh: ramp(c, 0.7).map((v, i, a) => a[Math.max(0, i - 1)]) }));
function mixHex(c) { return "#" + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * 1.2 + 22)).toString(16).padStart(2, "0")).join(""); }
const snow = ramp("#fff6b0", 0.3), rock = ramp("#c0844c", 0.5), dirt = ramp("#7c4c30", 0.45), cloudC = ramp("#eef2fc", 0.3);
const cells = new Float32Array(93 * 93);
for (let j = 0; j < 93; j++) {
  for (let i = 0; i < 93; i++) {
    const x = i / 2 - 23, y = j / 2 - 23;
    const peak = (px, py, hgt, rad) => {
      const dx = x - px, dy = y - py, a = Math.atan2(dy, dx);
      const d = Math.hypot(dx, dy) / (rad * (1 + 0.13 * Math.sin(a * 7 + px) + 0.07 * Math.sin(a * 13)));
      return hgt * (1 - Math.pow(d, 1.15));
    };
    let h = Math.max(peak(-4, -5, 36, 23), peak(11, 2, 23, 15), peak(-11, 11, 17, 13), 0);
    cells[j * 93 + i] = Math.abs(x) > 21 || Math.abs(y) > 21 ? -9 : 4 + h;
  }
}
const hg = (x, y) => cells[Math.round((y + 23) * 2) * 93 + Math.round((x + 23) * 2)];
function build(t, S) {
  const ph = t * TAU / 48, hot = Math.floor(t / 8), shadowX = ((t * 1.25 + 26) % 60) - 30;
  S.hmap(-21, 21, -21, 21, 0, 41, hg, bands[0].n, (x, y, z) => {
    if (z < 3 || (hg(x, y) - z > 1.6 && z < 4)) return dirt;
    const v = z + x * 0.34 - y * 0.12 + Math.sin(x * 0.3 + y * 0.2) * 1.6;
    const idx = ((Math.floor((v + 60) / 5) % 6) + 6) % 6;
    const sx = x - y - shadowX, sy = z - 18;
    const b = bands[idx];
    if (sx * sx / 90 + sy * sy / 230 < 1) return b.sh;
    if (z > 37.5) return snow;
    return idx === hot % 6 ? b.lit : b.n;
  });
  // ふもとの岩
  for (const [x, y, r] of [[17, 16, 3.6], [8, 18, 2.6], [18, 7, 2.4], [-17, 18, 2.8]]) S.ell(x, y, 5, r, r, r * 0.8, rock);
  // 雲
  const cloud = (x, y, z, s, k) => {
    const d = Math.sin(ph + k) * 2;
    for (const [u, dz, r] of [[0, 0, 5], [-5, -1, 3.6], [5, -0.6, 3.8], [1.5, 2.6, 3.4]]) S.ell(x + d + u * s * 0.7, y - d - u * s * 0.7, z + dz * s, r * s, r * s, r * s * 0.75, cloudC);
  };
  cloud(-16, 9, 33, 0.95, 1);
  cloud(9, -15, 36, 0.8, 3);
  if (t % 16 < 5) S.glint([-4, -5, 45], t % 16 === 2 ? 3 : 2, hex("#ffd444"), WHITE);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rainbow_mountain_iso;
},
function(){
const chain_platform_iso = (() => {
  // 鎖で吊られた足場　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 56; K = 0.84;
const top = ramp("#b4b0b8", 0.5), side = ramp("#827e8c", 0.5), crack = ramp("#5c586a"), pale = ramp("#d0ccc8", 0.4), link = ramp("#9aa2bc", 0.6), linkD = ramp("#70789a", 0.55), moss = ramp("#4c8c38"), mossHi = ramp("#88bc48", 0.4), M = ramp("#50546c");
function build(t, S) {
  const ph = t * TAU / 48, a = 0.13 * Math.sin(ph);
  const R = Ry(a), O = [0, 0, 55];
  const at = v => { const q = app(R, v); return [q[0] + O[0], q[1] + O[1], q[2] + O[2]]; };
  const corners = [[-15, -12], [15, -12], [-15, 12], [15, 12]];
  S.xf(R, O);
  S.bx(-18, 18, -15, 15, -51, -43, side, (x, y, z, nx, ny, nz) => {
    const h = (Math.round(x) * 7 + Math.round(y) * 5 + Math.round(z) * 3 + 999) % 23;
    if (nz > 0.5) {
      if (Math.abs(x + 5.5 + Math.sin(y)) < 0.6 || Math.abs(y - 1 - Math.sin(x * 0.7)) < 0.6 && x > -5) return side;
      return h === 0 ? side : h === 7 ? pale : top;
    }
    if (Math.abs(z + 47) < 0.6 || (Math.abs((((x + y + 40) % 12) - 6)) < 0.6)) return crack;
    return h === 0 ? crack : h === 9 ? top : side;
  });
  S.bx(-15, 15, -12, 12, -54, -51, crack);
  S.xf(null);
  // 苔
  for (const [x, y] of [[-12, 14], [1, 14.6], [13, 14], [17, -3], [-7, -10]]) {
    const p = at([x, y, -42.8]);
    S.ell(p[0], p[1], p[2], 3.6, 2.4, 1.4, moss);
    S.ell(p[0] - 1, p[1], p[2] + 0.8, 1.6, 1.2, 0.9, mossHi);
    if (y > 10) S.line([[p[0], 15.4 + p[1] - y, p[2]], [p[0], 15.4 + p[1] - y, p[2] - 5]], moss[1], 2);
  }
  // 鎖
  corners.forEach(([x, y], c) => {
    const end = at([x, y, -42]), from = O, n = 9;
    const d = [end[0] - from[0], end[1] - from[1], end[2] - from[2]];
    const pt = u => [from[0] + d[0] * u, from[1] + d[1] * u, from[2] + d[2] * u];
    for (let k = 0; k < n; k++) {
      const m = y < 0 ? linkD : link;
      if (k % 2 === 0) S.chain([pt((k + 0.15) / n), pt((k + 0.85) / n)], 1.25, 1.25, m, null, 0.9);
      else S.rod(pt((k - 0.3) / n), pt((k + 1.3) / n), 0.55, 0.55, m);
    }
    S.ell(end[0], end[1], end[2] - 0.4, 2.8, 2.8, 2, M);
  });
  S.ell(O[0], O[1], O[2], 3.8, 3.8, 3.8, M);
  S.ell(O[0], O[1], O[2] + 4.4, 1.8, 1.8, 2.2, link);
  // きしみと落ちる小石
  if (Math.abs(Math.sin(ph)) > 0.88) {
    const s = Math.sin(ph) > 0 ? -1 : 1, q = S.proj(O[0], O[1], O[2]), x = q[0] + s * 9, y = q[1] + 1;
    for (const [dx, dy] of [[0, 0], [1, -1], [2, -2], [1, 3], [2, 3], [3, 3]]) S.spark(x + s * dx, y + dy, 0, hex(dy > 0 && dx === 1 ? "#ffffff" : "#ffe468"));
  }
  for (let k = 0; k < 3; k++) {
    const u = ((t + k * 17) % 48) / 16;
    if (u > 1) continue;
    const p = [[-14, 12], [2, 15], [15, 6]][k], z = 3 - u * u * 8;
    S.ell(p[0], p[1], z, 1.3, 1.3, 1.3, side);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chain_platform_iso;
},
function(){
const nixie_clock_iso = (() => {
  // ニキシー管時計　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 52; K = 0.86;
const wood = ramp("#9a5224", 0.55), woodHi = ramp("#c47634", 0.45), woodD = ramp("#6e3618"), brass = ramp("#c89c3c"), steel = ramp("#74606c"), tube = ramp("#43343e", 0.45), tubeM = ramp("#6a3c30", 0.45), mesh = ramp("#5a4250"), knob = ramp("#b0a0b0");
const GL = {
  0: [[1, 0], [4, 0], [5, 2], [5, 10], [4, 12], [1, 12], [0, 10], [0, 2], [1, 0]],
  1: [[1, 2], [3, 0], [3, 12]],
  2: [[0, 2], [1, 0], [4, 0], [5, 2], [5, 4], [0, 12], [5, 12]],
  3: [[0, 0], [5, 0], [2, 5], [4, 5], [5, 7], [5, 10], [4, 12], [1, 12], [0, 10]],
  4: [[4, 12], [4, 0], [0, 8], [5, 8]],
  7: [[0, 0], [5, 0], [2, 12]],
  8: [[1, 0], [4, 0], [5, 2], [4, 5], [1, 5], [0, 2], [1, 0], [1, 5], [0, 8], [0, 10], [1, 12], [4, 12], [5, 10], [5, 8], [4, 5]],
  9: [[5, 4], [4, 6], [1, 6], [0, 4], [0, 2], [1, 0], [4, 0], [5, 2], [5, 8], [3, 12]]
};
const sets = [[1, 0], [2, 9], [4, 3], [7, 8]];
function build(t, S) {
  for (const x of [-27, 23]) for (const y of [-9, 6]) S.bx(x, x + 4, y, y + 3, 0, 2, woodD);
  S.bx(-29, 29, -10, 10, 2, 12, wood, (x, y, z, nx, ny, nz) => (nz < 0.5 && (z + Math.round(Math.sin((x + y) * 0.2) * 1.5)) % 3.6 < 1 ? woodD : wood));
  S.bx(-28, 28, -9, 9, 12, 13.4, woodHi);
  S.bx(-10, 10, 10, 10.8, 4, 10, brass);
  for (let i = 0; i < 4; i++) S.ell(-7 + i * 4.6, 11, 7, 1.2, 1, 1.2, (t + i * 12) % 48 < 24 ? flat("#ff9420") : woodD);
  for (const x of [-21, 21]) S.ell(x, 10.4, 7, 2.6, 1.6, 2.6, knob);
  // 四本の管と橙の数字
  for (let k = 0; k < 4; k++) {
    const x = -21 + k * 14;
    const since = (t - k * 6 + 48) % 24, d = sets[k][Math.floor((t - k * 6 + 48) / 24) % 2];
    S.cyl(x, 0, 13.4, 16.4, 6.6, 6.6, steel);
    S.cyl(x, 0, 16.4, 34, 6, 6, tube, (px, py, z, nx, ny) => (since >= 2 && Math.hypot((px - x - py) / 7, (z - 25) / 9) < 1 ? tubeM : (Math.round(z) % 4 === 0 ? mesh : tube)));
    S.ell(x, 0, 34, 6, 6, 5.4, tube, (px, py, z) => (z < 34 ? null : tube));
    S.cyl(x, 0, 38.6, 42, 1.4, 0.8, steel);
    const c = S.proj(x, 0, 27), gx = c[0] - 2, gy = c[1] - 4;
    const q = GL[d];
    const stroke = (dx, dy, color) => {
      for (let i = 0; i < q.length - 1; i++) {
        const a = q[i], b = q[i + 1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let j = 0; j <= n; j++) S.spark(Math.round(gx + a[0] + (b[0] - a[0]) * j / n) + dx, Math.round(gy + a[1] + (b[1] - a[1]) * j / n) + dy, 0, color);
      }
    };
    if (since >= 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1]]) stroke(dx, dy, hex("#c04808"));
    stroke(0, 0, hex(since < 2 ? "#e05c08" : "#ffc050"));
    if (since >= 2 && (t + k * 5) % 12 < 6) S.spark(gx + q[0][0], gy + q[0][1], 0, hex("#fff8d0"));
    S.line([[x - 3.6, 4.8, 18], [x - 3.6, 4.8, 33]], hex("#b0a0b0"), 2);
    S.glint([x - 2.4, 3.6, 36.6], 0, WHITE, hex("#ece4f0"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nixie_clock_iso;
},
function(){
const telegraph_key_iso = (() => {
  // モールス電鍵　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 41; OY = 47; K = 0.92;
const base = ramp("#2c2838", 0.45), baseHi = ramp("#46425a", 0.4), brass = ramp("#dca828", 0.55), brassHi = ramp("#ffd85c", 0.45), brassD = ramp("#a87418"), knob = ramp("#34303f", 0.6), coil = ramp("#a09cb4"), wire = ramp("#b42c24", 0.4), wood = ramp("#8c5228", 0.5);
const marks = [[0, 3], [6, 3], [12, 9], [24, 3], [30, 9], [42, 3]];
const path = [[-21, 2, 3], [-26, -2, 1.4], [-24, -13, 1.4], [-15, -18, 1.4], [-3, -16, 1.4], [8, -19, 1.4], [19, -16, 1.4], [23, -9, 1.4], [19, -5, 4]];
function along(u) {
  const v = Math.max(0, Math.min(1, u)) * (path.length - 1), k = Math.min(path.length - 2, Math.floor(v)), f = v - k;
  return [0, 1, 2].map(j => path[k][j] + (path[k + 1][j] - path[k][j]) * f);
}
function build(t, S) {
  let down = false;
  for (const m of marks) if (t >= m[0] && t < m[0] + m[1]) down = true;
  const tilt = down ? 0.085 : -0.03;
  S.bx(-24, 24, -10, 14, 0, 3, wood);
  S.bx(-22, 22, -8, 12, 3, 8, base, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) > 20 || y > 10 || y < -6) ? baseHi : base));
  S.chain(path, 1.1, 1.1, wire, null, 0.8);
  const post = (x, y, z1, r) => {
    S.cyl(x, y, 8, 9.6, r + 1.4, r + 1.4, brassD);
    S.cyl(x, y, 9.6, z1, r, r, brass);
    S.ell(x, y, z1, r, r, 1.4, brassHi);
  };
  post(-18, 2, 13, 2.6);
  post(19, -4, 12, 2.4);
  post(17, 2, 11, 2);
  // ばね
  const zL = x => 18 - (x + 2) * Math.sin(tilt);
  for (let z = 9; z < zL(5) - 1.5; z += 1.8) S.cyl(5, 2, z, z + 1, 2.6, 2.6, coil);
  // 軸と真鍮のレバー
  for (const y of [-2.6, 6.6]) S.bx(-4.6, 0.6, y - 1.2, y + 1.2, 8, 19, brassD);
  S.rod([-20, 2, zL(-20)], [18, 2, zL(18)], 2.2, 2.2, brassHi);
  S.rod([-2, -4, 18], [-2, 8, 18], 1.6, 1.6, brass);
  S.ell(-2, 8.4, 18, 2.2, 1.4, 2.2, brassHi);
  S.rod([-15, 2, zL(-15) - 5], [-15, 2, zL(-15) + 5], 1.4, 1.4, brass);
  S.ell(-15, 2, zL(-15) + 6, 2.6, 2.6, 2, brassHi);
  // 丸いつまみ
  const kz = zL(17);
  S.cyl(17, 2, kz, kz + 5, 2.2, 2.2, brass);
  S.cyl(17, 2, kz + 5, kz + 7.4, 7.4, 7.4, knob);
  S.ell(17, 2, kz + 7.4, 5.4, 5.4, 4, knob);
  S.glint([15, 4, kz + 11], 0, WHITE, hex("#a09cb4"));
  S.glint([14.4, 3, kz + 11], 0, hex("#e8e4f4"));
  if (down) {
    const m = marks.filter(v => t >= v[0]).pop();
    if (t - m[0] < 2) S.glint([22, 6, 13], 2, hex("#ffe84c"), WHITE);
  }
  // 導線を走る点と線の光
  for (const m of marks) {
    const age = (t - m[0] + 48) % 48;
    if (age >= 24) continue;
    const head = age / 24, len = m[1] > 3 ? 0.11 : 0.015;
    for (let i = 0; i <= 8; i++) {
      const u = head - len * i / 8;
      if (u < 0) continue;
      const p = along(u);
      S.glint([p[0], p[1], p[2] + 1.6], 1, hex("#ffe84c"), hex("#ffe84c"));
      S.glint([p[0], p[1], p[2] + 1.6], 0, WHITE);
    }
  }
  if (t % 24 < 6) S.glint([-18, 2, 17], 3, hex("#4cc8ff"), WHITE);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return telegraph_key_iso;
},
function(){
const tlr_camera_iso = (() => {
  // 二眼レフカメラ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 37; OY = 62; K = 0.98;
const body = ramp("#3a3648", 0.6), bodyD = ramp("#2a2634"), plate = ramp("#c0c8d8", 0.55), plateD = ramp("#8c94a8"), face = ramp("#55516a", 0.55), ring = ramp("#d0d8e8", 0.55), black = ramp("#181420", 0.3), glassA = ramp("#1c3470"), glassB = ramp("#2c68b0", 0.4), ground = ramp("#64b4e4", 0.3), strap = ramp("#a0602c"), violet = flat("#7c3c90");
function build(t, S) {
  const ph = t * TAU / 48;
  const leather = (x, y, z) => ((((Math.round(x) * 3 + Math.round(y) * 5 + Math.round(z) * 7) % 7) + 7) % 7 === 0 ? face : body);
  S.bx(-13, 13, -10, 10, 0, 4, plate);
  S.bx(-12.4, 12.4, -9.4, 9.4, 4, 36, body, leather);
  S.bx(-13, 13, -10, 10, 36, 40, plate);
  S.bx(-10, 10, 9.4, 10.6, 5, 35, face);
  // 上蓋の覗き窓
  S.bx(-8, 8, -7, 7, 40, 41, black);
  S.bx(-6.4, 6.4, -5.4, 5.4, 41, 41.6, ground, (x, y) => ((((x - y + 40) % 11) + 11) % 11 < 2.4 ? flat("#c4f0ff") : ground));
  S.bx(-8.6, 8.6, -8.4, -7, 40, 50, body);
  S.bx(-8.6, -7.2, -7, 7, 40, 47, bodyD);
  S.line([[-8.6, -7, 50], [8.6, -7, 50]], plate[3], 2);
  // 二つのレンズ
  const lens = (z, r, k) => {
    S.xf(Rx(-Math.PI / 2), [0, 10.6, z]);
    S.cyl(0, 0, 0, 2.6, r, r, ring);
    S.cyl(0, 0, 2.6, 4, r - 1.4, r - 1.4, black, (x, y) => (Math.floor((Math.atan2(y, x) + ph * k) * 16 / TAU + 64) % 2 && Math.hypot(x, y) > r - 2.6 ? plateD : black));
    const a = -2.3 + Math.sin(ph + k) * 0.6;
    S.cyl(0, 0, 4, 4.6, r - 3, r - 3, glassA, (x, y) => (Math.hypot(x - 1.4, y - 1.4) < r * 0.2 ? violet : Math.hypot(x, y) < r - 4.6 ? glassA : glassB));
    S.xf(null);
    S.glint([Math.cos(a) * (r - 4.4), 15.6, z - Math.sin(a) * (r - 4.4)], 0, WHITE);
    S.glint([Math.cos(a) * (r - 4.4) + 1, 15.6, z - Math.sin(a) * (r - 4.4)], 0, hex("#c4f0ff"));
  };
  lens(28, 6.6, 1);
  lens(13, 8.4, -1);
  // 巻き上げ把手
  S.xf(Ry(Math.PI / 2), [12.4, 0, 20]);
  S.cyl(0, 0, 0, 2.4, 5.6, 5.6, ring);
  S.cyl(0, 0, 2.4, 3.6, 2.4, 2.4, plateD);
  S.xf(null);
  const a = t * TAU / 24, hy = Math.cos(a) * 7, hz = 20 + Math.sin(a) * 7;
  S.rod([17, 0, 20], [17, hy, hz], 1.4, 1.2, plate);
  S.rod([17, hy, hz], [20.4, hy, hz], 1.8, 1.8, black);
  S.ell(16.6, 0, 20, 1.6, 1.6, 1.6, plateD);
  // 吊り革
  S.ell(-13.4, 2, 32, 1.8, 1.8, 1.8, ring);
  S.chain([[-14, 2, 32], [-18, 3, 24], [-19, 6, 12], [-15, 12, 2], [-7, 15, 1.4]], 1.4, 1.4, strap, null, 0.9);
  const sh = t % 24;
  if (sh < 6) S.glint([-3, 16, 16], sh < 3 ? 2 + sh : 7 - sh, hex("#c4f0ff"), WHITE);
  else if (sh >= 12 && sh < 17) S.glint([-2, 16, 30], sh === 14 ? 3 : 2, hex("#c4f0ff"), WHITE);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tlr_camera_iso;
}
]);
