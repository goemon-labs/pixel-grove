window.pixelBatch("5151-iso",[
function(){
const carved_bear_iso = (() => {
  // 鮭をくわえた木彫り熊　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 42.5, OY = 48.5, K = 0.805;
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
  const wood = ramp("#5c3826", 0.6), woodD = ramp("#3f261c", 0.55), gloss = ramp("#b58055", 0.4), chisel = ramp("#8c5d3e", 0.5);
  const board = ramp("#b07a42"), grain = ramp("#8a572f");
  const back = ramp("#6a8498"), side = ramp("#a9c0cc"), pink = ramp("#f09a86"), belly = ramp("#ffd3bd"), fin = ramp("#d9776a");
  const dark = flat("#140b10"), claw = flat("#d9b184"), white = flat("#ffffff");

  function build(f, S) {
    const ph = f * Math.PI * 2 / N, flap = 2.2 * Math.sin(ph * 4);
    const sweep = -26 + f * 56 / N;
    // 鑿跡の面と、背を流れる艶
    const skin = (cx, cy, cz) => (x, y, z, nx, ny, nz) => {
      if (nz > 0.55 && Math.abs(y - sweep) < 2.4) return gloss;
      const a = ((y + z * 1.3) % 7 + 7) % 7, b = ((x + y * 0.4 - z) % 9 + 9) % 9;
      return a < 1.2 && b < 4.5 ? chisel : a > 5.6 && b < 4.5 ? woodD : wood;
    };
    // 台座
    S.box(0, 3, 2, 14, 27, 2, board, (x, y, z, nx, ny, nz) => nz > 0.5 ? ((x + 40) % 7 < 1 ? grain : board) : grain);
    // 脚と足
    for (const [lx, ly] of [[-5, -12], [-5, 6], [5.5, -10], [5.5, 8]]) {
      S.cyl(lx, ly, 4, 15, 3.6, 4.4, lx < 0 ? woodD : wood);
      S.ell(lx, ly + 1.6, 5.4, 4, 5, 2.4, lx < 0 ? woodD : wood);
      for (const d of [-1.8, 0, 1.8]) S.dot([lx + d, ly + 6.6, 5], "#d9b184");
    }
    // 胴・肩のこぶ・尻
    S.ell(0, -2, 16.5, 9.4, 14, 9.6, wood, skin());
    S.ell(0, -11, 15.5, 8.6, 8.5, 9.2, wood, skin());
    S.ell(0, 6, 19, 9.6, 9, 10, wood, skin());
    S.ell(0, -19, 18, 2.6, 2.6, 2.8, woodD);
    // 頭・耳・鼻先
    S.ell(0, 15.5, 20, 7.6, 7.4, 7.4, wood, skin());
    S.ell(-5, 13.5, 27, 2.6, 2.4, 3, woodD);
    S.ell(5, 13.5, 27, 2.6, 2.4, 3, wood);
    S.ell(6.3, 14.5, 27, 1.3, 1.3, 1.6, dark);
    S.ell(0, 22.5, 17.5, 4.4, 5.4, 3.8, chisel);
    S.ell(0, 27.6, 18.8, 2.1, 1.6, 1.6, dark);
    for (const sx of [-1, 1]) {
      S.ell(sx * 4.6, 21.2, 22.6, 1.4, 1.4, 1.6, dark);
    }
    S.dot([5.6, 21.4, 23.4], "#ffffff");
    // 鮭（口にくわえて横向き）
    S.ell(2, 25.5, 12.5, 12, 3.4, 4, side, (x, y, z) => z > 14.6 ? back : z > 12.6 ? (((x + 20) | 0) % 4 === 0 ? back : side) : z > 10.8 ? pink : belly);
    S.plate([-9, 25.5, 12.5], [-1, 0, 0], [0, 0, 1], [[0, -1], [6, -5 + flap], [4.6, 0.3 + flap * 0.6], [0, 1.4]], 1.6, fin);
    S.plate([-9, 25.5, 12.5], [-1, 0, 0], [0, 0, 1], [[0, -1], [4.6, 0.3 + flap * 0.6], [6, 5 + flap], [0, 1.4]], 1.6, fin);
    S.plate([4, 25.5, 9], [1, 0, 0], [0, 0, -1], [[-2, 0], [3, 0], [3.6, 3]], 1.4, fin);
    S.ell(11, 27.8, 13.6, 1.2, 1.2, 1.2, dark);
    S.dot([11.4, 29, 14.2], "#ffffff");
    // 上あごと牙
    S.ell(0, 23, 16.6, 3.2, 4.4, 2, wood);
    S.dot([3.2, 26.4, 15.6], "#fff4e0");
    if (f < 12) S.spark([-4, -10, 35], f < 4 || f > 7 ? 1 : 2, "#ffe2a8");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return carved_bear_iso;
},
function(){
const balafon_iso = (() => {
  // 木の音板バラフォン　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 40.5, OY = 56, K = 0.733;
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
  const bamboo = ramp("#cda443"), node = ramp("#8a6a26"), bar = ramp("#c4702f"), barHit = ramp("#ffd98a", 0.35), grain = ramp("#a95426");
  const gourd = ramp("#e08a26"), neck = ramp("#8a4a1c"), stick = ramp("#d9a760"), head = ramp("#d0403a"), hole = flat("#3a1a14");

  function build(f, S) {
    const beat = (f / 6) | 0, step = f % 6;
    const hits = [0, 4, 2, 5, 1, 6, 3, 5];
    const hit = hits[beat % 8];
    const bx = i => -27 + i * 9;
    const half = i => 15 - i * 1.1;
    const rz = i => 23 + i * 0.5;
    const stripes = (x) => ((x + 100) % 14 < 1.6 ? node : bamboo);
    // 脚
    for (const x of [-31, 31]) {
      for (const y of [-9, 9]) S.rod([x, y * 1.15, 0], [x, y * 0.8, x > 0 ? 25 : 21], 1.9, bamboo, (a, b, c) => (c % 9 < 1.4 ? node : bamboo));
      S.rod([x, -10, 5], [x, 10, 5], 1.2, node);
    }
    // 瓢箪の共鳴器
    for (let i = 0; i < 7; i++) {
      const rang = hit === i && step < 5;
      const sh = rang ? [1.4, -1.4, 1.2, -1, 0][step] : 0;
      const r = 5.4 - i * 0.3, x = bx(i) + sh, y = 5 - i * 0.3;
      S.cyl(x, y, 13, 21, 1.6, 1.6, neck);
      S.ell(x, y, 9.5, r, r, r * 1.15, gourd);
      S.dot([x - 1.5, y + r, 11.5], "#ffe9a8");
      if (rang) for (const d of [-3, 0, 3]) S.dot([x + d, y + 2, 9.5 - r * 1.15 - 2 - (d ? 0 : 1)], "#ffd673");
    }
    // 竹枠
    for (const s of [-1, 1]) S.rod([-33, s * 9, 20], [33, s * 7, 23.5], 1.6, bamboo, (a, b, c) => stripes(c));
    // 木の音板
    for (let i = 0; i < 7; i++) {
      const down = hit === i && step < 2 ? 1.2 : 0;
      const x = bx(i), h = half(i), z = rz(i) - down;
      const on = hit === i && step < 3;
      S.box(x, 0, z, 3.6, h, 1.6, bar, (a, b, c, nx, ny, nz) => on ? barHit : nz > 0.5 && ((b + i * 5 + a * 0.3 + 60) % 7 < 1) ? grain : bar);
      S.ell(x, h - 3, z + 1.7, 1.1, 1.1, 0.7, hole);
      S.ell(x, 3 - h, z + 1.7, 1.1, 1.1, 0.7, hole);
    }
    // 撥
    const lift = [0, 3, 8, 11, 9, 4][step];
    const cur = beat % 2;
    const mallet = (i, up, sgn, y) => {
      const x = bx(i), z = rz(i) + 4 + up;
      S.rod([x, y, z], [x + sgn * 7, y + 10, z + 13], 1, stick);
      S.ell(x, y, z, 3, 3, 3, head);
    };
    mallet(hits[(cur ? beat + 1 : beat) % 8], cur ? 11 - lift * 0.7 : lift, -1, -2);
    mallet(hits[(cur ? beat : beat + 1) % 8], cur ? lift : 11 - lift * 0.7, 1, 3);
    if (step < 3) {
      const x = bx(hit), z = rz(hit) + 4 + step;
      for (const s of [-1, 1]) S.line([x + s * 5, -s * 3, z], [x + s * 8, -s * 5, z + 3], "#ffc94a");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return balafon_iso;
},
function(){
const nyckelharpa_iso = (() => {
  // 鍵盤擦弦ニッケルハルパ　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 36.5, OY = 55.5, K = 0.868;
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

  const N = 48, EDGE = 4;
  const wood = ramp("#d0893c"), rib = ramp("#8a4a22"), dark = ramp("#5a321e"), key = ramp("#c89050"), keyDown = ramp("#ffdc98", 0.35);
  const red = ramp("#b83844"), pale = ramp("#f0d8a0"), hole = flat("#2e1710"), hair = ramp("#f4ead2", 0.3);

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const O = [0, 25, 10], U = [0, -0.986, 0.165], V = [1, 0, 0], W = [0, 0.165, 0.986];
    const at = (a, b, h) => [O[0] + V[0] * b + W[0] * h, O[1] + U[1] * a + W[1] * h, O[2] + U[2] * a + W[2] * h];
    const body = (pts, mat) => S.plate(O, U, V, pts, 7, mat, (a, b, c, nx, ny, nz) => nz > 0.5 ? (Math.abs(b) > 9.6 ? rib : mat) : rib);
    const rod = (a0, b0, h0, a1, b1, h1, r, mat) => S.rod(at(a0, b0, h0), at(a1, b1, h1), r, mat);
    // 肩掛けの帯
    const strap = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, s = Math.sin(u * Math.PI);
      strap.push(at(2 + u * 55, -5 - s * 9, -1 + s * 12));
    }
    S.path(strap, 1.3, red);
    // 胴（下のふくらみ・くびれ・上のふくらみ）
    body([[0, -6], [4, -11], [13, -11], [16, -7], [16, 7], [13, 11], [4, 11], [0, 6]], wood);
    body([[14, -7], [22, -7], [22, 7], [14, 7]], wood);
    body([[20, -7], [24, -9.5], [30, -8], [33, -4], [33, 4], [30, 8], [24, 9.5], [20, 7]], wood);
    // 響孔と駒
    for (const s of [-1, 1]) rod(10, s * 7, 3.6, 18, s * 5.4, 3.6, 0.9, hole);
    rod(14, -4.5, 4.2, 14, 4.5, 4.2, 1.1, pale);
    // 緒止め
    rod(3, -3.5, 4.2, 3, 3.5, 4.2, 1.3, dark);
    rod(3, 0, 4.2, 10, 0, 4.2, 0.9, dark);
    // 棹と鍵箱
    S.plate(at(0, 0, 0), U, V, [[30, -3], [54, -3], [54, 3], [30, 3]], 5, dark);
    S.plate(at(0, 0, 0), U, V, [[27, 2], [50, 2], [50, 7], [27, 7]], 5.6, wood);
    // 木の鍵
    for (let i = 0; i < 6; i++) {
      const down = ((f / 4) | 0) % 6 === (i * 5) % 6;
      const a = 29 + i * 3.9, e = down ? 9.6 : 13.4;
      rod(a, 6, 0, a, e, 0, 1.25, down ? keyDown : key);
      S.ell(...at(a, e, 0), 1.6, 1.6, 1.6, down ? keyDown : key);
    }
    // 糸倉の渦巻きと糸巻き
    rod(52, 0, 0, 59, 0, 1, 2.6, wood);
    S.ell(...at(60.5, 0, 2), 4.6, 4.6, 4.6, wood, (x, y, z) => Math.abs(Math.hypot(y - at(60.5, 0, 2)[1], z - at(60.5, 0, 2)[2]) - 2.2) < 0.7 ? rib : wood);
    for (const [a, s] of [[54, -1], [57, 1], [51, -1]]) {
      rod(a, s * 2, 1, a, s * 8, 1, 1.1, dark);
      S.ell(...at(a, s * 8.4, 1), 1.7, 1.7, 1.7, dark);
    }
    // 弦
    for (const b of [-2.4, 0, 2.4]) S.wire(at(5, b, 5), at(54, b * 0.6, 3.4), "#f4ead2", 0.6);
    // 短い弓
    const slide = 7 * Math.sin(ph * 4);
    rod(21, -13 + slide, 8.6, 21, 17 + slide, 8.6, 0.8, hair);
    S.path([at(21, -13 + slide, 8.6), at(23.6, 2 + slide, 12), at(21, 17 + slide, 9.6)], 1.1, dark);
    rod(21, 14 + slide, 9, 21, 19 + slide, 9, 1.8, rib);
    // 流れる音符
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % N) / N;
      if (u < 0.85) S.icon([-4 - u * 10 + Math.sin(u * 7) * 2, 14 + u * 8, 30 + u * 22], ["..##.", "..#.#", "..#..", "..#..", "###..", "##..."], ["#4fa6ee", "#f0689c", "#f8b830"][i]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nyckelharpa_iso;
},
function(){
const kagura_suzu_iso = (() => {
  // 神楽鈴　12fps・36コマ（アイソメトリック立体）
  const size = 80;
  const OX = 39.5, OY = 59.5, K = 0.647;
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

  const N = 36, EDGE = 5;
  const gold = ramp("#f0b42c", 0.6), goldD = ramp("#c4861a", 0.55), slit = flat("#4a2a08"), shaft = ramp("#b8542e");
  const cloth = ["#48a050", "#e8b420", "#dc3440", "#e4e6f0", "#7446b4"].map(h => ramp(h));

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const shake = 3 * Math.sin(ph * 3) * (f < 24 ? 1 : 0.35);
    const sx = z => shake * Math.max(0, z - 26) / 34;
    // 五色の布（床へ広がる）
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 4 + (i - 2) * 0.86;
      const c = Math.cos(a), s = Math.sin(a);
      let prev = null;
      for (let j = 0; j <= 8; j++) {
        const u = j / 8;
        const sw = Math.sin(ph * 3 - u * 4 + i) * 3.4 * u;
        const r = 3 + 24 * Math.pow(u, 0.85);
        const p = [c * r - s * sw, s * r + c * sw, 27 - 25 * Math.pow(u, 0.75) + Math.sin(u * 7 - ph * 3 + i) * 1.3 * u];
        if (prev) {
          const d = [p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]], L = Math.hypot(d[0], d[1], d[2]);
          const w0 = 2 + (j - 1) / 8 * 3, w1 = 2 + u * 3;
          S.plate(prev, d, [-s, c, 0], [[0, -w0], [L + 0.7, -w1], [L + 0.7, w1], [0, w0]], 1, cloth[i]);
        }
        prev = p;
      }
    }
    // 柄
    S.rod([0, 0, 24], [sx(72), -sx(72), 72], 2.2, shaft);
    S.cyl(0, 0, 25, 31, 4.2, 4.2, gold, (x, y, z) => z > 29.6 || z < 26.4 ? goldD : gold);
    S.ell(sx(74), -sx(74), 74, 3.4, 3.4, 3.6, gold);
    // 三段の輪と小鈴
    const tiers = [[66, 6.5, 3], [50, 11, 5], [33, 16.5, 7]];
    tiers.forEach(([z, R, n], t) => {
      const ox = sx(z), oy = -sx(z);
      const ring = [];
      for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI * 2; ring.push([ox + Math.cos(a) * R, oy + Math.sin(a) * R, z]); }
      for (let k = 0; k < 20; k++) S.rod(ring[k], ring[k + 1], 0.9, goldD);
      for (const a of [0.785, 3.927]) S.rod([ox, oy, z], [ox + Math.cos(a) * R, oy + Math.sin(a) * R, z], 0.8, goldD);
      for (let k = 0; k < n; k++) {
        const a = k / n * Math.PI * 2 + t * 0.4 + 0.2;
        const jig = f < 24 && (f + k + t) % 4 >= 2 ? 1 : 0;
        const x = ox + Math.cos(a) * R, y = oy + Math.sin(a) * R, bz = z - 2.8 - jig;
        S.ell(x, y, bz, 2.7, 2.7, 2.9, gold);
        S.line([x + 1, y + 1.6, bz - 1.4], [x - 0.2, y + 2.8, bz - 1.4], "#4a2a08");
        S.dot([x, y + 2, bz + 2], "#fff6c0");
      }
    });
    const spots = [[-4, 26, 36], [16, -10, 56], [-8, 10, 72], [22, -18, 36], [2, -16, 72], [-10, 18, 56]];
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 6) % 36;
      if (t < 9) S.spark(spots[k], t < 3 || t > 5 ? 1 : 3, "#ffd54a");
    }
    if (f < 24 && f % 8 < 4) {
      for (const s of [-1, 1]) {
        S.line([s * 15, -s * 15, 60], [s * 18, -s * 18, 62], "#e8aa26");
        S.line([s * 17, -s * 17, 52], [s * 21, -s * 21, 52], "#e8aa26");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kagura_suzu_iso;
},
function(){
const cuica_iso = (() => {
  // 鳴き太鼓クイーカ　12fps・36コマ（アイソメトリック立体）
  const size = 80;
  const OX = 42, OY = 53, K = 0.825;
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

  const N = 36, EDGE = 5;
  const steel = ramp("#9aa9c4"), steelHi = ramp("#dfeaf8", 0.35), steelD = ramp("#6f7d9c"), skin = ramp("#e9c590"), inner = ramp("#3a2c40", 0.4);
  const skinD = ramp("#b8885a"), knot = ramp("#6a4428"), bamboo = ramp("#d8a04c"), gold = ramp("#e8b84a");
  const glove = ramp("#e8ecf8", 0.4), sleeve = ramp("#2f70b4"), flesh = ramp("#eaa878");

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const rub = 4 * Math.sin(ph * 3);
    const shk = Math.abs(rub) < 3 ? (f % 2 ? 0.8 : -0.8) : 0;
    const R = 15, cz = 24;
    // 脚
    for (const y of [-9, 7]) for (const x of [-10, 10]) S.rod([x, y, 0], [x * 0.55, y, 13], 1.5, steelD);
    // 銀色の胴
    const wave = (f % 6) / 6;
    S.rod([shk, -16, cz], [shk, 10, cz], R, steel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x, y);
        if (d > 12.4) return steelHi;
        if (d > 11) return steelD;
        const r = 3 + wave * 7;
        if (d < 2.4) return knot;
        if (Math.abs(d - r) < 0.8) return skin;
        return d < 9.6 ? (x + y < 0 ? skin : skinD) : inner;
      }
      return z < 2.4 || z > 23.6 ? steelHi : (z > 6 && z < 8) || (z > 18 && z < 20) ? steelD : Math.abs(x + 5) < 1.6 && y > 0 ? steelHi : steel;
    });
    // 皮の締め金具
    for (const a of [0.35, 1.5708, 2.8]) {
      const x = Math.cos(a) * (R + 0.6) + shk, z = cz + Math.sin(a) * (R + 0.6);
      S.rod([x, -2, z], [x, 9.6, z], 1.1, steelHi);
      S.ell(x, -2, z, 2, 2, 2, gold);
    }
    // 内側の細い棒とこする手
    const P = u => [shk * (1 - u), 10 + u * 27, cz - u * 13];
    S.rod(P(0), P(1), 1.2, bamboo);
    const u = 0.66 - rub * 0.04, h = P(u);
    S.ell(h[0], h[1], h[2], 4.4, 5, 4.2, glove);
    S.ell(h[0] + 3.2, h[1] - 1, h[2] + 1.6, 2.2, 3, 2, glove);
    S.rod([h[0] + 1, h[1] + 1, h[2] - 3], [h[0] + 6, h[1] + 3, h[2] - 8], 2.6, flesh);
    S.rod([h[0] + 5, h[1] + 2.6, h[2] - 7], [h[0] + 11, h[1] + 5, h[2] - 12], 3.6, sleeve);
    // 曲線の音
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 12) % 36) / 36;
      if (t >= 0.82) continue;
      const bx = -6 + i * 8 + t * 4, by = 4 - i * 8, bz = 44 + t * 11 - (i === 1 ? 0 : 3);
      let prev = null;
      for (let k = 0; k <= 8; k++) {
        const p = [bx + k * 0.7, by - k * 0.7, bz + Math.sin(k * 0.85 + ph * 3) * 2.6 + k * 0.1];
        if (prev) S.wire(prev, p, ["#f0689c", "#48b0ee", "#f8b830"][i], 80);
        prev = p;
      }
    }
    if (Math.abs(rub) < 3) {
      S.line([h[0] - 4, h[1] + 3, h[2] + 5], [h[0] - 6, h[1] + 5, h[2] + 8], "#ffc94a");
      S.line([h[0] - 6, h[1] + 2, h[2] + 1], [h[0] - 9, h[1] + 4, h[2] + 2], "#ffc94a");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cuica_iso;
},
function(){
const climbing_monkey_iso = (() => {
  // 紐のぼり猿のおもちゃ　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 38, OY = 59, K = 0.733;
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

  const N = 48, EDGE = 4;
  const fur = ramp("#a0582a"), furD = ramp("#73391c"), face = ramp("#f0c898", 0.4), bar = ramp("#bd8040"), rope = ramp("#e8cf98", 0.45);
  const bell = ramp("#f2bc30", 0.55), red = ramp("#d8333c"), blue = ramp("#2f70b4"), eye = flat("#1c1020"), white = flat("#ffffff"), mouth = flat("#8a3030");

  function build(f, S) {
    const up = f < 36;
    const step = (f / 6) | 0;
    const cyc = up ? step % 2 : 0;
    const y16 = up ? 45 - step * 4 - (f % 6 > 2 ? 2 : 0) : 21 + Math.round(24 * Math.pow((f - 36 + 1) / 12, 1.6));
    const ring = f >= 30 && f < 42;
    const swing = ring ? [2, -2][((f / 2) | 0) % 2] : 0;
    const mz = 54 - y16;
    // 台座と支柱つきの上の棒
    S.box(0, -3, -2.5, 22, 11, 2, bar, (x, y, z) => ((y + 50) % 6 < 1 ? furD : bar));
    for (const x of [-19, 19]) S.cyl(x, -5, 0, 57, 2.2, 2.2, bar);
    S.rod([-21, -1, 55], [21, -1, 55], 2.8, bar, (x, y, z) => (z % 11 < 1.2 ? furD : bar));
    S.rod([-19, -5, 55], [-19, -1, 55], 2.2, bar);
    S.rod([19, -5, 55], [19, -1, 55], 2.2, bar);
    // 二本の紐と引き玉
    const lx = z => -5 - (53 - z) * 0.13, rx = z => 5 + (53 - z) * 0.13;
    for (const fx of [lx, rx]) {
      for (let k = 0; k < 12; k++) {
        const a = 55 - k * 4.4, b = a - 4.4;
        S.rod([fx(a), 2.6, a], [fx(b), 2.6, b], 0.9, k % 2 ? rope : bar);
      }
    }
    S.ell(lx(3), 2.6, 3, 3.4, 3.4, 3.4, red);
    S.ell(rx(3), 2.6, 3, 3.4, 3.4, 3.4, blue);
    // 鈴
    const bx = 13 + swing;
    S.ell(bx, 0.5, 49, 4.4, 4.4, 4.2, bell);
    S.cyl(bx, 0.5, 43.6, 46.4, 5.4, 4.6, bell);
    S.ell(bx, 0.5, 43, 1.4, 1.4, 1.6, furD);
    S.dot([bx - 1, 4.5, 50.5], "#ffffff");
    if (ring) {
      for (const [a, b] of [[7, 8], [8, 3], [-7, 8]]) S.line([bx + a, -a * 0.5, 44 + b], [bx + a * 1.5, -a * 0.8, 44 + b * 1.25], "#f2bc30");
    }
    // 尾
    const tail = [];
    for (let i = 0; i <= 9; i++) {
      const a = i * 0.55;
      tail.push([3 + Math.sin(a) * (7 - i * 0.4) + i * 0.3, -3 - i * 0.2, mz - 6 - 3 * Math.sin(i * 0.35) + (1 - Math.cos(a)) * (3.6 - i * 0.2)]);
    }
    S.path(tail, 1.2, furD);
    // 手足
    const limb = (s, sz, hz) => {
      const hx = (s < 0 ? lx : rx)(hz);
      const elbow = [s * 11.5, 4, (sz + hz) / 2 - 1];
      S.rod([s * 4, 4, sz], elbow, 2.2, fur);
      S.rod(elbow, [hx, 4.6, hz], 2, fur);
      S.ell(elbow[0], elbow[1], elbow[2], 2.2, 2.2, 2.2, fur);
      S.ell(hx, 4.8, hz, 2.6, 2.6, 2.4, face);
    };
    const a = cyc ? 0 : 5;
    const zc = v => Math.max(5, Math.min(50, v));
    limb(-1, mz + 4, zc(mz + 16 - a));
    limb(1, mz + 4, zc(mz + 11 + a));
    limb(-1, mz - 4, zc(mz - 8 + a));
    limb(1, mz - 4, zc(mz - 3 - a));
    // 胴と腹
    S.ell(0, 4, mz, 5.8, 5, 7.6, fur, (x, y, z) => (y > 6.6 && Math.hypot(x, (z - mz + 2) * 0.8) < 4.2 ? face : fur));
    // 頭
    const hz = mz + 12;
    for (const s of [-1, 1]) {
      S.ell(s * 8, 4.5, hz + 0.5, 2.8, 2, 3.2, fur, (x, y, z) => (Math.hypot(x - s * 8.4, z - hz - 0.5) < 1.7 && y > 5 ? face : fur));
    }
    S.ell(0, 5, hz, 7.6, 6.4, 6.8, fur, (x, y, z) => {
      if (y < 7) return fur;
      const dz = z - hz;
      if (Math.hypot(Math.abs(x) - 2.5, dz - 0.6) < 3.1 || Math.hypot(x * 0.75, dz + 2.6) < 3.6) return face;
      return fur;
    });
    for (const s of [-1, 1]) {
      const p = [s * 2.6, 11.6, hz + 1];
      if (up) { S.dot(p, "#1c1020"); S.dot(p, "#1c1020", 0, 1); S.dot(p, "#1c1020", -1, 0); S.dot(p, "#ffffff", -1, -1); S.dot(p, "#1c1020", 0, -1); }
      else { S.dot(p, "#1c1020"); S.dot(p, "#1c1020", -1, 1); S.dot(p, "#1c1020", 1, 1); }
    }
    for (const x of [-1.4, 0, 1.4]) S.dot([x, 11.6, hz - 3.4], "#8a3030");
    S.dot([0, 11.8, hz - 1.6], "#8a5030");
    if (!up && f < 45) for (const x of [-10, 10]) S.line([x, -x * 0.3, mz + 18], [x, -x * 0.3, mz + 25], "#7a94c8");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return climbing_monkey_iso;
},
function(){
const play_vegetables_iso = (() => {
  // 切れるままごと野菜　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 41.5, OY = 49, K = 0.68;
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
  const radishC = ramp("#eef0f6", 0.36), shadeC = ramp("#c8cce0", 0.4), cut = ramp("#f4e2b8", 0.35), velcro = ramp("#5cb844");
  const berry = ramp("#e4303c"), seed = flat("#ffe06a"), leaf = ramp("#4aa83c"), vein = ramp("#b0e070", 0.4);
  const board = ramp("#e8bc6c", 0.45), boardD = ramp("#b47c38"), blade = ramp("#f0c478", 0.4), handle = ramp("#8a4a22"), edge = ramp("#ffe8b8", 0.3);

  function build(f, S) {
    let ky, gap;
    if (f < 10) { ky = 0; gap = 0; }
    else if (f < 14) { ky = [6, 14, 22, 26][f - 10]; gap = f === 13 ? 1 : 0; }
    else if (f < 20) { ky = 26; gap = [3, 5, 6, 5, 5, 5][f - 14]; }
    else if (f < 28) { ky = 26 - (f - 19) * 3; gap = 5; }
    else if (f < 36) { ky = 0; gap = 5; }
    else if (f < 41) { ky = 0; gap = [4, 3, 1, 0, 0][f - 36]; }
    else { ky = 0; gap = 0; }
    // まな板
    S.box(0, 3, 2, 29, 19, 2.6, boardD, (x, y, z, nx, ny, nz) => nz > 0.5 ? (((y + 40) % 7 < 1 && (x + 80) % 17 < 12) ? boardD : board) : boardD);
    // 大根（二つに割れる）
    const cz = 12, o = gap;
    const face = s => (x, y, z, nx, ny, nz) => {
      const atCut = s < 0 ? z > 14.9 : z < 0.1;
      if (atCut && Math.abs(nz) > 0.5) return Math.abs(x) < 2 ? velcro : Math.hypot(x, y) < 5.4 ? cut : radishC;
      return (z % 6 < 0.9 && x * 0.7 + y > 1) ? shadeC : radishC;
    };
    S.rod([-16 - o, 0, cz], [-o - 0.2, 0, cz], 7.4, radishC, face(-1), 7.6);
    S.rod([-23 - o, 0, cz - 2], [-16 - o, 0, cz], 2, radishC, null, 7.4);
    S.ell(-23 - o, 0, cz - 2, 2, 2, 2, radishC);
    S.rod([o + 0.2, 0, cz], [15 + o, 0, cz], 7.6, radishC, face(1), 7);
    S.ell(15 + o, 0, cz, 3.6, 7, 7, radishC);
    // 葉
    for (const [ex, ey, ez] of [[27, -7, 20], [30, 2, 13], [26, 9, 7]]) {
      S.rod([17 + o, 0, cz], [ex + o - 2, ey, ez], 1.2, leaf);
      S.ell(ex + o, ey, ez, 4.6, 3.6, 3.2, leaf, (x, y, z) => (Math.abs((y - ey) - (z - ez) * 0.3) < 0.7 ? vein : leaf));
    }
    // 苺
    const sx = -12, sy = 14;
    S.cyl(sx, sy, 4.6, 14, 2, 7, berry, (x, y, z) => (((z * 0.9) | 0) % 3 === 0 && ((Math.atan2(y - sy, x - sx) * 6 + z + 40) | 0) % 4 === 0) ? seed : berry);
    S.ell(sx, sy, 14, 7, 7, 3.8, berry, (x, y, z) => ((((x - sx) * 0.55 + 20) | 0) % 3 === 0 && (((y - sy) * 0.55 + 20) | 0) % 3 === 0) ? seed : berry);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566 + 0.5;
      S.rod([sx, sy, 17.8], [sx + Math.cos(a) * 5.6, sy + Math.sin(a) * 5.6, 17], 1.3, leaf, null, 0.5);
    }
    S.rod([sx, sy, 17.6], [sx + 0.5, sy - 0.5, 21.6], 1, leaf);
    // 木の包丁
    const z0 = 32 - ky;
    S.xpr(-0.6, 2, [[-9, z0], [8, z0], [11, z0 + 5], [11, z0 + 9], [-9, z0 + 9]], blade);
    S.rod([0.7, -9, z0 + 0.4], [0.7, 8, z0 + 0.4], 0.9, edge);
    S.rod([0.7, -9, z0 + 7], [0.7, -20, z0 + 8], 2.6, handle);
    S.ell(0.7, -20, z0 + 8, 2.8, 2.8, 2.8, handle);
    S.line([2.2, -4, z0 + 4], [2.2, 6, z0 + 4], "#c89450");
    if (f >= 13 && f < 17) {
      for (const s of [-1, 1]) {
        S.line([s * 9, 8, 22], [s * 13, 9, 27], "#ffb02e");
        S.line([s * 11, 9, 18], [s * 17, 10, 19], "#ffb02e");
      }
    }
    if (f >= 39 && f < 45) S.spark([1, 2, 24], f < 41 || f > 43 ? 2 : 4, "#ffd54a");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_vegetables_iso;
},
function(){
const paper_dollset_iso = (() => {
  // 紙の着せ替え人形　12fps・60コマ（アイソメトリック立体）
  const size = 80;
  const OX = 35.5, OY = 59.5, K = 0.857;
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

  const N = 60, EDGE = 3;
  const card = ramp("#fbf4e6", 0.3), stand = ramp("#d9c8a4"), skin = ramp("#ffd8b4", 0.35), hair = ramp("#88482a"), hairHi = ramp("#c07c46");
  const white = ramp("#ffffff", 0.3), shoe = ramp("#c22c3c"), eye = flat("#3a1c14"), blush = flat("#ff8a8a"), lip = flat("#c2404c");
  const DRESS = ["#e0407a", "#2f80cc", "#4ea044"].map(h => ramp(h));
  const hem = ramp("#ffd0de", 0.3), stripe = ramp("#c4ecff", 0.3), dot = ramp("#fff09a", 0.3), pants = ramp("#4a4a78"), gold = ramp("#ffd54a");

  function build(f, S) {
    const k = (f / 20) | 0, t = f % 20;
    const facing = [1, 0, 0], upv = [0, 0, 1];
    // 板は x（横）と z（高さ）の面。y が手前方向
    const slab = (x, y, z, pts, th, mat, pat) => S.plate([x, y, z], facing, upv, pts, th, mat, pat);
    const oval = (cx, cy, rx, ry, n) => {
      const p = [];
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      return p;
    };
    // 台
    S.box(2, 0, 1.6, 21, 9, 2, stand, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y) < 1.4 && Math.abs(x) < 15 ? hair : stand));
    // 台紙の型（白いふち）
    slab(0, -1, 0, oval(0, 46, 13, 12.5, 16), 1.6, card);
    for (const s of [-1, 1]) slab(0, -1, 0, [[0, 35], [s * 8, 35], [s * 15, 19], [s * 11, 16]], 1.6, card);
    slab(0, -1, 0, [[-8, 24], [8, 24], [8, 35], [-8, 35]], 1.6, card);
    slab(0, -1, 0, [[-8, 2], [8, 2], [8, 26], [-8, 26]], 1.6, card);
    // 体
    for (const s of [-1, 1]) {
      S.rod([s * 5, 0.4, 32], [s * 11, 0.4, 20], 1.9, skin);
      S.rod([s * 3, 0.4, 20], [s * 4, 0.4, 6], 2.1, skin);
      S.ell(s * 4.4, 1, 5.4, 3.4, 2.4, 2.4, shoe);
    }
    slab(0, 0.4, 0, [[-5, 20], [5, 20], [5, 34], [-5, 34]], 1.6, white);
    // 髪と顔
    slab(0, 0.8, 0, oval(0, 46.5, 11.4, 11, 16), 1.8, hair, (a, b) => (b > 52 && Math.abs(a + b - 52) < 1.2 ? hairHi : hair));
    for (const s of [-1, 1]) slab(0, 0.8, 0, oval(s * 9.6, 39.5, 3.2, 5, 10), 1.8, hair);
    const blink = f % 30 > 27;
    slab(0, 2.2, 0, oval(0, 43, 8.6, 8.2, 18), 1.4, skin, (a, b) => {
      if (b > 47 + Math.abs(a + 1) * 0.12 - (a > 2 && a < 7 ? 0 : 1.2) || b > 49) return b > 48.4 && Math.abs(a - b + 52) < 1.2 ? hairHi : hair;
      const ax = Math.abs(Math.abs(a) - 3.6);
      if (ax < 1.3 && (blink ? Math.abs(b - 42.6) < 0.8 : Math.abs(b - 43.2) < 2.1)) return !blink && b > 44 && a % 3.6 < 0 ? card : eye;
      if (Math.hypot(Math.abs(a) - 5.8, (b - 39.6) * 1.4) < 1.8) return blush;
      if (Math.abs(a) < 1.8 && Math.abs(b - 38.4) < 0.8) return lip;
      return skin;
    });
    // 服
    const cloth = (j, x, y, z, sq) => {
      const c = DRESS[j];
      const p = list => list.map(q => [q[0] * sq, q[1]]);
      const tabs = [[-8, 34], [8, 34], [-11, 18], [11, 18]];
      for (const [a, b] of tabs) slab(x, y - 0.4, z, p([[a - 2.4, b - 2], [a + 2.4, b - 2], [a + 2.4, b + 2], [a - 2.4, b + 2]]), 0.8, card);
      if (j === 0) {
        slab(x, y, z, p([[-5, 25], [5, 25], [6, 36], [-6, 36]]), 1.4, c, (a, b) => (b > 34.4 && Math.abs(a) < 2.4 * sq ? skin : c));
        for (const s of [-1, 1]) slab(x, y, z, p([[s * 4, 36], [s * 6.4, 36], [s * 9.6, 30], [s * 5, 28]]), 1.4, c);
        slab(x, y, z, p([[-5, 26], [5, 26], [12, 12], [-12, 12]]), 1.4, c, (a, b) => (b > 23.6 || (b < 15.6 && b > 14 && ((a + 40) % 4) < 2)) ? hem : c);
      } else if (j === 1) {
        const knit = (a, b) => (b % 4 < 1.3 ? stripe : Math.abs(a) < 1 && b % 4 > 2 ? gold : c);
        slab(x, y, z, p([[-6, 22], [6, 22], [6, 36], [-6, 36]]), 1.4, c, knit);
        for (const s of [-1, 1]) {
          slab(x, y, z, p([[s * 5, 36], [s * 6.4, 36], [s * 11.4, 25], [s * 7, 23]]), 1.4, c, knit);
          slab(x, y, z, p([[0, 23], [s * 7, 23], [s * 8.4, 11], [s * 2, 11], [0, 18]].filter((q, i) => i !== 4)), 1.4, pants);
        }
      } else {
        slab(x, y, z, p([[-7, 36], [7, 36], [8, 25], [-8, 25]]), 1.4, c, (a, b) => (b > 36 - (2.4 - Math.abs(a)) * 1.4 && Math.abs(a) < 2.4 ? skin : Math.hypot(a, b - 29) < 1.8 ? white : c));
        slab(x, y, z, p([[-8, 25.4], [8, 25.4], [11, 12], [-11, 12]]), 1.4, c, (a, b) => {
          if (b > 23 && b < 25.4) return gold;
          return b < 22 && ((a + b + 60) % 7) < 1.8 && ((a - b + 60) % 7) < 1.8 ? dot : c;
        });
      }
    };
    const prev = (k + 2) % 3;
    cloth(t < 9 ? prev : k, 0, 3.6, 0, 1);
    if (t < 9) {
      const u = t / 9;
      cloth(k, 29 * (1 - u), 5 + Math.sin(u * Math.PI) * 4, Math.sin(u * Math.PI) * 14, 0.55 + 0.45 * Math.abs(Math.cos(u * Math.PI * 2)));
    }
    // 次の服の札
    slab(25, -2, 0, [[-9, 3], [9, 3], [9, 33], [-9, 33]], 1.6, stand);
    cloth((k + 1) % 3, 25, 0, 4, 0.62);
    if (t >= 9 && t < 15) {
      S.spark([-16, 4, 30], t < 11 ? 3 : 2, "#ffd54a");
      S.spark([14, 4, 14], t < 11 ? 2 : 3, "#ffd54a");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return paper_dollset_iso;
},
function(){
const button_spinner_iso = (() => {
  // ぶんぶんゴマ　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 40, OY = 58, K = 0.892;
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
  const HUE = ["#e0384c", "#f4b028", "#30a86c", "#3078d8"].map(h => ramp(h));
  const rim = ramp("#b464b8"), rimHi = ramp("#f0b0e8", 0.35), hole = ramp("#3a2040", 0.4), spark = ramp("#fff0c0", 0.3);
  const wood = ramp("#cc8a44"), woodD = ramp("#8a4c20");

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const speed = Math.abs(Math.sin(ph * 2));
    const half = 32 - (1 - pull) * 3;
    const ang = -Math.cos(ph * 2) * 9;
    const cz = 20, R = 16;
    const blur = speed > 0.75;
    // 円盤（軸は紐の向き）
    S.rod([-2.6, 0, cz], [2.6, 0, cz], R, rim, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) < 0.5) return (Math.atan2(y, x) * 8 + 40) % 2 < 0.25 ? rimHi : rim;
      const d = Math.hypot(x, y) / R;
      if (d > 0.84) return rim;
      if (d > 0.74) return rimHi;
      let a = Math.atan2(y, x) + ang;
      const c = Math.cos(blur ? 0.785 : -ang), s = Math.sin(blur ? 0.785 : -ang);
      for (const [hx, hy] of [[-4.4, -4.4], [4.4, -4.4], [-4.4, 4.4], [4.4, 4.4]]) {
        if (Math.hypot(x - (hx * c - hy * s), y - (hx * s + hy * c)) < 2.3) return hole;
      }
      if (blur) {
        if (Math.floor((a + d * 3) * 3 + 90) % 5 === 0) return spark;
        return HUE[(Math.floor(d * 9 + f) + 8) % 4];
      }
      a = ((a % 6.2832) + 6.2832) % 6.2832;
      return HUE[Math.floor(a / 1.5708) % 4];
    });
    // 紐の輪
    for (const s of [-1, 1]) {
      const twist = 1 - pull;
      for (const o of [-1, 1]) {
        let prev = null;
        for (let i = 0; i <= 18; i++) {
          const u = i / 18, sw = Math.sin(u * Math.PI);
          const r = o * (1.6 + 4.4 * (1 - u));
          const w = u * 16 + ph * 4;
          const p = [s * (2.8 + (half - 2.8) * u), Math.sin(w) * 2.6 * twist * sw * o, cz + r + Math.sin(w) * 2.6 * twist * sw * o];
          if (prev) S.rod(prev, p, 0.8, o > 0 ? spark : wood);
          prev = p;
        }
      }
    }
    // 取っ手
    for (const s of [-1, 1]) {
      const x = s * half;
      S.rod([x, 0, cz - 10], [x, 0, cz + 10], 2.8, wood, (a, b, c) => (c % 7 < 1 ? woodD : wood));
      S.ell(x, 0, cz - 10.6, 3.3, 3.3, 2.6, woodD);
      S.ell(x, 0, cz + 10.6, 3.3, 3.3, 2.6, woodD);
    }
    // 回転の弧
    if (speed > 0.6) {
      for (const a0 of [2.2, 5.3, 0.6, 3.9]) {
        let prev = null;
        for (let i = 0; i < 6; i++) {
          const a = a0 + i * 0.11 + ph * 3;
          const p = [4, Math.cos(a) * (R + 4), cz + Math.sin(a) * (R + 4)];
          if (prev) S.line(prev, p, i < 3 ? "#8cc0f0" : "#4c80d0");
          prev = p;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return button_spinner_iso;
},
function(){
const catcher_gear_iso = (() => {
  // 捕手のマスクとミット　12fps・36コマ（アイソメトリック立体）
  const size = 80;
  const OX = 37.5, OY = 59, K = 0.776;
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

  const N = 36, EDGE = 5;
  const lea = ramp("#b05a26"), leaD = ramp("#6a2e14"), leaHi = ramp("#d88038"), lace = flat("#ffd596");
  const pad = ramp("#3064b0"), padD = ramp("#1f4280"), padHi = ramp("#5090dc"), steel = ramp("#c4ccdc", 0.5), dark = ramp("#342844", 0.4), strap = ramp("#2a2438", 0.4);
  const ballC = ramp("#eef0f8", 0.36), stitch = flat("#d8343c");

  function build(f, S) {
    const hit = f >= 12 && f < 17;
    const kick = hit ? [2.4, -1.2, 1.2, 0, 0][f - 12] : 0;
    let close = 0;
    if (f >= 12 && f < 24) close = f < 14 ? 1 : f < 22 ? 2 : 1;
    // 胸当て（左奥に立てかける）
    S.plate([-17, 7, 2], [1, 0, 0], [0, -0.25, 1],
      [[-14, 6], [-9, 0], [9, 0], [14, 6], [12, 26], [8, 30], [-8, 30], [-12, 26]], 4.6, pad,
      (a, b) => (b > 24 && Math.abs(a) < 3 + (b - 24) * 0.5 ? null : b % 7 < 1.3 ? padD : b % 7 < 2.8 ? padHi : Math.abs(a) < 0.9 ? padD : pad));
    for (const s of [-1, 1]) S.path([[-17 + s * 10, 2, 28], [-17 + s * 15, 3, 19], [-17 + s * 12, 7, 12]], 1.3, strap);
    // マスク（胸当ての上）
    const mx = -15, my = 1, mz = 41;
    S.ell(mx, my, mz, 11.6, 5, 12.6, pad, (x, y, z) => (Math.hypot(x - mx, (z - mz) * 0.92) < 8.4 && y > my ? dark : pad));
    S.ell(mx, my + 4.6, mz + 8.6, 6.4, 3, 2.8, lea);
    S.ell(mx, my + 4.6, mz - 8.6, 6, 3, 3, lea);
    for (const dz of [-4.6, 0, 4.6]) S.path([[mx - 9, my + 3.4, mz + dz], [mx - 4, my + 8, mz + dz], [mx + 4, my + 8, mz + dz], [mx + 9, my + 3.4, mz + dz]], 0.8, steel);
    for (const dx of [-4, 4]) S.rod([mx + dx, my + 8.2, mz - 7], [mx + dx, my + 8.2, mz + 7], 0.8, steel);
    // ミット（手前右。面を上手前に向ける）
    const n = [0.34, 0.52, 0.78], nl = Math.hypot(...n), nn = [n[0] / nl, n[1] / nl, n[2] / nl];
    const c = [9 - kick * 0.6, 3 - kick, 17 - kick * 0.5];
    const along = (d) => [c[0] + nn[0] * d, c[1] + nn[1] * d, c[2] + nn[2] * d];
    const R = 15.5 - close * 0.6;
    S.rod([c[0] + 6, c[1] - 1, c[2] - 8], [c[0] + 12, c[1] - 3, c[2] - 14], 6, leaD);
    S.rod(along(-4.5), along(2.4), R - 1.6, lea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return (Math.atan2(y, x) * 7 + 40) % 2 < 0.5 ? leaD : lea;
      const d = Math.hypot(x, y);
      if (d > R - 3.6) return (Math.atan2(y, x) * 8 + 40) % 2 < 0.9 ? lace : leaHi;
      if (d < 7.6 - close * 2.6) return d < 4.6 - close * 2 ? leaD : lea;
      if (close === 2 && Math.abs(x + y) < 1.4) return (y % 4 + 4) % 4 < 1.4 ? lace : leaD;
      return leaHi;
    }, R);
    const ring = [];
    for (let i = 0; i <= 14; i++) {
      const a = -0.9 + i / 14 * Math.PI * 1.9;
      const u = [0.84, -0.54, 0], v = [nn[1] * u[2] - nn[2] * u[1], nn[2] * u[0] - nn[0] * u[2], nn[0] * u[1] - nn[1] * u[0]];
      ring.push([0, 1, 2].map(j => c[j] + nn[j] * 2.6 + (u[j] * Math.cos(a) + v[j] * Math.sin(a)) * (R - 2.6)));
    }
    S.path(ring, 2.6 + (close === 2 ? 0.6 : 0), lea);
    if (close === 2) {
      S.ell(c[0] - 4, c[1] + 2, c[2] + 5.6, 8, 6, 4.6, leaHi);
      S.ell(c[0] + 5, c[1] - 3, c[2] + 6, 6.4, 6.4, 4.4, lea);
      for (let i = -2; i <= 2; i++) S.dot([c[0] + 0.5 + i * 1.6, c[1] + 1 - i * 1.6, c[2] + 10.4], "#ffd596");
    }
    // 白球
    const ball = (p) => {
      S.ell(p[0], p[1], p[2], 5, 5, 5, ballC, (x, y, z) => (Math.abs(Math.abs((x - p[0]) - (y - p[1]) * 0.6) - 2.8 - (z - p[2]) * (z - p[2]) * 0.06) < 0.75 ? stitch : ballC));
    };
    const rest = along(6);
    if (f < 12) {
      const u = f / 12;
      const p = [rest[0] + (1 - u) * 14, rest[1] - (1 - u) * 12, rest[2] + (1 - u * u) * 24];
      ball(p);
      for (let i = 1; i <= 2; i++) S.line([p[0] + i * 3, p[1] - i * 2.6, p[2] + 3 + i * 3.4], [p[0] + i * 3 + 1.6, p[1] - i * 2.6 - 1.4, p[2] + 5 + i * 3.4], "#6a9ce0");
    } else if (close === 1) ball(along(4.6));
    else if (f >= 24) {
      const u = (f - 24) / 12, p = along(5.4);
      ball([p[0], p[1], p[2] + Math.sin(u * Math.PI) * 6]);
    }
    if (hit) {
      for (const [a, b] of [[-19, 4], [-12, 17], [10, 17], [20, 4]]) {
        S.line([c[0] + a * 0.7, c[1] - a * 0.7, c[2] + 8 + b], [c[0] + a, c[1] - a, c[2] + 8 + b * 1.35], "#ffb428");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return catcher_gear_iso;
}
]);
