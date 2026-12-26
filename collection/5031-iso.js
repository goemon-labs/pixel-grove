window.pixelBatch("5031-iso",[
function(){
const speed_camera_iso = (() => {
  // 速度取締カメラ　12fps・48コマ（アイソメトリック立体）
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

OX = 43; OY = 55; K = 0.83;
const road = ramp("#55525f"), curb = ramp("#d8d4d0", 0.4), pole = ramp("#8890a4"), body = ramp("#aab3c6"), bodyHi = ramp("#d8deea", 0.4), dark = ramp("#353a4c", 0.4), glassL = ramp("#1f4a86"), car = ramp("#4a5594"), carGl = ramp("#9ad0f0", 0.35), tire = ramp("#1c2140", 0.3), yellow = flat("#ffe98a"), redL = ramp("#e02a3c", 0.4);
function build(t, S) {
  const p = (t + 14) % 48, flash = p >= 22 && p <= 26;
  S.bx(-23, 23, 3, 20, 0, 3, road, (x, y, z, nx, ny, nz) => (nz > 0.5 && y > 11 && y < 12.6 && ((x + 46) % 12) < 7 ? curb : road));
  S.bx(-23, 23, -10, 3, 0, 4, curb, (x) => (((x + 46) % 8) < 0.8 ? pole : curb));
  S.cyl(0, -3, 4, 8, 6.4, 6, dark);
  S.cyl(0, -3, 8, 32, 3.6, 3.6, pole);
  S.cyl(0, -3, 22, 25, 4.6, 4.6, bodyHi);
  S.bx(-12, 12, -9, 3, 31, 48, body);
  S.bx(-13.4, 13.4, -10, 5, 48, 50.5, bodyHi);
  for (const [x, r] of [[-5.6, 5.6], [6.2, 4.8]]) {
    S.xf(Rx(-Math.PI / 2), [x, 3, 39]);
    S.cyl(0, 0, 0, 3, r, r, bodyHi);
    S.cyl(0, 0, 3, 3.6, r - 1.3, r - 1.3, dark);
    S.cyl(0, 0, 3.6, 4.4, r - 2.3, r - 2.3, glassL);
    S.xf(null);
    S.glint([x - 1.5, 7.6, 40.5], 0, WHITE);
  }
  S.bx(-6, 6, -6, 2, 50.5, 52, dark);
  S.bx(-5, 5, -5, 1, 52, 56, flash ? yellow : redL);
  if (flash) {
    const k = p - 22, R = [8, 11, 9, 6, 3][k];
    const q = S.proj(0, -2, 55);
    for (let d = 8; d <= R + 8; d++) {
      for (const s of [-1, 1]) {
        S.spark(q[0] + s * d, q[1], 0, hex(d % 2 ? "#ff3b3b" : "#ff9a78"));
        if (d < R + 5) S.spark(q[0] + s * d * 0.85, q[1] - (d - 7) * 0.6, 0, hex("#ff9a78"));
      }
    }
    if (k < 3) { S.spark(q[0], q[1], 5 - k, hex("#ffe98a"), WHITE); S.glint([6, 10, 40], 3, hex("#ff6a5a"), WHITE); }
  }
  // 通り過ぎる車影（道路の端で切り取る）
  const cx = 57 - p * 2.45;
  const part = (a, b, y0, y1, z0, z1, m, pat) => {
    const l = Math.max(-22, cx + a), r = Math.min(22, cx + b);
    if (r - l > 0.8) S.bx(l, r, y0, y1, z0, z1, m, pat);
  };
  part(-13, 13, 9, 18, 5, 11, car);
  part(-6, 8, 10, 17, 11, 17, car, (x, y, z) => (z < 16 && ((y > 16 && Math.abs(x - cx - 1) > 0.9 && x > cx - 4.5 && x < cx + 6.5) || (x > cx + 7 && y > 11 && y < 16)) ? carGl : car));
  part(-13, -11.4, 14.5, 17, 7.5, 10, yellow);
  for (const w of [-8, 8]) {
    if (Math.abs(cx + w) > 19) continue;
    S.xf(Rx(-Math.PI / 2), [cx + w, 16.6, 6]);
    S.cyl(0, 0, 0, 2.4, 3.6, 3.6, tire);
    S.cyl(0, 0, 2.4, 3, 1.4, 1.4, bodyHi);
    S.xf(null);
  }
  if (cx < 14 && cx > -24) for (let k = 0; k < 3; k++) S.line([[cx + 15 + k, 12 + k * 2.6, 12 - k * 3], [Math.min(22, cx + 23), 12 + k * 2.6, 12 - k * 3]], car[3], 3);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return speed_camera_iso;
},
function(){
const tetrapod_iso = (() => {
  // 消波ブロック　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 46; K = 0.78;
const conc = ramp("#a8a4ac", 0.55), concHi = ramp("#cfcbc8", 0.45), deep = ramp("#175a9e", 0.4), mid = ramp("#2486cc", 0.4), lite = ramp("#4cb6e8", 0.35), foam = ramp("#c8f0fc", 0.2), sand = ramp("#0f3468", 0.35);
function build(t, S) {
  const ph = t * TAU / 48;
  const tones = [ramp("#a8a4ac", 0.62), ramp("#c2beba", 0.58), ramp("#d8d4cc", 0.55)];
  const pod = (cx, cy, cz, turn, m) => {
    const c = [cx, cy, cz];
    const dirs = [[0, 0, 1]];
    for (let i = 0; i < 3; i++) { const a = turn + i * TAU / 3; dirs.push([Math.cos(a) * 0.94, Math.sin(a) * 0.94, -0.34]); }
    for (const d of dirs) S.rod(c, [cx + d[0] * 15, cy + d[1] * 15, cz + d[2] * 15], 5.4, 2.8, m);
    S.ell(cx, cy, cz, 5.5, 5.5, 5.5, m);
  };
  pod(5, -12, 16, 0.25, tones[0]);
  pod(-12, 4, 15, 1.35, tones[1]);
  pod(8, 7, 15, 0.8, tones[2]);
  // 打ち寄せる波
  const h = (x, y) => {
    if (Math.abs(x) > 22 || Math.abs(y) > 22) return -9;
    return 5.5 + 1.8 * Math.sin((x + y) * 0.2 - ph * 2) + 0.9 * Math.sin((x - y) * 0.33 + ph);
  };
  S.hmap(-22, 22, -22, 22, 0, 9, h, mid, (x, y, z) => {
    const top = h(x, y);
    if (z > top - 1.2) return z > 7.2 ? foam : z > 5.8 ? lite : (((x * 2 + y * 3 + t * 2) % 24) + 24) % 24 < 3 ? lite : mid;
    return z > top - 3 ? lite : z > 3 ? deep : sand;
  });
  // 脚の間で砕けるしぶき
  const splash = (x, y, off) => {
    const u = ((t + off) % 24) / 24;
    if (u > 0.75) return;
    const q = S.proj(x, y, 10);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k - 4) * 0.27, v = 11 + (k * 5) % 8;
      S.spark(q[0] + Math.cos(a) * v * u, q[1] + Math.sin(a) * v * u * 1.6 + 13 * u * u, k % 3 === 0 && u < 0.45 ? 1 : 0, u < 0.4 ? WHITE : hex("#a4e4fa"), hex("#a4e4fa"));
    }
    if (u < 0.35) S.ell(x, y, 9, 3 + u * 8, 3 + u * 8, 2 + u * 4, foam);
  };
  splash(-7, 17, 4);
  splash(18, 9, 16);
  splash(17, -10, 13);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tetrapod_iso;
},
function(){
const toll_gate_iso = (() => {
  // 料金所のゲート　12fps・48コマ（アイソメトリック立体）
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

OX = 38; OY = 52; K = 0.82;
const road = ramp("#5a5666"), lane = ramp("#ffd24a", 0.4), wall = ramp("#d2d8e4", 0.45), blue = ramp("#2c86b8"), glass = ramp("#2c6ea8", 0.4), glassHi = ramp("#b8e8f8", 0.3), roof = ramp("#e8343c"), roofHi = ramp("#ff7a68", 0.4), steel = ramp("#747c94"), white = ramp("#f6f8fc", 0.4), red = ramp("#e8343c", 0.45), yellow = ramp("#ffd24a"), green = flat("#48e070"), off = flat("#4a5068"), redOn = flat("#ff4a50");
function build(t, S) {
  const k = t < 10 ? 0 : t < 22 ? (t - 10) / 12 : t < 32 ? 1 : t < 44 ? 1 - (t - 32) / 12 : 0;
  const go = t >= 7 && t < 34, ang = 1.2 * k * k * (3 - 2 * k);
  S.bx(-22, 24, -18, 20, 0, 3, road, (x, y, z, nx, ny, nz) => (nz > 0.5 && x > 8 && x < 11 && y > -16 && ((y + 40) % 10) < 6 ? lane : road));
  S.bx(-22, -2, -18, 6, 3, 5, steel);
  // 料金所
  const face = (x, y, z, nx, ny) => {
    if (z < 15) return blue;
    const u = ny > 0.5 ? x + 19 : y + 15;
    if (z > 18 && z < 30 && u > 2 && u < 12) return ny > 0.5 && u > 6.5 && u < 7.6 ? wall : ((u + z) % 11) < 2.4 ? glassHi : glass;
    return wall;
  };
  S.bx(-19, -5, -15, 1, 5, 33, wall, face);
  S.bx(-20, -4, 1, 3.4, 16, 18, white);
  S.bx(-22, -1, -18, 5, 33, 36, roof);
  S.bx(-19, -4, -15, 2, 36, 39, roofHi);
  S.bx(-15, -8, -11, -2, 39, 41, roof);
  // 灯
  S.cyl(1, 1, 3, 20, 1.2, 1.2, steel);
  S.bx(-1.6, 3.6, -0.5, 3, 20, 33, steel);
  S.ell(1, 3.2, 29.5, 2.2, 1.6, 2.2, go ? off : redOn);
  S.ell(1, 3.2, 23.5, 2.2, 1.6, 2.2, go ? green : off);
  S.glint([4.5, 4, go ? 23.5 : 29.5], 2, go ? hex("#48e070") : hex("#ff7a68"), WHITE);
  // 遮断棒
  S.bx(-1, 6, 8, 15, 3, 17, yellow, (x, y, z) => ((((x + z) % 7) + 7) % 7 < 2 ? steel : yellow));
  S.xf(Ry(-ang), [3, 16.4, 14]);
  S.bx(-3, 22, -1.4, 1.4, -1.6, 1.8, red, (x) => (Math.floor((x + 3) / 4.2) % 2 ? white : red));
  S.xf(null);
  S.xf(Rx(-Math.PI / 2), [3, 15, 14]);
  S.cyl(0, 0, 0, 3.4, 3, 3, steel);
  S.xf(null);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toll_gate_iso;
},
function(){
const exit_light_iso = (() => {
  // 緑の避難誘導灯　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 54; K = 0.85;
const frame = ramp("#c2ccdc", 0.45), steel = ramp("#8a94ac"), lit0 = flat("#a6efbc"), lit1 = flat("#c4f8d4"), lit2 = flat("#e4ffe8"), deep = flat("#0c5a3a"), man = flat("#128a52"), manHi = flat("#22b468"), edge = flat("#128a52");
const FW = 46, FH = 30, face = new Array(FW * FH).fill(null);
function build(t, S) {
  const glow = Math.sin(t * TAU / 24);
  // 表示面の絵（横46×縦30）
  face.fill(null);
  const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < FW && y < FH) face[y * FW + x] = c; };
  const seg = (ax, ay, bx, by, r, c) => {
    for (let y = 0; y < FH; y++) {
      for (let x = 0; x < FW; x++) {
        const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        if (Math.hypot(ax + dx * k - x, ay + dy * k - y) <= r) put(x, y, c);
      }
    }
  };
  for (let y = 2; y < 30; y++) for (let x = 32; x < 44; x++) put(x, y, x < 34 || x > 41 || y < 4 ? deep : lit2);
  for (let y = 5; y < 30; y++) for (let x = 34; x < 34 + 3; x++) put(x, y + (x - 34), manHi);
  const x0 = 4 + Math.floor(t / 8) * 4.4, pose = Math.floor(t / 4) % 2;
  const limb = (ax, ay, bx, by, r) => seg(x0 + ax, ay - 21, x0 + bx, by - 21, r, man);
  seg(x0 + 6, 5, x0 + 6, 5, 3, man);
  limb(4, 33, 1, 40, 2.2);
  if (pose === 0) {
    limb(4, 32, 9, 35, 1.1); limb(9, 35, 12, 33, 1);
    limb(3, 32, -2, 33, 1.1); limb(-2, 33, -3, 37, 1);
    limb(2, 40, 7, 43, 1.5); limb(7, 43, 7, 49, 1.3);
    limb(1, 40, -1, 45, 1.5); limb(-1, 45, -5, 48, 1.3);
  } else {
    limb(4, 32, 7, 36, 1.1); limb(7, 36, 10, 37, 1);
    limb(3, 32, 0, 35, 1.1); limb(0, 35, 0, 38, 1);
    limb(2, 40, 4, 45, 1.5); limb(4, 45, 2, 49, 1.3);
    limb(1, 40, 1, 45, 1.5); limb(1, 45, -3, 45, 1.3);
  }
  // 灯具
  for (const x of [-15, 15]) S.cyl(x, 0, 30, 43, 1.4, 1.4, steel);
  S.bx(-20, 20, -3.5, 3.5, 43, 46, frame);
  S.bx(-26, 26, -5, 5, -6, 30, frame, (x, y, z, nx, ny) => {
    if (ny < 0.5) return frame;
    const u = Math.floor(x + 23), v = Math.floor(27 - z);
    if (u < 0 || v < 0 || u >= FW || v >= FH) return u < -1 || v < -1 || u > FW || v > FH ? frame : edge;
    const c = face[v * FW + u];
    if (c) return c;
    const d = Math.pow((u - 22) / 24, 2) + Math.pow((v - 15) / 16, 2) - glow * 0.28;
    return d < 0.3 ? lit2 : d < 0.85 ? lit1 : lit0;
  });
  if (glow > 0.3) {
    for (const [x, z] of [[-26, 33], [8, 35], [28, 12]]) S.glint([x, 6, z], glow > 0.8 ? 2 : 1, hex("#7ce8a8"), WHITE);
    for (let i = 0; i < 4; i++) S.glint([-18 + i * 12, 8, -12], 0, hex("#7ce8a8"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return exit_light_iso;
},
function(){
const hanfu_robe_iso = (() => {
  // 漢服の襦裙　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 62;
const c0 = ramp("#72c4b4", 0.5), c1 = ramp("#a6e2cc", 0.45), c2 = ramp("#d8f8e4", 0.35), teal = ramp("#479c98"), white = ramp("#f6fff6", 0.3), red = ramp("#e23844"), redD = ramp("#b01c36"), gold = ramp("#ffd052", 0.4), pink = hex("#ffb4c4"), pinkD = hex("#ff8c78");
function build(t, S) {
  const ph = t * TAU / 48, w = Math.sin(ph * 2), w2 = Math.sin(ph * 2 - 1.2);
  // 裙（ひだの入った裾）
  S.cyl(0, 0, 0, 31, 18 + w * 0.8, 7, c1, (x, y, z) => {
    const a = Math.atan2(y, x);
    if (z < 2 + 1.7 * Math.sin(a * 6 - ph * 3)) return null;
    if (z < 5 + 1.7 * Math.sin(a * 6 - ph * 3)) return gold;
    const s = Math.sin(a * 13 + Math.sin(z * 0.16 - ph * 2) * 1.3);
    return s > 0.55 ? c2 : s > -0.45 ? c1 : teal;
  });
  // 上衣と首元
  S.cyl(0, 0, 31, 47, 7.4, 8.6, c1);
  S.ell(0, 0, 46.5, 9.6, 6.6, 4.4, c1);
  S.cyl(0, 0, 49, 53, 3, 2.6, ramp("#f0c8a0", 0.4));
  // 長い袖
  for (const d of [-1, 1]) {
    const sw = (d < 0 ? w : w2) * 1.8;
    const P = pts => pts.map(p => [d * p[0], p[1]]);
    const cloth = (x, y, z) => { const s = Math.sin(x * d * 0.6 + z * 0.4 + sw); return s > 0.5 ? c2 : s > -0.4 ? c1 : c0; };
    S.fpr(-3.6, 3.6, P([[6, 50], [13, 48], [24, 36 + sw], [13, 33], [7, 40]]), c1, cloth);
    S.fpr(-3, 4.4, P([[13, 36], [24, 36 + sw], [27 + sw, 24], [25 + sw, 17], [18 + sw, 16], [13, 24]]), c1, cloth);
    S.fpr(-3.4, 4.8, P([[18.5 + sw, 15.6], [25.5 + sw, 17], [26.8 + sw, 21], [18.6 + sw, 20]]), red);
    S.line(P([[19 + sw, 20.6], [26.6 + sw, 21.6]]).map(p => [p[0], 5, p[1]]), gold[2], 2);
  }
  // 交差する襟
  S.chain([[5, 4.6, 50], [0, 7.6, 43], [-5.5, 6.4, 36]], 1.7, 1.7, red, null, 0.8);
  S.chain([[-5, 4.8, 50], [-1, 7.6, 44.5]], 1.7, 1.7, red, null, 0.8);
  S.ell(0, 6.6, 49, 2.6, 1.6, 2.6, white);
  // 胸高の紅帯
  S.cyl(0, 0, 30, 36, 8.6, 8.8, red, (x, y, z) => (z > 32.6 && z < 34 ? gold : z < 31 ? redD : red));
  S.ell(-3, 8.6, 33, 3, 1.8, 2.2, redD);
  S.ell(3, 8.6, 33, 3, 1.8, 2.2, redD);
  S.ell(0, 9.4, 33, 1.8, 1.6, 1.8, gold);
  for (const [x, s, l] of [[-1.5, w, 19], [2.5, w2, 15]]) {
    const end = [x * 2.4 + s * 2.4, 17, l - 3];
    S.chain([[x, 9.6, 31], [x * 1.8 + s, 14, 24], end], 1.2, 1.5, red, null, 0.9);
    S.ell(end[0], end[1], end[2] - 1.4, 1.6, 1.6, 1.6, gold);
  }
  // 舞う花びら
  for (const [x, o] of [[9, 5], [69, 28], [65, 44]]) {
    const u = ((t + o) % 48) / 48, qx = x + Math.sin(u * TAU * 2) * 3, qy = 8 + u * 60;
    S.spark(qx, qy, 0, pink); S.spark(qx + 1, qy, 0, pinkD); S.spark(qx, qy - 1, 0, WHITE);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hanfu_robe_iso;
},
function(){
const toga_drape_iso = (() => {
  // 古代のトーガ　12fps・48コマ（アイソメトリック立体）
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

OX = 41; OY = 60; K = 0.89;
const w0 = ramp("#ccc6da", 0.5), w1 = ramp("#ece8f2", 0.45), w2 = ramp("#ffffff", 0.35), tunic = ramp("#ead9b2", 0.45), purple = ramp("#76269a"), purpleHi = ramp("#a84cc8", 0.45), wood = ramp("#8c5228"), leaf = ramp("#4c9c3c"), leafHi = ramp("#90d45c", 0.4), gold = ramp("#ffd24a");
function build(t, S) {
  const ph = t * TAU / 48, w = k => Math.sin(ph * 2 - k);
  // 下衣と首の台
  S.cyl(0, 0, 41, 53, 11, 9, tunic);
  S.ell(0, 0, 50, 13, 9, 5, tunic);
  S.cyl(0, 0, 53, 58, 3.4, 3.2, wood);
  S.ell(0, 0, 59, 4.4, 4.4, 2, wood);
  for (const d of [-1, 1]) S.rod([d * 9, 0, 50], [d * 18, 2, 38], 4.6, 3.4, tunic, (x, y, z) => (z > 11 ? gold : tunic));
  // 体に巻く布
  S.cyl(0, 0, 0, 44, 17, 11, w1, (x, y, z) => {
    const a = Math.atan2(y, x), hem = 2 + 1.6 * Math.sin(a * 5 - ph * 3);
    if (z < hem) return null;
    if (z < hem + 4) return z < hem + 1.4 ? purple : purpleHi;
    if (z > 37 + x * 0.55) return tunic;
    const s = Math.sin((x - y) * 0.36 + z * 0.3 + Math.sin(z * 0.14 - ph * 2) * 1.1);
    return s > 0.6 ? w2 : s > -0.3 ? w1 : w0;
  });
  // 斜めに重なるひだ
  const fold = (pts, r) => {
    S.chain(pts, r, r, w1, null, 0.8);
    S.chain(pts.map(p => [p[0] + 0.3, p[1] + 0.5, p[2] - r]), 1, 1, purple, null, 0.8);
  };
  fold([[-11, 4, 51], [-10, 11, 40], [0, 13, 31 + w(2)], [10, 10, 32], [14, 2, 36]], 2.5);
  fold([[-10, 5, 52], [-5, 11, 44], [2, 11.6, 39 + w(1)], [10, 7, 41], [12, 0, 45]], 2.2);
  fold([[-9, 6, 53], [-2, 9.6, 49], [6, 8, 48], [11, 2, 50]], 2);
  // 肩から垂れる端
  const sw = w(0.5) * 1.8;
  S.fpr(10, 13.6, [[-16, 49], [-7, 52], [-8, 36], [-17, 36]], w1, (x, y, z) => (x < -14.4 ? purple : Math.sin(x * 1.1 - sw) > 0.2 ? w2 : w1));
  S.fpr(11.4, 14.6, [[-17, 36], [-8, 36], [-10 + sw, 12], [-21 + sw, 14]], w1, (x, y, z) => {
    if (z < 17) return z < 15 ? purple : purpleHi;
    if (x < -15.4 + sw * (36 - z) / 24 - (36 - z) * 0.17) return purple;
    return Math.sin(x * 1.1 - sw) > 0.2 ? w2 : w0;
  });
  // 月桂の小枝と留め具
  S.chain([[-17, 9, 49], [-12, 11, 53], [-4, 8, 57]], 0.7, 0.7, wood, null, 0.8);
  for (const [x, y, z, dx, dz, m] of [[-15, 11, 51, -6, -1, leaf], [-14, 12, 50, -3, -6, leafHi], [-12, 11, 53, -5, 5, leafHi], [-8, 11, 55, -1, 7, leaf], [-7, 11, 54, 6, 0, leafHi], [-5, 9, 56, 4, 6, leaf]]) {
    S.rod([x, y, z], [x + dx, y + 1, z + dz], 1.8, 0.3, m);
  }
  S.ell(-11.6, 12.6, 52, 2.8, 2.2, 2.8, gold);
  const k = Math.floor(t / 8) % 3, sp = [[-20, 12, 55], [-3, 10, 62], [6, 12, 52]][k];
  if (t % 8 < 5) S.glint(sp, t % 8 === 2 ? 3 : 2, hex("#ffd24a"), WHITE);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toga_drape_iso;
},
function(){
const cowboy_boots_iso = (() => {
  // ウエスタンブーツ　12fps・48コマ（アイソメトリック立体）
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

OX = 38; OY = 54; K = 0.84;
const front = ramp("#c4702c", 0.55), back = ramp("#9a4c20", 0.55), deep = ramp("#4a2014", 0.4), st = ramp("#ffdc98", 0.3), steel = ramp("#c4cce0", 0.55), heel = ramp("#3c1a14", 0.3);
function build(t, S) {
  const p = t % 24, lift = p < 10 ? Math.sin(p / 10 * Math.PI) : 0;
  // 爪先は手前右（+x）、拍車は奥左のかかと側
  const boot = (cx, y, M, lz, mat, spur) => {
    S.xf(M, [cx, y, lz]);
    const P = pts => pts.map(q => [-q[0], q[1]]);
    const toe = (x, yy, z) => (z < 4 ? deep : mat);
    S.bx(-13.6, -6, -3.8, 3.8, 0, 5, heel);
    S.bx(-6, 13, -4, 4, 1.4, 3, heel);
    S.fpr(-4, 4, P([[-12, 2.6], [2, 2.6], [2, 12], [-4, 9.6], [-11, 7]]), mat, toe);
    S.fpr(-2.6, 2.6, P([[-19, 2.6], [-11, 2.6], [-11, 7], [-18, 4.6]]), mat, toe);
    S.fpr(-4.4, 4.4, P([[1, 3], [14, 5], [13.4, 14], [1.6, 14]]), mat, toe);
    S.fpr(-4.6, 4.6, P([[1.6, 13], [13.4, 13], [14.6, 26], [8, 26], [1.4, 26]]), mat);
    S.fpr(-4.6, 4.6, P([[1.4, 26], [8, 26], [8, 34], [3, 38], [1, 34]]), mat);
    S.fpr(-4.6, 4.6, P([[8, 26], [14.6, 26], [16, 38], [8, 34]]), mat);
    const L = (pts, c, yy) => S.line(pts.map(q => [-q[0], yy || 4.7, q[1]]), c, 1.6);
    const c = st[2];
    L([[2, 34.6], [4.4, 36.4], [8, 33], [11.5, 36], [14.6, 36]], c);
    L([[8, 31], [5, 28], [4.4, 24], [6.6, 22.6], [8, 24.6]], c);
    L([[8, 31], [11.4, 28], [12, 24], [9.6, 22.6], [8, 24.6]], c);
    L([[3.6, 19], [6, 16.6], [8, 18.6], [10.4, 16.6], [12.6, 19]], c);
    L([[8, 22], [8, 19]], c);
    L([[2, 13], [5, 10], [8, 9], [11, 10], [13.4, 13]], deep[2]);
    L([[-11, 5], [-7, 7.6], [-3.6, 5.8], [-0.6, 8.4]], c, 4.2);
    L([[-18, 3.4], [-6, 3.4], [2, 4.4], [13, 5.6]], deep[3], 4.2);
    if (spur) {
      S.chain([[-10, 5, 7], [-16, 4.6, 7.4], [-19, 2, 8]], 1.1, 1.1, steel, null, 0.9);
      const a0 = t * TAU / 24, hub = [-20.6, 2, 8];
      for (let i = 0; i < 6; i++) {
        const a = a0 + i * TAU / 6;
        S.rod(hub, [hub[0] + Math.cos(a) * 5, hub[1] + 0.4, hub[2] + Math.sin(a) * 5], 1.1, 0.4, i % 2 ? steel : st);
      }
      S.ell(hub[0] + 0.4, hub[1] + 0.8, hub[2], 1.8, 1.8, 1.8, steel);
    }
    S.xf(null);
  };
  boot(8, -15, null, 0, back, false);
  // かかとを持ち上げて打つ
  const M = Ry(lift * 0.16);
  boot(-1, 9, M, Math.max(0, -app(M, [13, 0, 0])[2]), front, true);
  if (p >= 10 && p < 15) {
    const k = p - 10;
    S.glint([-11 + k, 14, 0], 2, hex("#ffd858"), WHITE);
    S.glint([-19 - k, 8 - k, 1 + k], 0, hex("#ffd858"));
    S.glint([-6 + k, 15 + k, 0], 0, hex("#ffe4a8"));
  }
  if (t % 16 < 4) S.glint([-3, 13, 34], 1 + (t % 2), hex("#ffd858"), WHITE);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cowboy_boots_iso;
},
function(){
const tricorne_hat_iso = (() => {
  // 三角帽子　12fps・48コマ（アイソメトリック立体）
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

OX = 41; OY = 53; K = 0.94;
const felt = ramp("#3c3750", 0.5), feltD = ramp("#2a2638", 0.5), crown = ramp("#4a4462", 0.55), gold = ramp("#ffd24c"), goldHi = ramp("#fff2a4", 0.3), white = ramp("#eceef8", 0.35), quillC = ramp("#8d92b4", 0.4), red = ramp("#c8283c"), band = ramp("#801430", 0.3);
const cells = new Float32Array(113 * 113);
let baked = false;
const hg = (x, y) => cells[Math.round((y + 28) * 2) * 113 + Math.round((x + 28) * 2)];
function build(t, S) {
  const ph = t * TAU / 48, sway = Math.sin(ph * 2 - 0.8);
  const M = Rax(1, -1, 0, 0.09 * Math.sin(ph));
  const O = [0, 0, 3];
  // 三角に折り上げたつば（角は手前・左奥・右奥）
  const R = a => { const d = ((a - Math.PI / 4) % (TAU / 3) + TAU / 3) % (TAU / 3) - TAU / 6; return 13.6 / Math.cos(d * 0.93); };
  const lift = a => { const d = ((a - Math.PI / 4) % (TAU / 3) + TAU / 3) % (TAU / 3) / (TAU / 3); return 4 + 12 * Math.sin(d * Math.PI); };
  const h = (x, y) => {
    const r = Math.hypot(x, y), a = Math.atan2(y, x), u = r / R(a);
    return u > 1 ? -9 : u < 0.72 ? 3 : 3 + (lift(a) - 3) * Math.min(1, (u - 0.72) / 0.2);
  };
  if (!baked) {
    for (let j = 0; j < 113; j++) for (let i = 0; i < 113; i++) cells[j * 113 + i] = h(i / 2 - 28, j / 2 - 28);
    baked = true;
  }
  S.xf(M, O);
  S.hmap(-25, 25, -25, 25, 0, 16.5, hg, felt, (x, y, z) => {
    const r = Math.hypot(x, y), a = Math.atan2(y, x), u = r / R(a), top = h(x, y);
    if (u > 0.89 && z > top - 1.6) return (Math.round(a * 14) % 4 === 0) ? goldHi : gold;
    return z > top - 3 ? feltD : felt;
  });
  S.ell(0, 0, 6, 12.6, 12.6, 16, crown, (x, y, z) => (z < 5 ? null : z < 9.5 ? band : crown));
  // 帽章
  S.xf(M, O);
  const bx = -2, by = 17;
  S.ell(bx, by, 9, 4.6, 2.4, 4.6, red);
  S.ell(bx + 0.6, by + 2, 9.4, 2.4, 1.6, 2.4, gold);
  // 羽根
  const quill = [[-3, 16, 10], [-13, 8, 17], [-15, -1, 25 + sway], [-9, -8, 31 + sway * 2], [2, -12, 33 + sway * 3]];
  S.chain(quill, 1, 0.8, quillC, null, 0.8);
  const pos = u => {
    const k = Math.min(quill.length - 2, Math.floor(u * (quill.length - 1))), v = u * (quill.length - 1) - k;
    return [0, 1, 2].map(j => quill[k][j] + (quill[k + 1][j] - quill[k][j]) * v);
  };
  for (let i = 3; i <= 18; i++) {
    const u = i / 18, q = pos(u), size = 1.3 + 1.9 * Math.sin(Math.min(1, u * 0.92) * Math.PI);
    const tip = i % 5 === 0 ? red : white;
    S.rod(q, [q[0] - size * 1.1, q[1] - size * 0.4, q[2] + size * 1.2], 1.9, 0.4, tip);
    S.rod(q, [q[0] + size * 0.7, q[1] + size * 0.3, q[2] - size * 0.9], 1.8, 0.5, white);
  }
  const g = [[17.6, 17.6, 4], [-24, 6.5, 4], [6.5, -24, 4]][Math.floor(t / 16) % 3];
  if (t % 16 < 5) S.glint(g, t % 16 === 2 ? 3 : 2, hex("#ffd24c"), WHITE);
  S.xf(null);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tricorne_hat_iso;
},
function(){
const gaiwan_tea_iso = (() => {
  // 蓋碗の工夫茶　12fps・48コマ（アイソメトリック立体）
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

OX = 40; OY = 54; K = 0.86;
const china = ramp("#e4ebf8", 0.42), chinaS = ramp("#c0cce4", 0.45), blue = ramp("#2448ac", 0.45), blueHi = ramp("#5a86dc"), tea = ramp("#e09418", 0.35), teaHi = flat("#fff094"), gold = hex("#ffc83c"), steamC = hex("#dce4f4"), steamD = hex("#aab8d8"), mat = ramp("#8c5228");
function build(t, S) {
  const tilt = 0.5 + 0.04 * Math.sin(t * TAU / 24);
  S.bx(-21, 23, -13, 19, 0, 2, mat, (x, y, z, nx, ny, nz) => (nz > 0.5 && (((x + 40) % 5) < 1) ? ramp("#6e3c20") : mat));
  // 小杯
  const cx = 11, cy = -4;
  S.cyl(cx, cy, 2, 4, 5, 5, chinaS);
  S.cyl(cx, cy, 4, 13, 5.6, 9.4, china, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x - cx, y - cy);
    if (nz > 0.5) return r > 7.6 ? china : tea;
    const a = Math.atan2(y - cy, x - cx);
    return z > 9 + 1.6 * Math.sin(a * 5) && z < 10.8 + 1.6 * Math.sin(a * 5) ? blue : china;
  });
  const rip = t % 8;
  S.glint([cx - 2 - rip * 0.4, cy + 1, 13], 0, hex("#fff094"));
  S.glint([cx + 2 + rip * 0.4, cy - 1, 13], 0, hex("#fff094"));
  // 傾けた蓋碗
  const M = Rax(1, 1, 0, tilt), O = [-8, 10, 25];
  const at = v => { const q = app(M, v); return [q[0] + O[0], q[1] + O[1], q[2] + O[2]]; };
  S.xf(M, O);
  S.cyl(0, 0, -9, -6.6, 12, 15, chinaS, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 11 && Math.hypot(x, y) < 13 ? blue : chinaS));
  S.cyl(0, 0, -6.6, 5, 7, 13.4, china, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, y), a = Math.atan2(y, x);
    if (nz > 0.5) return r > 11.6 ? china : tea;
    if (z > 2.4 && z < 3.8) return blue;
    if (z < -4.6) return blue;
    return Math.abs(z + 1.4 - 1.8 * Math.sin(a * 7)) < 1.2 ? blue : Math.hypot(((a * 8 / TAU) % 1) - 0.5, (z - 0.2) / 6) < 0.16 ? blueHi : china;
  });
  // ずらした蓋
  S.cyl(-4, 4, 5.4, 7, 12, 11, china, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x + 4, y - 4) > 8.6 && Math.hypot(x + 4, y - 4) < 10.2 ? blue : china));
  S.ell(-4, 4, 7, 9, 9, 3.6, china, (x, y, z) => (z < 7 ? null : china));
  S.cyl(-4, 4, 9.6, 12.4, 3, 3.6, blueHi);
  S.xf(null);
  // 細い茶の筋
  const lip = at([9, -9, 5]), end = [cx - 1, cy + 1, 13];
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    pts.push([lip[0] + (end[0] - lip[0]) * u, lip[1] + (end[1] - lip[1]) * u, lip[2] + (end[2] - lip[2]) * (u * u * 0.8 + u * 0.2)]);
  }
  S.chain(pts, 1.1, 1.1, flat("#ffc83c"), null, 0.8);
  for (let i = 0; i < 12; i++) if ((i - t + 48) % 4 === 0) S.glint([pts[i][0] + 0.6, pts[i][1] + 0.6, pts[i][2] + 0.6], 0, hex("#fff094"));
  // 湯気
  const steam = (p, off, h) => {
    const q = S.proj(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      const u = (k + t / 2) % h, y = q[1] - u, x = q[0] + Math.sin(u * 0.45 + off) * 2.4;
      if (k % 7 < 4) { S.spark(x, y, 0, steamC); S.spark(x + 1, y, 0, u > h * 0.6 ? steamD : steamC); }
    }
  };
  steam([cx + 2, cy - 4, 18], 0, 18);
  steam([-10, 0, 46], 4, 10);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gaiwan_tea_iso;
},
function(){
const kvass_iso = (() => {
  // ライ麦の微発泡クワス　12fps・48コマ（アイソメトリック立体）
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

OX = 38; OY = 52; K = 0.83;
const clay = ramp("#c06c34", 0.6), clayHi = ramp("#e89c50", 0.45), clayD = ramp("#7a3820", 0.45), amber = ramp("#b85408", 0.45), amberHi = ramp("#d8740c", 0.4), crust = ramp("#54301a", 0.4), crumb = ramp("#a86e3c", 0.45), board = ramp("#c89458", 0.45);
const F = hex("#fff0b8"), Q = hex("#ffb038"), P = hex("#d8740c");
function build(t, S) {
  S.bx(-19, 23, -15, 21, 0, 2.2, board, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((y + 40) % 9) < 1 ? crumb : board));
  const cx = -4, cy = -1;
  const deco = (x, y, z) => {
    const a = Math.atan2(y - cy, x - cx);
    if (z > 17 && z < 19) return clayHi;
    if (z > 11 && z < 12.6) return clayD;
    if (z > 12.6 && z < 17 && (((a * 14 / TAU) % 1) + 1) % 1 < 0.3) return clayD;
    return clay;
  };
  // 取っ手
  const hd = [];
  for (let i = 0; i <= 14; i++) {
    const a = -1.8 + i * 3.6 / 14, r = 13 + Math.cos(a) * 9;
    hd.push([cx - r * 0.55, cy + r * 0.84, 15 + Math.sin(a) * 9]);
  }
  S.chain(hd, 2.5, 2.5, clay, null, 0.9);
  S.cyl(cx, cy, 2.2, 7, 11, 15, clay, deco);
  S.cyl(cx, cy, 7, 20, 15, 16.4, clay, deco);
  S.cyl(cx, cy, 20, 30, 16.4, 13.6, clay, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return z > 27.4 ? clayHi : deco(x, y, z);
    const r = Math.hypot(x - cx, y - cy);
    if (r > 11.4) return clayHi;
    const d = Math.hypot(x - cx + 2, y - cy - 2);
    return d < 3 ? flat("#ffb038") : d < 7 ? amberHi : amber;
  });
  // 表面の泡
  for (let k = 0; k < 9; k++) {
    const a = k * 2.4, r = 3 + (k * 5) % 7, u = (t + k * 7) % 24;
    if (u < 16) S.glint([cx + Math.cos(a) * r, cy + Math.sin(a) * r, 30.5], u < 6 ? 0 : 1, F, Q);
  }
  // のぼって縁で弾ける泡
  for (let k = 0; k < 7; k++) {
    const u = ((t + k * 11) % 24) / 24;
    const q = S.proj(cx, cy, 31);
    const x = q[0] - 14 + (k * 13) % 29 + Math.sin(u * 7 + k) * 1.6, y = q[1] - 3 - u * 19;
    if (u < 0.72) {
      S.spark(x, y, 0, Q);
      if (k % 2) { S.spark(x + 1, y, 0, P); S.spark(x, y - 1, 0, F); S.spark(x + 1, y - 1, 0, Q); }
    } else {
      for (const d of [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, 1]]) S.spark(x + d[0], y + d[1], 0, u < 0.86 ? F : Q);
    }
  }
  // 黒パンの一片
  const shape = [[-7, 0], [7, 0], [7.6, 9], [9, 13], [5, 16], [-5, 16], [-9, 13], [-7.6, 9]];
  S.xf(Rz(-0.5), [14, 12, 2.2]);
  S.fpr(-3.6, 3.6, shape, crust);
  S.fpr(3.6, 4.2, [[-5.8, 1.4], [5.8, 1.4], [6.2, 9.4], [7, 12.6], [4, 14.6], [-4, 14.6], [-7, 12.6], [-6.2, 9.4]], crumb, (x, y, z) => {
    const h = (Math.round(x) * 7 + Math.round(z) * 3 + 110) % 11;
    return h === 0 ? crust : h === 5 ? board : crumb;
  });
  S.xf(null);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kvass_iso;
}
]);
