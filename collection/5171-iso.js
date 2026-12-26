window.pixelBatch("5171-iso",[
function(){
const dhow_boat_iso = (() => {
  // 三角帆のダウ船　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 40, OY = 55.5, K = 0.805;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const cache = {};
  function color(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), mix(b, D, 0.06), mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = color(h); return [c, c, c, c, c]; }
  const OUT = color("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], overs = [], curM = null, curT = null;
  function add(k, o, M, t) {
    if (curM) {
      if (M) { const q = ap(curM, t); t = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.k = k; o.M = M || null; o.t = t || null; o.id = prims.length + 1;
    if (M) { const q = ap(M, o.c); o.bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat, M, t) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat }, M, t);
  }
  function axisFrame(p0, p1) {
    const w = norm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
    const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : norm(cross([0, 0, 1], w));
    const v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }
  const S = {
    xf(M, pivot, move) { // world = M * (p - pivot) + pivot + move
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に押し出した多角柱（xy）
      solid(polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz）
      solid(polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz）
      solid(polyPlanes(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    plate(o, u, v, pts, th, mat, pat) { // 任意の向きの板。模様は板の上の(a,b)座標
      const U = norm(u), d = v[0] * U[0] + v[1] * U[1] + v[2] * U[2];
      const V = norm([v[0] - d * U[0], v[1] - d * U[1], v[2] - d * U[2]]), W = cross(U, V);
      solid(polyPlanes(pts, 0).concat([0, 0, 1, th / 2, 0, 0, -1, th / 2]), pts.map(p => [p[0], p[1], -th / 2]).concat(pts.map(p => [p[0], p[1], th / 2])), mat, pat,
        [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]], o);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(p0, p1, r0, mat, pat, r1) { // 任意の向きの丸棒・円盤
      const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) || 0.01, e = r1 === undefined ? r0 : r1;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (e - r0) / L], r: Math.hypot(Math.max(r0, e), L / 2), mat, pat }, axisFrame(p0, p1), p0);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    path(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) S.rod(pts[i], pts[i + 1], r, mat, pat);
      for (const p of pts) S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
    },
    crystal(base, tip, w, mat, pat) { // 六角柱＋六角すいの結晶
      const L = Math.hypot(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]), H = w * 1.25, pl = [0, 0, -1, 0];
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3, c = Math.cos(a), s = Math.sin(a), n = norm([c * H, s * H, w * 0.87]);
        pl.push(c, s, 0, w * 0.87, n[0], n[1], n[2], n[2] * L);
      }
      add(0, { pl, c: [0, 0, L / 2], r: Math.hypot(w, L / 2), mat, pat }, axisFrame(base, tip), base);
    },
    wire(p0, p1, h, bias) { wires.push([world(p0), world(p1), color(h), bias || 0]); },
    proj(p) { const q = world(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))]; },
    dot(p, h, dx, dy) { const q = S.proj(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), color(h)]); },
    line(p0, p1, h) {
      const a = S.proj(p0), b = S.proj(p1), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), c = color(h);
      for (let i = 0; i <= n; i++) overs.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
    },
    spark(p, r, h) {
      const q = S.proj(p), c = color(h), w = color("#ffffff");
      for (let k = 1; k <= r; k++) overs.push([q[0] - k, q[1], c], [q[0] + k, q[1], c], [q[0], q[1] - k, c], [q[0], q[1] + k, c]);
      overs.push([q[0], q[1], w]);
    },
    icon(p, rows, h) { // ふち取り付きの小さな記号
      const q = S.proj(p), c = color(h), on = (i, j) => rows[j] !== undefined && rows[j][i] === "#";
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (on(i, j)) overs.push([q[0] + i, q[1] + j, c]);
        else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) overs.push([q[0] + i, q[1] + j, OUT]);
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
      let lo = -1e9, hi = 1e9, side = false;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        if (sa > lo) lo = sa;
        if (sb < hi) { hi = sb; side = true; }
      } else if (C > 0) return false;
      if (hi < lo) return false;
      s = hi;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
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

  function render(f) {
    prims = []; wires = []; overs = []; curM = null; curT = null;
    build(f, S);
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
    for (const w of wires) {
      const a = w[0], b = w[1];
      const n = Math.ceil(K * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6) + 1;
      for (let j = 0; j <= n; j++) {
        const u = j / n, X = a[0] + (b[0] - a[0]) * u, Y = a[1] + (b[1] - a[1]) * u, Z = a[2] + (b[2] - a[2]) * u;
        const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + w[3];
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = w[2]; lin[i] = w[2];
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { buf[i] = 0; continue; }
        const d = dep[i] + EDGE;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          buf[i] = lin[i];
        } else buf[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        buf[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) buf[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, EDGE = 5;
  const wd = ramp("#9a5424"), wdHi = ramp("#d08c44"), wdD = ramp("#6a3418"), deck = ramp("#c8965c"), lamp = ramp("#ffd878", 0.35);
  const sail = ramp("#f2dfb4", 0.34), sailHi = ramp("#fff4d4", 0.26), seam = ramp("#c8a874", 0.4), flagC = ramp("#e0383c");
  const sea = ramp("#2c88d8", 0.4), seaHi = ramp("#64c0f0", 0.3), seaD = ramp("#1c5cac", 0.4), foam = ramp("#d4f4ff", 0.2);

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.sin(ph * 2) * 1.4;
    const puff = Math.sin(ph * 2 + 1);
    // 青い波
    S.vpr(0, 4, [[-33, -8], [-23, -16], [23, -16], [34, -7], [34, 8], [23, 16], [-23, 16], [-33, 8]], sea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 3 ? seaHi : seaD;
      const w = Math.sin(x * 0.4 + ph * 4 + Math.sin(y * 0.3) * 1.4) + Math.sin(y * 0.6);
      return w > 1.5 ? foam : w > 0.8 ? seaHi : w < -1 ? seaD : sea;
    });
    const b = bob + 2.6;
    // 丸みのある船体（下ほど細い）
    S.vpr(b, b + 3, [[-17, -5], [13, -5], [20, 0], [13, 5], [-17, 5]], wdD);
    S.vpr(b + 3, b + 6, [[-23, -8], [15, -8], [27, 0], [15, 8], [-23, 8]], wd, (x, y, z) => (z > b + 5 ? wdD : wd));
    S.vpr(b + 6, b + 10.4, [[-26, -9.6], [17, -9.6], [32, 0], [17, 9.6], [-26, 9.6]], wd, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(y) > 7.6 || x > 23 || x < -24 ? wdHi : ((y + 40) % 4 < 1 ? wd : deck);
      const h = z - b;
      if (h > 9) return wdHi;
      if (h > 7.4 && h < 8.6 && ((x + 40) % 8) < 1.8 && x < 16) return lamp;
      return h < 7 ? wdD : wd;
    });
    S.rod([27, 0, b + 10], [36, 0, b + 16], 1.6, wdHi);
    S.box(-21, 0, b + 13, 6, 8.6, 3, wd, (x, y, z, nx, ny, nz) => (nz > 0.5 ? wdHi : z > b + 12 && z < b + 14.6 && ((x + y + 60) % 5) < 2 ? lamp : wd));
    // 帆柱
    S.rod([1, -1, b + 8], [1, -1, b + 52], 1.7, wdD);
    // 三角帆（風をはらんで手前へふくらむ）
    const A = [-24, b + 17], T = [21, b + 56], C = [15, b + 15];
    const bulge = x => Math.sin(Math.max(0, Math.min(1, (x - A[0]) / (T[0] - A[0]))) * Math.PI) * (7 + puff * 1.8);
    const zTop = x => A[1] + (T[1] - A[1]) * (x - A[0]) / (T[0] - A[0]);
    const zBot = x => x <= C[0] ? A[1] + (C[1] - A[1]) * (x - A[0]) / (C[0] - A[0]) - Math.sin((x - A[0]) / (C[0] - A[0]) * Math.PI) * 2 : C[1] + (T[1] - C[1]) * (x - C[0]) / (T[0] - C[0]);
    const xs = [-24, -17, -10, -3, 4, 10, 15, 18, 21];
    for (let i = 0; i < xs.length - 1; i++) {
      const xa = xs[i], xb = xs[i + 1], ya = bulge(xa) + 0.6, yb = bulge(xb) + 0.6;
      const L = Math.hypot(xb - xa, yb - ya);
      S.plate([xa, ya, 0], [xb - xa, yb - ya, 0], [0, 0, 1], [[-0.3, zBot(xa)], [L + 0.3, zBot(xb)], [L + 0.3, zTop(xb) + 0.02], [-0.3, zTop(xa)]], 0.8, sail, (a, z) => {
        const x = xa + (xb - xa) * a / L;
        const t = (zTop(x) - z) / Math.max(1, zTop(x) - zBot(x));
        if (Math.abs(t - 0.34) < 0.03 || Math.abs(t - 0.66) < 0.03) return seam;
        return t < 0.2 ? sailHi : sail;
      });
    }
    // 帆桁
    const yard = [];
    for (let i = 0; i <= 8; i++) { const x = -26 + i * 6; yard.push([x, bulge(x) + 1.4, zTop(x) + 0.6]); }
    S.path(yard, 1.2, wdD);
    // 旗
    const fl = Math.sin(ph * 4) * 1.6;
    S.plate([1, -1, b + 49], [-1, fl * 0.12, 0], [0, 0, 1], [[0, 0], [12, 1 + fl], [8, 3 + fl * 0.6], [0, 6]], 1, flagC);
    // 航跡としぶき
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 3) % 12) / 12;
      S.dot([31 + t * 3 - i, 6 + i * 1.6, 5 + Math.sin(t * Math.PI) * 5], "#d4f4ff");
      S.dot([-28 - t * 4 + i, 9 - i * 2, 5 + Math.sin(t * Math.PI) * 3], "#d4f4ff");
      S.dot([-28 - t * 4 + i, 9 - i * 2, 5 + Math.sin(t * Math.PI) * 3], "#ffffff", 1, 0);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dhow_boat_iso;
},
function(){
const ornithopter_iso = (() => {
  // 羽ばたき飛行機械　12fps・24コマ（アイソメトリック立体）
  const size = 80;
  const OX = 39, OY = 64, K = 0.767;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const cache = {};
  function color(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), mix(b, D, 0.06), mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = color(h); return [c, c, c, c, c]; }
  const OUT = color("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], overs = [], curM = null, curT = null;
  function add(k, o, M, t) {
    if (curM) {
      if (M) { const q = ap(curM, t); t = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.k = k; o.M = M || null; o.t = t || null; o.id = prims.length + 1;
    if (M) { const q = ap(M, o.c); o.bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat, M, t) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat }, M, t);
  }
  function axisFrame(p0, p1) {
    const w = norm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
    const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : norm(cross([0, 0, 1], w));
    const v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }
  const S = {
    xf(M, pivot, move) { // world = M * (p - pivot) + pivot + move
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に押し出した多角柱（xy）
      solid(polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz）
      solid(polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz）
      solid(polyPlanes(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    plate(o, u, v, pts, th, mat, pat) { // 任意の向きの板。模様は板の上の(a,b)座標
      const U = norm(u), d = v[0] * U[0] + v[1] * U[1] + v[2] * U[2];
      const V = norm([v[0] - d * U[0], v[1] - d * U[1], v[2] - d * U[2]]), W = cross(U, V);
      solid(polyPlanes(pts, 0).concat([0, 0, 1, th / 2, 0, 0, -1, th / 2]), pts.map(p => [p[0], p[1], -th / 2]).concat(pts.map(p => [p[0], p[1], th / 2])), mat, pat,
        [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]], o);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(p0, p1, r0, mat, pat, r1) { // 任意の向きの丸棒・円盤
      const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) || 0.01, e = r1 === undefined ? r0 : r1;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (e - r0) / L], r: Math.hypot(Math.max(r0, e), L / 2), mat, pat }, axisFrame(p0, p1), p0);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    path(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) S.rod(pts[i], pts[i + 1], r, mat, pat);
      for (const p of pts) S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
    },
    crystal(base, tip, w, mat, pat) { // 六角柱＋六角すいの結晶
      const L = Math.hypot(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]), H = w * 1.25, pl = [0, 0, -1, 0];
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3, c = Math.cos(a), s = Math.sin(a), n = norm([c * H, s * H, w * 0.87]);
        pl.push(c, s, 0, w * 0.87, n[0], n[1], n[2], n[2] * L);
      }
      add(0, { pl, c: [0, 0, L / 2], r: Math.hypot(w, L / 2), mat, pat }, axisFrame(base, tip), base);
    },
    wire(p0, p1, h, bias) { wires.push([world(p0), world(p1), color(h), bias || 0]); },
    proj(p) { const q = world(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))]; },
    dot(p, h, dx, dy) { const q = S.proj(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), color(h)]); },
    line(p0, p1, h) {
      const a = S.proj(p0), b = S.proj(p1), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), c = color(h);
      for (let i = 0; i <= n; i++) overs.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
    },
    spark(p, r, h) {
      const q = S.proj(p), c = color(h), w = color("#ffffff");
      for (let k = 1; k <= r; k++) overs.push([q[0] - k, q[1], c], [q[0] + k, q[1], c], [q[0], q[1] - k, c], [q[0], q[1] + k, c]);
      overs.push([q[0], q[1], w]);
    },
    icon(p, rows, h) { // ふち取り付きの小さな記号
      const q = S.proj(p), c = color(h), on = (i, j) => rows[j] !== undefined && rows[j][i] === "#";
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (on(i, j)) overs.push([q[0] + i, q[1] + j, c]);
        else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) overs.push([q[0] + i, q[1] + j, OUT]);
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
      let lo = -1e9, hi = 1e9, side = false;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        if (sa > lo) lo = sa;
        if (sb < hi) { hi = sb; side = true; }
      } else if (C > 0) return false;
      if (hi < lo) return false;
      s = hi;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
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

  function render(f) {
    prims = []; wires = []; overs = []; curM = null; curT = null;
    build(f, S);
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
    for (const w of wires) {
      const a = w[0], b = w[1];
      const n = Math.ceil(K * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6) + 1;
      for (let j = 0; j <= n; j++) {
        const u = j / n, X = a[0] + (b[0] - a[0]) * u, Y = a[1] + (b[1] - a[1]) * u, Z = a[2] + (b[2] - a[2]) * u;
        const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + w[3];
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = w[2]; lin[i] = w[2];
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { buf[i] = 0; continue; }
        const d = dep[i] + EDGE;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          buf[i] = lin[i];
        } else buf[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        buf[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) buf[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 24, EDGE = 5;
  const wd = ramp("#ac6c32"), wdHi = ramp("#dc9c54"), wdD = ramp("#7a4420"), cl = ramp("#f2dcb0", 0.36), clD = ramp("#d8b888", 0.4), br = ramp("#e8b830"), brD = ramp("#b88418");
  const red = ramp("#d03038"), metal = ramp("#aab4d0"), hole = ramp("#4a2410");

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const flap = Math.sin(ph);
    const lift = -Math.cos(ph) * 2.4;
    const z = 20 + lift;
    // 翼（内側と外側の二枚で、しなる）
    const th1 = 0.16 + flap * 0.36, th2 = 0.02 + flap * 0.62;
    for (const d of [-1, 1]) {
      const sh = [d * 6, -1, z + 9];
      const u1 = [d * Math.cos(th1), 0, Math.sin(th1)], u2 = [d * Math.cos(th2), 0, Math.sin(th2)];
      const el = [sh[0] + u1[0] * 17, sh[1], sh[2] + u1[2] * 17];
      const tip = [el[0] + u2[0] * 17, el[1] - 2, el[2] + u2[2] * 17];
      const cloth = (base) => (a, b) => {
        if (b < -7 && Math.abs(Math.sin((a + base) * Math.PI / 8.5)) * 3.6 > b + 11.4) return null;
        if (((a + base + 80) % 8.5) < 1.1) return wd;
        return a + base > 17 ? clD : cl;
      };
      S.plate(sh, u1, [0, 1, 0], [[0, -12], [17.4, -12], [17.4, 5], [0, 5]], 0.9, cl, cloth(0));
      S.plate(el, u2, [0, 1, 0], [[0, -12], [9, -10.6], [18, -2], [18, 2], [0, 5]], 0.9, cl, cloth(17));
      const front = p => [p[0], p[1] + 5, p[2] + 0.6];
      S.rod(front(sh), front(el), 1.6, wdD);
      S.rod(front(el), [tip[0], tip[1] + 3, tip[2] + 0.6], 1.2, wdD);
      S.ell(...front(el), 2.2, 2.2, 2.2, br);
    }
    // 尾翼
    S.plate([0, -9, z + 2], [0, -1, 0.22], [1, 0, 0], [[0, -3], [15, -11], [17, 0], [15, 11], [0, 3]], 0.9, cl, (a, b) => (Math.abs(b) < 0.8 || Math.abs(Math.abs(b) - a * 0.45) < 0.7 ? wd : b > 0 ? clD : cl));
    // 木の胴枠
    S.box(0, -1, z, 6.6, 10, 1.4, wd);
    for (const x of [-5.6, 5.6]) for (const y of [-9.4, 7.4]) S.rod([x, y, z], [x, y, z + 9], 1.1, wdD);
    for (const x of [-5.6, 5.6]) S.rod([x, -10, z + 9], [x, 8, z + 9], 1.3, wdHi);
    S.rod([-6, 7.4, z + 9], [6, 7.4, z + 9], 1.2, wdHi);
    S.rod([0, -1, z + 9], [0, -1, z + 20], 1.2, wd);
    S.ell(0, -1, z + 21.5, 3, 3, 3, red);
    // 歯車
    const gear = (c, r, rot, teeth) => {
      S.rod([c[0] - 1, c[1], c[2]], [c[0] + 1, c[1], c[2]], r + 1.4, br, (x, y, zz, nx, ny, nz) => {
        const d = Math.hypot(x, y), a = Math.atan2(y, x) + rot;
        if (d > r + (Math.cos(a * teeth) > 0 ? 1.4 : -0.2)) return null;
        if (d < 1.3) return hole;
        if (d > r * 0.4 && d < r * 0.68 && Math.cos(a * 3) > 0.1) return hole;
        return br;
      });
    };
    gear([7.6, 1, z + 4.6], 5.4, ph / 8 * 2, 8);
    gear([7.6, -7, z + 3], 3.2, -ph / 6 * 2, 6);
    // 足踏み
    const pd = Math.sin(ph * 2) * 2.4;
    for (const d of [-1, 1]) {
      const foot = [d * 5, 5 + d * pd * 0.4, z - 12 + d * pd];
      S.rod([d * 4, 1, z - 1], foot, 1.1, metal);
      S.box(foot[0], foot[1] + 1.6, foot[2], 2.6, 4, 1.1, wdHi);
    }
    S.rod([-5, 3, z - 5], [5, 3, z - 5], 0.8, metal);
    // 風の筋
    if (flap < 0.2 && Math.cos(ph) < 0.6) {
      for (const d of [-1, 1]) {
        S.line([d * 20, 2, z - 6], [d * 20, 2, z - 13], "#6cacec");
        S.line([d * 27, 0, z - 2], [d * 27, 0, z - 8], "#6cacec");
      }
    }
    if (f % 12 < 6) S.spark([8, 3, z + 12], 1, "#ffc820");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ornithopter_iso;
},
function(){
const wind_direction_hud_iso = (() => {
  // 風向きと風力の表示　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 33, OY = 47.5, K = 0.629;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const cache = {};
  function color(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), mix(b, D, 0.06), mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = color(h); return [c, c, c, c, c]; }
  const OUT = color("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], overs = [], curM = null, curT = null;
  function add(k, o, M, t) {
    if (curM) {
      if (M) { const q = ap(curM, t); t = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.k = k; o.M = M || null; o.t = t || null; o.id = prims.length + 1;
    if (M) { const q = ap(M, o.c); o.bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat, M, t) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat }, M, t);
  }
  function axisFrame(p0, p1) {
    const w = norm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
    const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : norm(cross([0, 0, 1], w));
    const v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }
  const S = {
    xf(M, pivot, move) { // world = M * (p - pivot) + pivot + move
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に押し出した多角柱（xy）
      solid(polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz）
      solid(polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz）
      solid(polyPlanes(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    plate(o, u, v, pts, th, mat, pat) { // 任意の向きの板。模様は板の上の(a,b)座標
      const U = norm(u), d = v[0] * U[0] + v[1] * U[1] + v[2] * U[2];
      const V = norm([v[0] - d * U[0], v[1] - d * U[1], v[2] - d * U[2]]), W = cross(U, V);
      solid(polyPlanes(pts, 0).concat([0, 0, 1, th / 2, 0, 0, -1, th / 2]), pts.map(p => [p[0], p[1], -th / 2]).concat(pts.map(p => [p[0], p[1], th / 2])), mat, pat,
        [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]], o);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(p0, p1, r0, mat, pat, r1) { // 任意の向きの丸棒・円盤
      const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) || 0.01, e = r1 === undefined ? r0 : r1;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (e - r0) / L], r: Math.hypot(Math.max(r0, e), L / 2), mat, pat }, axisFrame(p0, p1), p0);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    path(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) S.rod(pts[i], pts[i + 1], r, mat, pat);
      for (const p of pts) S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
    },
    crystal(base, tip, w, mat, pat) { // 六角柱＋六角すいの結晶
      const L = Math.hypot(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]), H = w * 1.25, pl = [0, 0, -1, 0];
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3, c = Math.cos(a), s = Math.sin(a), n = norm([c * H, s * H, w * 0.87]);
        pl.push(c, s, 0, w * 0.87, n[0], n[1], n[2], n[2] * L);
      }
      add(0, { pl, c: [0, 0, L / 2], r: Math.hypot(w, L / 2), mat, pat }, axisFrame(base, tip), base);
    },
    wire(p0, p1, h, bias) { wires.push([world(p0), world(p1), color(h), bias || 0]); },
    proj(p) { const q = world(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))]; },
    dot(p, h, dx, dy) { const q = S.proj(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), color(h)]); },
    line(p0, p1, h) {
      const a = S.proj(p0), b = S.proj(p1), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), c = color(h);
      for (let i = 0; i <= n; i++) overs.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
    },
    spark(p, r, h) {
      const q = S.proj(p), c = color(h), w = color("#ffffff");
      for (let k = 1; k <= r; k++) overs.push([q[0] - k, q[1], c], [q[0] + k, q[1], c], [q[0], q[1] - k, c], [q[0], q[1] + k, c]);
      overs.push([q[0], q[1], w]);
    },
    icon(p, rows, h) { // ふち取り付きの小さな記号
      const q = S.proj(p), c = color(h), on = (i, j) => rows[j] !== undefined && rows[j][i] === "#";
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (on(i, j)) overs.push([q[0] + i, q[1] + j, c]);
        else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) overs.push([q[0] + i, q[1] + j, OUT]);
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
      let lo = -1e9, hi = 1e9, side = false;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        if (sa > lo) lo = sa;
        if (sb < hi) { hi = sb; side = true; }
      } else if (C > 0) return false;
      if (hi < lo) return false;
      s = hi;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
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

  function render(f) {
    prims = []; wires = []; overs = []; curM = null; curT = null;
    build(f, S);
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
    for (const w of wires) {
      const a = w[0], b = w[1];
      const n = Math.ceil(K * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6) + 1;
      for (let j = 0; j <= n; j++) {
        const u = j / n, X = a[0] + (b[0] - a[0]) * u, Y = a[1] + (b[1] - a[1]) * u, Z = a[2] + (b[2] - a[2]) * u;
        const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + w[3];
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = w[2]; lin[i] = w[2];
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { buf[i] = 0; continue; }
        const d = dep[i] + EDGE;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          buf[i] = lin[i];
        } else buf[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        buf[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) buf[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, EDGE = 3;
  const frame = ramp("#6c90cc"), frameD = ramp("#2c3c6c"), face = ramp("#304888", 0.35), faceD = ramp("#1c2a58", 0.35), tick = flat("#e0f0ff"), tickD = flat("#5c78bc");
  const gold = ramp("#ffc428"), goldD = ramp("#d08c10"), tail = ramp("#ff6a50"), slot = ramp("#2c3868", 0.4);
  const BAR = ["#38c470", "#30a8ec", "#f07420"].map(h => ramp(h));

  function build(f, S) {
    const dirs = [-0.7, 0.9, 2.7, -0.7];
    const k = (f / 16) | 0, t = f % 16;
    const e = t < 8 ? 0 : (t - 7) / 8;
    let diff = dirs[k + 1] - dirs[k]; if (diff < 0) diff += Math.PI * 2;
    const a = dirs[k] + diff * (e < 0.5 ? 2 * e * e : 1 - 2 * (1 - e) * (1 - e)) + (e === 0 ? Math.sin(t * 1.7) * 0.06 : 0) - Math.PI / 4;
    // 円い枠（寝かせた盤面）
    S.cyl(0, 0, 0, 6, 24, 24, frame, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z < 2 ? frameD : frame;
      const d = Math.hypot(x, y);
      if (d > 21.4) return frame;
      if (d > 20.4) return frameD;
      const ang = Math.atan2(y, x) + Math.PI / 4;
      const step = Math.PI / 4, off = Math.abs(ang - Math.round(ang / step) * step) * d;
      const major = (Math.round(ang / step) & 1) === 0;
      if (off < 0.8 && d > (major ? 15.5 : 18)) return major ? tick : tickD;
      return x + y < -6 ? faceD : face;
    });
    for (let i = 0; i < 4; i++) {
      const b = i * Math.PI / 2 - Math.PI / 4;
      S.ell(Math.cos(b) * 22.8, Math.sin(b) * 22.8, 6.4, 2, 2, 1.8, gold);
    }
    // 向きが切り替わる矢印
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [c * u - s * v, s * u + c * v];
    const piece = (pts, z1, mat) => S.vpr(7, z1, pts.map(p => P(p[0], p[1])), mat);
    piece([[20, 0], [6, -8], [6, 0]], 10.6, gold);
    piece([[20, 0], [6, 8], [6, 0]], 10.6, goldD);
    piece([[-12, -3.2], [7, -3.2], [7, 0], [-12, 0]], 10.4, gold);
    piece([[-12, 0], [7, 0], [7, 3.2], [-12, 3.2]], 10.4, goldD);
    piece([[-9, -1], [-15, -7], [-18, -7], [-14, 0]], 9.4, tail);
    piece([[-9, 1], [-15, 7], [-18, 7], [-14, 0]], 9.4, tail);
    S.cyl(0, 0, 6, 11, 2.8, 2.8, frame);
    S.dot([0, 0, 11.6], "#ffffff");
    // 脇の三段の風の帯
    const strength = [[1, 0.55, 0.25], [1, 0.9, 0.5], [0.7, 0.4, 0.15], [1, 1, 0.95]];
    const x0 = 10, y = -31;
    S.box(x0 - 1.5, y, 13, 1.5, 3.4, 14, frameD);
    for (let i = 0; i < 3; i++) {
      const z = 4 + i * 9.4;
      const v = strength[k][i] + (strength[(k + 1) % 4][i] - strength[k][i]) * e;
      const L = 4 + v * 15;
      S.box(x0 + 10, y, z - 3.4, 10, 3.4, 0.8, slot);
      const o = (f + i * 5) % 16;
      S.box(x0 + L / 2, y, z, L / 2, 3, 2.8, BAR[i], (px, py, pz, nx, ny, nz) => (((px - x0 - o * 1.6 + 80) % 13) < 3 && (nz > 0.5 ? Math.abs(py - y) < 1.2 : Math.abs(pz - z) < 0.8) ? tick : BAR[i]));
    }
    // 外を舞う風
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      const sx = -30 + u * 40, zz = 20 + i * 8 + Math.sin(u * 12) * 2;
      for (let j = 0; j < 7; j++) {
        const q = sx + j * 0.9;
        S.dot([q * 0.5, -q * 0.5 - (i ? 6 : -12), zz + Math.round(Math.sin((j + f) * 0.6))], j > 4 ? "#a8e0ff" : "#3898e0");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wind_direction_hud_iso;
},
function(){
const double_jump_mark_iso = (() => {
  // 二段跳びの足跡印　12fps・36コマ（アイソメトリック立体）
  const size = 80;
  const OX = 40, OY = 59.5, K = 0.606;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const cache = {};
  function color(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), mix(b, D, 0.06), mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = color(h); return [c, c, c, c, c]; }
  const OUT = color("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], overs = [], curM = null, curT = null;
  function add(k, o, M, t) {
    if (curM) {
      if (M) { const q = ap(curM, t); t = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.k = k; o.M = M || null; o.t = t || null; o.id = prims.length + 1;
    if (M) { const q = ap(M, o.c); o.bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat, M, t) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat }, M, t);
  }
  function axisFrame(p0, p1) {
    const w = norm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
    const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : norm(cross([0, 0, 1], w));
    const v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }
  const S = {
    xf(M, pivot, move) { // world = M * (p - pivot) + pivot + move
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に押し出した多角柱（xy）
      solid(polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz）
      solid(polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz）
      solid(polyPlanes(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    plate(o, u, v, pts, th, mat, pat) { // 任意の向きの板。模様は板の上の(a,b)座標
      const U = norm(u), d = v[0] * U[0] + v[1] * U[1] + v[2] * U[2];
      const V = norm([v[0] - d * U[0], v[1] - d * U[1], v[2] - d * U[2]]), W = cross(U, V);
      solid(polyPlanes(pts, 0).concat([0, 0, 1, th / 2, 0, 0, -1, th / 2]), pts.map(p => [p[0], p[1], -th / 2]).concat(pts.map(p => [p[0], p[1], th / 2])), mat, pat,
        [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]], o);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(p0, p1, r0, mat, pat, r1) { // 任意の向きの丸棒・円盤
      const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) || 0.01, e = r1 === undefined ? r0 : r1;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (e - r0) / L], r: Math.hypot(Math.max(r0, e), L / 2), mat, pat }, axisFrame(p0, p1), p0);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    path(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) S.rod(pts[i], pts[i + 1], r, mat, pat);
      for (const p of pts) S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
    },
    crystal(base, tip, w, mat, pat) { // 六角柱＋六角すいの結晶
      const L = Math.hypot(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]), H = w * 1.25, pl = [0, 0, -1, 0];
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3, c = Math.cos(a), s = Math.sin(a), n = norm([c * H, s * H, w * 0.87]);
        pl.push(c, s, 0, w * 0.87, n[0], n[1], n[2], n[2] * L);
      }
      add(0, { pl, c: [0, 0, L / 2], r: Math.hypot(w, L / 2), mat, pat }, axisFrame(base, tip), base);
    },
    wire(p0, p1, h, bias) { wires.push([world(p0), world(p1), color(h), bias || 0]); },
    proj(p) { const q = world(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))]; },
    dot(p, h, dx, dy) { const q = S.proj(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), color(h)]); },
    line(p0, p1, h) {
      const a = S.proj(p0), b = S.proj(p1), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), c = color(h);
      for (let i = 0; i <= n; i++) overs.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
    },
    spark(p, r, h) {
      const q = S.proj(p), c = color(h), w = color("#ffffff");
      for (let k = 1; k <= r; k++) overs.push([q[0] - k, q[1], c], [q[0] + k, q[1], c], [q[0], q[1] - k, c], [q[0], q[1] + k, c]);
      overs.push([q[0], q[1], w]);
    },
    icon(p, rows, h) { // ふち取り付きの小さな記号
      const q = S.proj(p), c = color(h), on = (i, j) => rows[j] !== undefined && rows[j][i] === "#";
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (on(i, j)) overs.push([q[0] + i, q[1] + j, c]);
        else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) overs.push([q[0] + i, q[1] + j, OUT]);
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
      let lo = -1e9, hi = 1e9, side = false;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        if (sa > lo) lo = sa;
        if (sb < hi) { hi = sb; side = true; }
      } else if (C > 0) return false;
      if (hi < lo) return false;
      s = hi;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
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

  function render(f) {
    prims = []; wires = []; overs = []; curM = null; curT = null;
    build(f, S);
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
    for (const w of wires) {
      const a = w[0], b = w[1];
      const n = Math.ceil(K * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6) + 1;
      for (let j = 0; j <= n; j++) {
        const u = j / n, X = a[0] + (b[0] - a[0]) * u, Y = a[1] + (b[1] - a[1]) * u, Z = a[2] + (b[2] - a[2]) * u;
        const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + w[3];
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = w[2]; lin[i] = w[2];
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { buf[i] = 0; continue; }
        const d = dep[i] + EDGE;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          buf[i] = lin[i];
        } else buf[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        buf[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) buf[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 36, EDGE = 4;
  const boot = ramp("#dc4c2c"), bootHi = ramp("#f8783c"), bootD = ramp("#a83020"), cuff = ramp("#f0d498", 0.4), sole = ramp("#8a5c34"), solD = ramp("#4a3018");
  const cloud = ramp("#d4eaff", 0.34), cloudD = ramp("#a0c4f0", 0.36), gold = ramp("#e8a814"), wing = ramp("#cfdcff", 0.4), lace = ramp("#fff4d0", 0.3);

  function build(f, S) {
    const zs = [14, 11, 9, 7, 9, 14, 19, 22, 23, 22, 20, 19, 21, 22, 25, 30, 34, 36, 37, 38, 38, 38, 37, 36, 35, 34, 32, 31, 30, 28, 27, 26, 24, 22, 19, 16];
    const z = zs[f] * 1.12 + 4;
    const kick1 = f >= 2 && f < 12, kick2 = f >= 12 && f < 22;
    const pop1 = kick1 ? [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 2] : 0;
    const pop2 = kick2 ? [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 12] : 0;
    const ring = (R, cz, n, r) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + Math.PI / n;
        const big = i % 2 ? 1 : 0.84;
        S.ell(Math.cos(a) * R, Math.sin(a) * R, cz + (i % 2) * 0.6, r * big, r * big, r * 0.72 * big, i % 2 ? cloud : cloudD);
      }
    };
    ring(21 + pop1 * 0.9, 3 - (kick1 && f < 7 ? 1 : 0), 15, 6.6);
    ring(13.5 + pop2 * 0.9, 22 - (kick2 && f < 16 ? 1.4 : 0), 11, 4.4);
    // 靴（つま先は右下向き）
    S.vpr(z, z + 3.2, [[-10, -6], [9, -6], [13, -3], [13, 3], [9, 6], [-10, 6]], sole, (x, y, zz, nx, ny, nz) => (nz < 0.5 && zz < z + 1.4 && ((x + y + 60) % 4) < 1.4 ? solD : sole));
    S.vpr(z + 3.2, z + 5, [[-10, -6], [9, -6], [13, -3], [13, 3], [9, 6], [-10, 6]], cuff);
    S.ell(5, 0, z + 5, 8, 5.8, 6.4, bootHi, (x, y, zz) => (zz < z + 5 ? null : x > 9.4 ? boot : bootHi));
    S.box(-3, 0, z + 9, 6.6, 5.6, 4.4, boot);
    S.box(-4.6, 0, z + 16, 5.2, 5.6, 6.4, boot, (x, y, zz) => (x < -8 ? bootD : boot));
    S.box(-4.6, 0, z + 23.2, 6.2, 6.6, 2, cuff, (x, y, zz, nx, ny, nz) => (nz > 0.5 && Math.abs(x + 4.6) < 3.6 && Math.abs(y) < 4 ? solD : cuff));
    // ひもと紋章
    for (let i = 0; i < 3; i++) S.rod([1.6 + i * 2.4, -3.4, z + 14.4 - i * 1.8], [1.6 + i * 2.4, 3.4, z + 14.4 - i * 1.8], 0.8, lace);
    S.rod([-3, 5.4, z + 13], [-3, 7, z + 13], 3.2, gold);
    S.dot([-3.6, 7.2, z + 14], "#fff4a8");
    // 小さな羽
    const wg = f % 8 < 4 ? 0 : 3;
    for (const [sy, d] of [[1, 6.6], [-1, -6.6]]) {
      for (let i = 0; i < 3; i++) {
        S.rod([-7, d, z + 17 - i * 3], [-16 + i * 2.4, d * 1.35, z + 23 - i * 5 + wg * (i === 0 ? 1.4 : 0.7)], 1.6, wing, null, 2.4);
      }
    }
    // 速度の線
    if ((f >= 4 && f < 9) || (f >= 13 && f < 19)) {
      for (const [x, y, l] of [[-7, 5, 7], [2, 5, 10], [9, -3, 6]]) S.line([x, y, z - 2], [x, y, z - 2 - l], "#ffb400");
    }
    const burst = (R, cz) => {
      for (const d of [-1, 1]) {
        S.line([d * (R + 6) * 0.7, -d * (R + 6) * 0.7, cz + 4], [d * (R + 9) * 0.7, -d * (R + 9) * 0.7, cz + 8], "#ffb400");
        S.line([d * (R + 6) * 0.7, -d * (R + 6) * 0.7, cz], [d * (R + 10) * 0.7, -d * (R + 10) * 0.7, cz], "#ffb400");
      }
    };
    if (pop1 > 2) burst(22, 3);
    if (pop2 > 2) burst(15, 22);
    if (f >= 19 && f < 28) {
      S.spark([-17, 14, 40], f < 22 || f > 25 ? 2 : 3, "#ffc000");
      S.spark([15, -15, 44], f < 23 ? 3 : 2, "#ffc000");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return double_jump_mark_iso;
},
function(){
const nagaya_iso = (() => {
  // 下町の長屋　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 41, OY = 48.5, K = 0.579;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const cache = {};
  function color(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), mix(b, D, 0.06), mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = color(h); return [c, c, c, c, c]; }
  const OUT = color("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], overs = [], curM = null, curT = null;
  function add(k, o, M, t) {
    if (curM) {
      if (M) { const q = ap(curM, t); t = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.k = k; o.M = M || null; o.t = t || null; o.id = prims.length + 1;
    if (M) { const q = ap(M, o.c); o.bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat, M, t) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat }, M, t);
  }
  function axisFrame(p0, p1) {
    const w = norm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
    const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : norm(cross([0, 0, 1], w));
    const v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }
  const S = {
    xf(M, pivot, move) { // world = M * (p - pivot) + pivot + move
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に押し出した多角柱（xy）
      solid(polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz）
      solid(polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz）
      solid(polyPlanes(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    plate(o, u, v, pts, th, mat, pat) { // 任意の向きの板。模様は板の上の(a,b)座標
      const U = norm(u), d = v[0] * U[0] + v[1] * U[1] + v[2] * U[2];
      const V = norm([v[0] - d * U[0], v[1] - d * U[1], v[2] - d * U[2]]), W = cross(U, V);
      solid(polyPlanes(pts, 0).concat([0, 0, 1, th / 2, 0, 0, -1, th / 2]), pts.map(p => [p[0], p[1], -th / 2]).concat(pts.map(p => [p[0], p[1], th / 2])), mat, pat,
        [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]], o);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(p0, p1, r0, mat, pat, r1) { // 任意の向きの丸棒・円盤
      const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) || 0.01, e = r1 === undefined ? r0 : r1;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (e - r0) / L], r: Math.hypot(Math.max(r0, e), L / 2), mat, pat }, axisFrame(p0, p1), p0);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    path(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) S.rod(pts[i], pts[i + 1], r, mat, pat);
      for (const p of pts) S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
    },
    crystal(base, tip, w, mat, pat) { // 六角柱＋六角すいの結晶
      const L = Math.hypot(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]), H = w * 1.25, pl = [0, 0, -1, 0];
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3, c = Math.cos(a), s = Math.sin(a), n = norm([c * H, s * H, w * 0.87]);
        pl.push(c, s, 0, w * 0.87, n[0], n[1], n[2], n[2] * L);
      }
      add(0, { pl, c: [0, 0, L / 2], r: Math.hypot(w, L / 2), mat, pat }, axisFrame(base, tip), base);
    },
    wire(p0, p1, h, bias) { wires.push([world(p0), world(p1), color(h), bias || 0]); },
    proj(p) { const q = world(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))]; },
    dot(p, h, dx, dy) { const q = S.proj(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), color(h)]); },
    line(p0, p1, h) {
      const a = S.proj(p0), b = S.proj(p1), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), c = color(h);
      for (let i = 0; i <= n; i++) overs.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
    },
    spark(p, r, h) {
      const q = S.proj(p), c = color(h), w = color("#ffffff");
      for (let k = 1; k <= r; k++) overs.push([q[0] - k, q[1], c], [q[0] + k, q[1], c], [q[0], q[1] - k, c], [q[0], q[1] + k, c]);
      overs.push([q[0], q[1], w]);
    },
    icon(p, rows, h) { // ふち取り付きの小さな記号
      const q = S.proj(p), c = color(h), on = (i, j) => rows[j] !== undefined && rows[j][i] === "#";
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (on(i, j)) overs.push([q[0] + i, q[1] + j, c]);
        else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) overs.push([q[0] + i, q[1] + j, OUT]);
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
      let lo = -1e9, hi = 1e9, side = false;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        if (sa > lo) lo = sa;
        if (sb < hi) { hi = sb; side = true; }
      } else if (C > 0) return false;
      if (hi < lo) return false;
      s = hi;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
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

  function render(f) {
    prims = []; wires = []; overs = []; curM = null; curT = null;
    build(f, S);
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
    for (const w of wires) {
      const a = w[0], b = w[1];
      const n = Math.ceil(K * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6) + 1;
      for (let j = 0; j <= n; j++) {
        const u = j / n, X = a[0] + (b[0] - a[0]) * u, Y = a[1] + (b[1] - a[1]) * u, Z = a[2] + (b[2] - a[2]) * u;
        const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + w[3];
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = w[2]; lin[i] = w[2];
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { buf[i] = 0; continue; }
        const d = dep[i] + EDGE;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          buf[i] = lin[i];
        } else buf[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        buf[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) buf[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, EDGE = 6;
  const wall = ramp("#94592c"), wallD = ramp("#663a1e"), wood = ramp("#c08446"), woodHi = ramp("#e4b070"), tile = ramp("#3c4e80"), tileHi = ramp("#5c74ac"), tileD = ramp("#283456");
  const paper = ramp("#eceaf4", 0.25), lit = flat("#ffd458"), litHi = flat("#fff0a0"), frameL = ramp("#d8902c"), frameN = ramp("#9c9cb4");
  const stone = ramp("#b0aec0"), stoneD = ramp("#848296"), dirt = ramp("#c8a878", 0.4), water = ramp("#3c78d0"), leaf = ramp("#48a040"), pot = ramp("#c86c38");
  const C = [ramp("#e8f4ff", 0.3), ramp("#e85050"), ramp("#3c78d0")];

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    // 地面
    S.box(2, 4, -1.6, 37, 20, 1.8, dirt, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x * 3 + y * 7 + 900) % 29) < 2 ? stoneD : dirt));
    // 土台
    S.box(-7, -3, 1.6, 26.6, 10, 1.6, stone, (x, y) => (((x + y + 90) % 8) < 1 ? stoneD : stone));
    // 壁と三つの引き戸
    S.box(-7, -4, 17, 25, 8, 14, wall, (x, y, z, nx, ny) => {
      if (ny < 0.5) {
        if (nx > 0.5 && Math.abs(y + 4) < 3.4 && z > 14 && z < 23) return (((y + 40) % 2.6) < 1 || Math.abs(z - 18.5) < 0.7) ? wallD : paper;
        return ((y + 40) % 5) < 1 ? wallD : wall;
      }
      const u = x + 31;
      const i = Math.floor(u / 16.4), a = u - i * 16.4 - 1.6;
      if (i < 0 || i > 2 || a < 0 || a > 12.8) return z > 29 ? wall : wallD;
      if (z > 28) return wall;
      if (a < 1.3 || a > 11.5 || z > 26.4 || Math.abs(a - 6.4) < 0.8) return woodHi;
      if (z < 10) return ((a % 3) < 1) ? wallD : wood;
      const on = f >= 6 + i * 8 && f < 36 + i * 4;
      if (Math.abs(a - 3.8) < 0.55 || Math.abs(a - 9) < 0.55 || Math.abs(z - 16) < 0.7 || Math.abs(z - 21.4) < 0.7) return on ? frameL : frameN;
      return on ? (z < 18 ? litHi : lit) : paper;
    });
    // 瓦屋根（切妻）
    const roof = (x, y, z, nx) => {
      if (Math.abs(nx) > 0.5) return ((y + 40) % 4) < 1 ? wallD : wall;
      const v = (x + 80) % 4.6;
      if (v < 1) return tileD;
      if (v < 2.2) return tileHi;
      return ((z + 60) % 4.2) < 0.9 ? tileD : tile;
    };
    S.xpr(-34.5, 20.5, [[-15, 30.6], [7, 30.6], [-4, 41]], tile, roof);
    S.rod([-34.5, -4, 41.2], [20.5, -4, 41.2], 1.8, tileD);
    for (const x of [-34.5, 20.5]) S.ell(x, -4, 41.4, 2.4, 2.4, 2.8, tile);
    for (let x = -34; x <= 20; x += 4.6) S.ell(x + 0.4, 7, 30.8, 1.8, 1.8, 1.6, tileD);
    // 井戸
    const wx = 31, wy = 1;
    S.cyl(wx, wy, 0, 9, 7.4, 7.4, stone, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const d = Math.hypot(x - wx, y - wy); return d < 5.2 ? water : stone; }
      const a = Math.atan2(y - wy, x - wx) * 6 + (z > 4.5 ? 0.5 : 0);
      return Math.abs(z - 4.5) < 0.6 || ((a + 40) % 2) < 0.3 ? stoneD : stone;
    });
    for (const x of [-7.4, 7.4]) S.rod([wx + x, wy, 0], [wx + x, wy, 22], 1.3, wood);
    S.xpr(wx - 10, wx + 10, [[wy - 6, 21], [wy + 6, 21], [wy, 26]], woodHi, (x, y) => (((x + 60) % 4) < 1 ? wall : woodHi));
    const bz = 13 + Math.sin(ph * 2) * 1.6;
    S.wire([wx, wy, 21], [wx, wy, bz + 2], "#d8b878", 2);
    S.cyl(wx, wy, bz - 2.4, bz + 2.4, 2.4, 3, wood, (x, y, z) => (Math.abs(z - bz) < 0.7 ? wallD : wood));
    // 物干しと洗濯物
    for (const x of [-32, -4]) S.rod([x, 19, 0], [x, 19, 17], 1.1, wood);
    S.wire([-32, 19, 16.4], [-4, 19, 16.4], "#f4e0b0", 1);
    [[-30, 7.6, 9], [-21, 6.4, 11], [-13, 8, 8]].forEach(([x, w, h], k) => {
      const sway = Math.sin(ph * 2 + k * 1.6) * 2.4;
      S.plate([x, 19, 16], [1, 0, 0], [0, sway / h, -1], [[0, 0], [w, 0], [w, h], [0, h]], 0.9, C[k], (a, b) => (k === 0 && (b % 3.4) < 1.1 ? C[2] : k === 1 && b < 1.6 ? paper : C[k]));
      S.dot([x + 1, 19.6, 17], "#c08446"); S.dot([x + w - 1, 19.6, 17], "#c08446");
    });
    // 朝顔の鉢
    S.cyl(6, 14, 0, 5, 2.6, 3.4, pot);
    S.ell(6, 14, 7.4, 3.8, 3.8, 3.2, leaf);
    S.dot([5, 17, 9], "#9c7cf0"); S.dot([5, 17, 9], "#c8b0ff", 1, 0); S.dot([9, 15, 7], "#f070a8");
    // 夕の光
    if (f % 16 < 8) S.spark([12, -22, 48], f % 16 < 4 ? 2 : 3, "#ffc830");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nagaya_iso;
},
function(){
const charcoal_kiln_iso = (() => {
  // 山の炭焼き窯　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40, OY = 51.5, K = 0.825;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const soil = ramp("#98603f"), soilD = ramp("#7c4a32"), soilL = ramp("#bd8655"), stone = ramp("#8f8ba2");
  const wood = ramp("#8a5128"), cut = flat("#f0c27a"), ring = flat("#c4843f"), dark = flat("#1d0f16");
  const smoke = ramp("#d3d9ea", 0.3), fR = flat("#f2601f"), fO = flat("#ffad2e"), fY = flat("#ffe978");
  function build(t, S) {
    const ph = t * TAU / N;
    S.ell(0, 0, 0, 21, 21, 23, soil, (x, y, z) => {
      if (z < 0) return null;
      const h = Math.abs(Math.floor(x * 1.7) * 7 + Math.floor(y * 1.3) * 13 + Math.floor(z) * 5) % 19;
      return h === 0 ? soilD : h === 7 ? soilL : soil;
    });
    // 頂の煙穴
    S.cyl(0, 0, 20, 25.5, 7, 5.5, soilL, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.hypot(x, y) < 3.8 ? dark : soilL));
    // 胴に埋めた石
    for (const [az, el, r] of [[2.35, 0.45, 3], [1.9, 0.85, 2.4], [0.55, 0.6, 3], [-0.35, 0.3, 2.6], [0.1, 1.0, 2.2], [2.7, 0.15, 2.8]]) {
      S.ell(20.5 * Math.cos(el) * Math.cos(az), 20.5 * Math.cos(el) * Math.sin(az), 22.5 * Math.sin(el), r, r, r * 0.8, stone);
    }
    // 裾の石組み
    for (let i = 0; i < 13; i++) {
      const a = -1.0 + i * 0.31;
      if (Math.abs(a - 1.57) < 0.42) continue;
      S.ell(21.5 * Math.cos(a), 21.5 * Math.sin(a), 1.8, 3.6, 3.6, 2.8, stone);
    }
    // 焚き口（左手前）
    S.box(0, 19, 6.5, 8, 4.5, 6.5, stone, (x, y, z, nx, ny) => {
      if (ny < 0.9) return (Math.floor(z / 3.3) % 2) ? stone : soilD;
      const inx = x / 5.2, arch = z > 6 ? Math.hypot(inx, (z - 6) / 4.6) : Math.abs(inx);
      if (arch > 1) return (Math.floor((x + z) / 3) % 3) ? stone : soilD;
      const h = 5 - Math.abs(x) * 0.7 + 2.2 * Math.sin(t * TAU / 12 + x * 1.3);
      return z < 2.4 ? fY : z < h * 0.6 + 1.5 ? fO : z < h + 2 ? fR : dark;
    });
    S.ell(0, 0, 0, 0.1, 0.1, 0.1, dark);
    // 薪の束（右手前）
    const logPat = cx => (x, y, z, nx, ny) => {
      if (ny < 0.9) return ((Math.floor(y / 3) + Math.floor(z)) % 5) ? wood : soilD;
      const d = Math.hypot(x - cx, z - (cx === 22 ? 10.4 : 4));
      return d < 1 ? wood : d < 2 ? ring : d < 3.3 ? cut : wood;
    };
    for (const [cx, cz] of [[18, 4], [26, 4], [22, 10.4]]) {
      const oct = [];
      for (let i = 0; i < 8; i++) oct.push([cx + 4.2 * Math.cos(i * TAU / 8 + 0.39), cz + 4.2 * Math.sin(i * TAU / 8 + 0.39)]);
      S.fpr(11, 25, oct, wood, logPat(cx));
    }
    // ゆったりのぼる煙
    for (let k = 0; k < 3; k++) {
      const p = (t / N + k / 3) % 1;
      const x = Math.sin(p * 5) * 3 + p * 5, y = -Math.sin(p * 4) * 2 - p * 5, z = 27 + p * 22;
      const r = 2.4 + Math.sin(p * Math.PI * 0.85) * 3.6;
      S.ell(x, y, z, r, r, r * 0.85, smoke);
      S.ell(x + r * 0.7, y - r * 0.4, z - 1, r * 0.65, r * 0.65, r * 0.55, smoke);
    }
    if (t % 16 < 8) S.spark([2 + (t % 8) * 0.4, 25, 12 + (t % 8)], 1, hex("#ffad2e"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return charcoal_kiln_iso;
},
function(){
const hyacinth_iso = (() => {
  // 水栽培のヒヤシンス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 41, OY = 70.5, K = 0.872;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const water = ramp("#6ea6da", 0.34), glass = ramp("#c4e6fa", 0.28), bulb = ramp("#8a4268"), bulbD = ramp("#6b2f55");
  const leaf = ramp("#35883a"), leafL = ramp("#62b646"), stem = ramp("#4a9c3c");
  const pA = ramp("#6a35b4", 0.45), pB = ramp("#8a52d4", 0.45), pale = flat("#e2c4ff");
  const root = hex("#fbf6e4"), rootD = hex("#d8ccb0"), line = hex("#e8f8ff");
  function ringLine(S, r, z, c, a0, a1) {
    const pts = [];
    for (let a = a0; a <= a1 + 0.01; a += 0.2) pts.push([r * Math.cos(a), r * Math.sin(a), z]);
    S.path(pts, c, 4);
  }
  function build(t, S) {
    const ph = t * TAU / N, grow = (1 - Math.cos(ph)) / 2, sw = Math.sin(ph) * 1.1;
    // 瓶の下ぶくれ（水）とくびれ
    S.ell(0, 0, 12, 14, 14, 13, water, (x, y, z) => (z < 0.8 ? null : z > 17.5 + Math.sin(x * 0.4 + ph * 2) * 0.5 ? glass : z > 16.3 ? glass : water));
    S.cyl(0, 0, 22, 26, 7.4, 7.4, glass);
    S.cyl(0, 0, 25, 31, 7.4, 11, glass);
    ringLine(S, 11.2, 31, line, -0.8, 2.4);
    ringLine(S, 13.4, 16.8, hex("#e8f8ff"), -0.7, 2.3);
    // 根（水の中をのぞく）
    for (let k = 0; k < 7; k++) {
      const a = (k - 3) * 0.42, len = 12 + grow * 9 + (k % 3) * 2;
      let prev = [(k - 3) * 1.4, -(k - 3) * 1.4, 25];
      for (let j = 3; j <= len; j += 3) {
        const wob = Math.sin(j * 0.55 + k + ph) * 1.1;
        const q = [a * j * 0.34 + wob + (k - 3) * 1.4, -a * j * 0.34 - wob - (k - 3) * 1.4, Math.max(2.5, 25 - j)];
        S.line(prev, q, k % 2 ? root : rootD, 60);
        prev = q;
      }
      S.dot(prev, root, 1, 1, 60);
    }
    // 瓶の反射
    S.line([-4, 12.5, 14], [-4, 12, 7], WHITE, 30);
    S.line([-2, 13.5, 8], [-1, 13, 5], WHITE, 30);
    // 球根
    S.ell(0, 0, 33.5, 9.5, 9.5, 7.5, bulb, (x, y, z) => ((Math.floor(Math.atan2(y, x) * 5) % 3) ? bulb : bulbD));
    S.cyl(0, 0, 39, 43, 4.5, 2, bulbD);
    // 葉
    for (const [sx, sy, top, m] of [[-1, 1, 62, leaf], [1, -1, 58, leafL], [-0.2, -1, 56, leaf]]) {
      S.chain([[sx * 2, sy * 2, 39], [sx * 9, sy * 9, 45], [sx * 12.5 + sw * 0.4, sy * 12.5 - sw * 0.4, 53], [sx * 13 + sw, sy * 13 - sw, top]], 2.8, 0.8, m, null, 0.9);
    }
    // 花茎と小花（下から順に開く）
    S.chain([[0, 0, 40], [sw * 0.4, -sw * 0.4, 56], [sw, -sw, 68]], 1.7, 1.4, stem);
    const open = 2 + grow * 22;
    for (let i = 0; i < 21; i++) {
      const u = i / 20, a = i * 2.4 + 0.6, r = 7.2 - u * 4.6, z = 47 + u * 22;
      const c = [sw * u + Math.cos(a) * r, -sw * u + Math.sin(a) * r, z];
      const s = Math.max(0, Math.min(1, open - i)), m = i % 2 ? pA : pB;
      if (s > 0.5) {
        for (let k = 0; k < 5; k++) {
          const b = k * TAU / 5 + i;
          S.ball([c[0] + Math.cos(b) * 2, c[1] - Math.cos(b) * 2 + Math.sin(b) * 0.6, z + Math.sin(b) * 2.4], 1.7, m);
        }
        S.ball([c[0] + 1, c[1] + 1, z + 1], 1.1, pale);
      } else S.ell(c[0], c[1], z, 2.2 + s, 2.2 + s, 2.8 + s, pA);
    }
    if (t % 24 < 6) S.spark([10, -8, 68], t % 24 > 2 ? 2 : 1, WHITE, hex("#d3a8ff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hyacinth_iso;
},
function(){
const azalea_bush_iso = (() => {
  // 満開のツツジ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40, OY = 64.1, K = 0.791;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const trunk = ramp("#8a5636"), g1 = ramp("#2a7438"), g2 = ramp("#3a8e3c"), g3 = ramp("#58b244");
  const pk = ramp("#ee5a9a", 0.42), pk2 = ramp("#ff8cbc", 0.38), pkD = flat("#a81f62"), yel = flat("#ffd83a");
  const wing = flat("#e4f0ff"), wingB = flat("#a9c8f0"), bee = ramp("#ffc41c", 0.4), black = flat("#251728");
  const R = [0.707, -0.707, 0], U = [-0.408, -0.408, 0.816], V = [0.577, 0.577, 0.577];
  const off = (c, r, u, v) => [c[0] + R[0] * r + U[0] * u + V[0] * v, c[1] + R[1] * r + U[1] * u + V[1] * v, c[2] + R[2] * r + U[2] * u + V[2] * v];
  function build(t, S) {
    const ph = t * TAU / N;
    for (const [a, b] of [[[-3, 0, 0], [-8, 2, 12]], [[2, 0, 0], [6, -4, 12]], [[0, 2, 0], [2, 6, 12]]]) S.chain([a, b], 2.6, 2, trunk);
    for (const [x, y, z, rx, rz, m] of [[0, 0, 20, 19, 15, g2], [-12, 8, 16, 10, 9, g1], [12, -10, 16, 10, 9, g1], [8, 9, 15, 11, 9, g2], [-6, -6, 29, 11, 9, g3], [6, -3, 28, 11, 9, g2], [-3, 8, 27, 10, 8, g3]]) {
      S.ell(x, y, z, rx, rx, rz, m, (lx, ly, lz) => ((Math.abs(Math.floor(lx * 0.8) * 5 + Math.floor(ly * 0.7) * 3 + Math.floor(lz * 0.9) * 7) % 11) ? m : g3));
    }
    const fl = [[-9, 17, 17], [2, 16, 22], [13, 9, 17], [18, -4, 20], [-16, 10, 24], [-3, 13, 33], [11, 4, 30], [-10, 3, 37], [3, 0, 39], [13, -11, 27], [-15, 14, 10], [8, 15, 10], [17, -12, 11], [-1, -12, 36]];
    fl.forEach((p, k) => {
      const dx = Math.sin(ph * 2 + k * 1.3) * 0.9, dy = Math.sin(ph * 2 + k * 2.1) * 0.7;
      const c = off(p, dx, dy, 2);
      for (let j = 0; j < 5; j++) {
        const a = Math.PI / 2 + j * TAU / 5 + (k % 3 - 1) * 0.25;
        S.ball(off(c, Math.cos(a) * 2.9, Math.sin(a) * 2.7, 0), 2.4, k % 3 === 1 ? pk2 : pk);
      }
      S.ball(off(c, 0, 0, 1.2), 1.8, pkD);
      S.line(off(c, 0, 0, 3), off(c, 2.6, 1.6, 3), hex("#ffffff"), 2);
      S.dot(off(c, 2.8, 1.8, 3), hex("#ffd83a"), 1, 1, 3);
    });
    // 蜂が周りを飛ぶ
    const b = [27 * Math.cos(ph), 27 * Math.sin(ph), 38 + 4 * Math.sin(ph * 2)];
    const dir = [-Math.sin(ph), Math.cos(ph), 0], flap = t % 4 < 2 ? 0 : 2;
    const at = (f, u) => [b[0] + dir[0] * f, b[1] + dir[1] * f, b[2] + u];
    S.ell(at(-1, 5 - flap)[0], at(-1, 5 - flap)[1], at(-1, 5 - flap)[2], 2.4, 2.4, 3.2 - flap * 0.6, wing);
    S.ell(at(-3, 4 - flap)[0], at(-3, 4 - flap)[1], at(-3, 4 - flap)[2], 1.8, 1.8, 2.4, wingB);
    for (let i = -2; i <= 2; i++) S.ball(at(i * 1.6, 0), 3.4 - Math.abs(i) * 0.35, i === 0 || i === -2 ? black : bee);
    S.ball(at(4.6, 0.3), 2.4, black);
    S.dot(at(6.2, 1), WHITE, 1, 1, 6);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return azalea_bush_iso;
},
function(){
const crepuscular_rays_iso = (() => {
  // 雲間の天使のはしご　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40, OY = 51, K = 0.648;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const grass = ramp("#4f9a48"), grassL = flat("#ffe47a"), grassM = flat("#b4d058"), soil = ramp("#8a5a3a");
  const c1 = ramp("#8791b8"), c2 = ramp("#b6bfda", 0.45), c3 = ramp("#e4e9f6", 0.4), lit = ramp("#ffd878", 0.3);
  const pine = ramp("#2a6a40"), wall = ramp("#ece0c4"), roof = ramp("#c4523c");
  const rays = [[-20, 4, 3.6], [-9, 13, 4.2], [4, 7, 5], [13, -4, 4], [17, -17, 3.4]];
  function build(t, S) {
    const ph = t * TAU / N;
    const spots = rays.map(([x, y, w], k) => [x + Math.sin(ph + k) * 1.5, y - Math.sin(ph + k) * 1.5, w * (1 + 0.45 * Math.sin(ph * 2 + k * 1.7))]);
    // 大地の切り出し
    S.box(0, 0, -3, 24, 24, 3, soil, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return z > -1.6 ? grass : soil;
      for (const [sx, sy, w] of spots) { const d = Math.hypot(x - sx, y - sy) / (w * 1.25); if (d < 0.7) return grassL; if (d < 1) return grassM; }
      return grass;
    });
    for (const [x, y, h] of [[-17, -12, 11], [-11, -18, 8], [14, 16, 9]]) {
      S.cyl(x, y, 0, h * 0.7, 4.2, 0.6, pine);
      S.cyl(x, y, h * 0.4, h, 3, 0.3, pine);
    }
    S.box(-2, -10, 2.5, 4, 3.4, 2.5, wall);
    S.cyl(-2, -10, 5, 9.5, 6, 0.4, roof);
    // 光の筋（雲の切れ目から扇形）
    const colO = hex("#ffc447"), colY = hex("#ffe47a"), colW = hex("#fff6bd");
    spots.forEach(([sx, sy, w], k) => {
      const top = [(k - 2) * 3, -(k - 2) * 3, 40];
      for (let i = 0; i <= 44; i++) {
        const s = i / 44, x = top[0] + (sx - top[0]) * s, y = top[1] + (sy - top[1]) * s, z = top[2] * (1 - s) + 0.5;
        const half = 1 + s * w * 1.1;
        for (let j = -Math.round(half); j <= Math.round(half); j++) {
          const u = Math.abs(j) / half, chk = (i + j + 64) % 2;
          if ((u > 0.55 || s > 0.62) && chk) continue;
          if (s > 0.8 && u > 0.5) continue;
          S.dot([x + j * 0.5, y - j * 0.5, z], u < 0.25 && s < 0.6 ? colW : u < 0.6 ? colY : colO, 1, 1, 3);
        }
      }
    });
    // 厚い雲（左右に割れる）
    const bob = Math.sin(ph) * 1.2, open = Math.sin(ph * 2);
    for (const sg of [-1, 1]) {
      const m = sg * (13 + open * 0.8) + sg * bob * 0.4;
      S.ell(m, -m, 44, 9.5, 9.5, 8, sg < 0 ? c3 : c2);
      S.ell(m * 1.55, -m * 1.55, 41, 7, 7, 6, c2);
      S.ell(m * 0.75 + 4, -m * 0.75 + 4, 40, 7.5, 7.5, 5, c1);
      S.ell(m * 1.25 - 5, -m * 1.25 - 5, 46, 8, 8, 7, c3);
    }
    S.ell(-6, -6, 48, 10, 10, 7, c2);
    S.ell(-1, -1, 41, 8 + open, 8 + open, 4.5, lit);
    if (t % 24 < 8) S.spark([3, 3, 42], t % 8 > 3 ? 2 : 1, WHITE, hex("#fff6bd"));
    for (let k = 0; k < 6; k++) {
      const p = (t / N + k / 6) % 1, s = spots[1 + k % 3];
      S.dot([s[0] * (1 - p), s[1] * (1 - p), 4 + p * 30], WHITE, 1, 1, 8);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return crepuscular_rays_iso;
},
function(){
const tomahawk_iso = (() => {
  // 投げ斧トマホーク　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40.5, OY = 75, K = 1.015;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#b97637"), woodD = ramp("#8a4c27"), iron = ramp("#8d97b4", 0.55), edge = ramp("#d5deee", 0.35);
  const red = ramp("#e0483a"), teal = ramp("#2a9c98"), leather = ramp("#8a4c27"), brass = flat("#ffe28a");
  const quill = hex("#f4ead2"), trail = hex("#ffc447"), trail2 = hex("#d5deee");
  function build(t, S) {
    let ang = -0.42, dz = 0, dx = 0;
    if (t < 16) { ang += Math.sin(t * TAU / 16) * 0.09; dz = Math.sin(t * TAU / 16); }
    else {
      const u = (t - 16) / 32, e = u * u * (3 - 2 * u);
      ang += e * TAU * 3; dx = Math.sin(u * TAU) * 3; dz = Math.sin(u * Math.PI) * 3;
    }
    const M = Ry(ang), C = [dx, -dx * 0.3, 32 + dz];
    const P = (x, y, z) => { const q = apply(M, [x, y, z]); return [C[0] + q[0], C[1] + q[1], C[2] + q[2]]; };
    S.rot(M, [0, 0, 0], C);
    S.cyl(0, 0, -23, 22, 3, 2.6, wood, (x, y, z) => ((Math.floor(z * 0.5 + Math.atan2(y, x)) % 4) ? wood : woodD));
    S.ell(0, 0, -23, 3.6, 3.6, 2.6, woodD);
    // 鉄刃と背の突起
    S.fpr(-2.4, 2.4, [[1, 19], [8, 18], [8, 10], [1, 10]], iron);
    S.fpr(-1.8, 1.8, [[7, 18], [14, 24], [18, 17], [18, 10], [13, 4], [7, 10]], iron, (x, y, z) => (x > 15 ? edge : iron));
    S.fpr(-1.4, 1.4, [[-2, 19], [-11, 16], [-2, 12]], iron);
    S.cyl(0, 0, 9, 20, 3.9, 3.9, iron);
    S.cyl(0, 0, 8, 10, 4.1, 4.1, red);
    // 革巻き
    S.cyl(0, 0, -20, -9, 3.7, 3.7, leather, (x, y, z) => ((Math.floor(z * 0.6 + Math.atan2(y, x) * 0.8 + 20) % 2) ? leather : woodD));
    S.ball([0, 3.2, 15], 1.5, brass);
    S.off();
    // 革紐と羽飾り（重力で垂れる）
    const base = P(-2, 3.5, 8);
    const sw = t < 16 ? Math.sin(t * TAU / 16) * 2 : -Math.sin((t - 16) / 32 * TAU * 2) * 4;
    for (const [off, l, m] of [[-6, 15, teal], [1, 18, red]]) {
      const mid = [base[0] + off * 0.5 - 1, base[1] + 2, base[2] - 6];
      const end = [base[0] + off + sw - 1, base[1] + 2.5, base[2] - l];
      S.chain([base, mid], 0.8, 0.8, leather);
      const half = [(mid[0] + end[0]) / 2, mid[1], (mid[2] + end[2]) / 2];
      S.chain([mid, half], 1, 2.6, m, null, 0.9);
      S.chain([half, end], 2.6, 0.8, m, null, 0.9);
      S.line([mid[0], mid[1] + 2, mid[2]], [end[0], end[1] + 1, end[2]], quill, 4);
    }
    if (t >= 19 && t < 45) {
      for (let k = 2; k < 24; k++) {
        if (k % 7 >= 5) continue;
        const a = ang - 0.3 - k * 0.07;
        S.dot([C[0] + Math.sin(a) * 23, C[1], C[2] + Math.cos(a) * 23], k < 11 ? trail : trail2, 1, 1, 0);
        S.dot([C[0] - Math.sin(a) * 20, C[1], C[2] - Math.cos(a) * 20], k < 11 ? trail : trail2, 1, 1, 0);
      }
    }
    if (t >= 3 && t < 11) S.spark(P(17, 3, 14), t < 5 || t > 8 ? 1 : 3, WHITE, hex("#ffe28a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tomahawk_iso;
}
]);
