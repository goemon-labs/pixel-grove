window.pixelBatch("5161-iso",[
function(){
const curling_broom_iso = (() => {
  // 氷を掃くブラシ　12fps・36コマ（アイソメトリック立体）
  const size = 80;
  const OX = 41, OY = 56.5, K = 0.795;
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
  const ice = ramp("#bfe6fa", 0.3), iceD = ramp("#7aaede", 0.4), shine = ramp("#f4fdff", 0.2);
  const head = ramp("#3c78d0"), headD = ramp("#2c5cac"), straw = ramp("#f0c46c", 0.45), strawD = ramp("#c89440");
  const pole = ramp("#e04844"), grip = ramp("#3a3454", 0.45), metal = ramp("#aab4d0");

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const s = Math.sin(ph * 4);
    const hy = 2 + s * 8;
    const dir = Math.cos(ph * 4) > 0 ? 1 : -1;
    // 氷の板
    S.vpr(0, 3.5, [[-24, -16], [-17, -23], [17, -23], [24, -16], [24, 18], [17, 25], [-17, 25], [-24, 18]], iceD, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 2.4 ? ice : iceD;
      if (((x - y) % 23 + 46) % 23 < 1.4 && ((x + y) % 31 + 62) % 31 < 15) return shine;
      if (Math.abs(x) < 13 && Math.abs(y - 2) < 13 && ((x + 30) % 5) < 1) return iceD;
      return ice;
    });
    // 穂先
    for (const row of [-4, 0, 4]) for (let i = 0; i < 10; i++) {
      const x = -13 + i * 2.9;
      S.rod([x, hy + row * 1.15 - dir * (2 + i % 2), 4], [x, hy + row, 9], 1.5, i % 3 === 0 ? strawD : straw);
    }
    // ブラシの台
    S.box(0, hy, 11.6, 14.6, 5, 2.6, head, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(y - hy) < 1.4 ? headD : head) : z < 10 ? shine : head));
    // 長い柄
    const foot = [1, hy, 16], tip = [15 + s * 1.5, -15 + s * 2.2, 57];
    const at = u => [foot[0] + (tip[0] - foot[0]) * u, foot[1] + (tip[1] - foot[1]) * u, foot[2] + (tip[2] - foot[2]) * u];
    S.ell(1, hy, 14.6, 3.4, 3.4, 2.8, metal);
    S.rod(foot, tip, 2, pole);
    for (const u of [0.58, 0.9]) S.rod(at(u - 0.08), at(u + 0.08), 2.8, grip);
    S.ell(tip[0], tip[1], tip[2], 2.6, 2.6, 2.6, grip);
    // 左右に散る霜の粉
    for (let i = 0; i < 22; i++) {
      const t = ((f * 3 + i * 7) % 27) / 27;
      const side = i % 2 ? 1 : -1;
      const p = [-12 + (i * 5) % 26, hy + side * (6 + t * (8 + i % 5)), 5 + Math.sin(t * Math.PI) * (3 + (i % 7) * 1.2)];
      const c = i % 3 ? "#ffffff" : "#7cc0f4";
      S.dot(p, c);
      if (t < 0.5) { S.dot(p, c, 1, 0); S.dot(p, "#5ca0e0", 0, 1); S.dot(p, c, 1, 1); }
    }
    const t = f % 18;
    if (t < 9) S.spark([-19, 14, 5], t < 3 || t > 5 ? 2 : 3, "#58b0f4");
    else S.spark([19, -10, 9], t < 12 || t > 14 ? 2 : 3, "#58b0f4");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return curling_broom_iso;
},
function(){
const rose_quartz_iso = (() => {
  // 紅水晶の原石　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 39.5, OY = 59, K = 0.985;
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

  const N = 48, EDGE = 2;
  const Q = ramp("#e890b0", 0.45), Q2 = ramp("#f4a8c0", 0.4), streak = ramp("#ffd8e4", 0.25), glint = flat("#ffffff");
  const rock = ramp("#7c6c88"), rockD = ramp("#5a4a68");

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const glow = (Math.sin(ph * 2) + 1) / 2;
    const crystal = (base, tip, w, mat, k) => {
      const L = Math.hypot(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]);
      const g = (Math.sin(ph * 2 + k * 1.3) + 1) / 2;
      S.crystal(base, tip, w, mat, (x, y, z) => {
        const a = Math.atan2(y, x);
        if (z > L * 0.14 && z < L * (0.42 + 0.34 * g) && Math.abs(Math.sin((a - 0.8) * 1.5)) < 0.13) return g > 0.5 ? glint : streak;
        if (z > L * 0.3 && z < L * 0.6 && Math.abs(Math.sin((a + 0.25) * 1.5)) < 0.09) return streak;
        return mat;
      });
    };
    crystal([-4, -6, 6], [-19, -11, 34], 6, Q, 1);
    crystal([2, -6, 6], [11, -18, 37], 6.4, Q2, 2);
    crystal([0, -1, 6], [-1, -2, 52], 10, Q2, 0);
    crystal([7, 0, 4], [23, -3, 22], 5, Q, 3);
    crystal([-7, 1, 4], [-23, 3, 20], 5.2, Q2, 4);
    crystal([-5, 7, 4], [-10, 17, 27], 5.6, Q, 5);
    crystal([6, 7, 4], [12, 18, 23], 5, Q2, 6);
    // 母岩
    S.vpr(0, 6, [[-18, -10], [-6, -17], [12, -15], [21, -5], [19, 9], [6, 18], [-11, 16], [-21, 4]], rockD, (x, y, z, nx, ny, nz) => nz > 0.5 || (((x + y * 2 + 90) % 13) < 4 && z > 2) ? rock : rockD);
    for (const [x, y, rx, rz] of [[-15, 8, 6, 5], [15, 7, 6.5, 4.6], [1, 15, 7, 4.4], [18, -7, 5, 4.6], [-17, -5, 5.4, 4.6]]) {
      S.ell(x, y, 4, rx, rx * 0.85, rz, rock);
    }
    for (const [x, y] of [[-13, 12], [3, 20], [18, 9], [-19, 1], [11, 14]]) { S.dot([x, y, 5], "#f4a8c0"); S.dot([x, y, 5], "#ffd8e4", 1, 0); S.dot([x, y, 5], "#c46c94", 0, 1); }
    // 移り動く星形のきらめき
    const spots = [[0, 0, 50], [13, -14, 33], [-18, -5, 33], [-7, 17, 27], [21, 2, 21], [-2, 9, 28]];
    const k = (f / 8) | 0, t = f % 8;
    const r = [1, 2, 3, 4, 4, 3, 2, 1][t];
    S.spark(spots[k], r, "#ffd45c");
    if (r > 2) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) S.dot(spots[k], "#ffffff", dx, dy);
    if (t < 4) S.spark(spots[(k + 3) % 6], 1, "#ffe6a0");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rose_quartz_iso;
},
function(){
const rebar_bundle_iso = (() => {
  // 鉄筋の束　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 40.5, OY = 49.5, K = 0.742;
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

  const N = 48, EDGE = 2;
  const bar = ramp("#a04a2a"), rib = ramp("#c87040"), ribD = ramp("#763020"), wire = ramp("#c4ccdc", 0.5);
  const cap = ramp("#8c96ac"), capHi = ramp("#c8d0e2", 0.3), lit = flat("#ffe27a"), litHi = flat("#ffffff"), core = flat("#59627c");
  const wood = ramp("#a86e32"), steel = ramp("#8c96b0", 0.5);

  function build(f, S) {
    const ends = [[-10.4, 5.4], [0, 5.4], [10.4, 5.4], [-5.2, 14.4], [5.2, 14.4], [0, 23.4]];
    const order = [3, 5, 4, 0, 1, 2];
    const on = (f >= 12 && f < 36) ? order[((f - 12) / 4) | 0] : -1;
    const push = f === 9 ? 2.4 : f === 10 ? 3.6 : f === 11 ? 1.4 : 0;
    // 受けの角材
    for (const y of [-17, 9]) S.box(0, y, -1.6, 19, 3, 1.8, wood);
    ends.forEach(([x, z], i) => {
      const o = i === 5 ? push : 0;
      S.rod([x, -28 - o, z], [x, 18 - o, z], 5.2, bar, (a, b, c, nx, ny, nz) => {
        if (Math.abs(nz) > 0.9) {
          const d = Math.hypot(a, b);
          if (d > 4) return ribD;
          if (on === i) return d < 2.4 ? litHi : lit;
          return d < 1.2 ? core : d < 2.6 ? capHi : cap;
        }
        const v = ((c + Math.atan2(b, a) * 2.4 + 80) % 6);
        return v < 1.1 ? ribD : v < 2.3 ? rib : bar;
      });
    });
    // 針金の結束
    const loop = [[-16.4, 0.4], [-16.4, 7], [-9, 18], [-4, 27], [0, 29.6], [4, 27], [9, 18], [16.4, 7], [16.4, 0.4]];
    for (const y of [-14, 6]) {
      const pts = loop.map(([x, z]) => [x, y, z]);
      S.path(pts, 0.9, wire);
      S.rod([0, y, 29.6], [-3.4, y + 1, 34], 0.8, wire);
      S.rod([0, y, 29.6], [3, y - 1, 33], 0.8, wire);
    }
    if (on >= 0) S.spark([ends[on][0] - 2.4, 19, ends[on][1] + 3.6], 3, "#ffd54a");
    // こんと当てる棒の先
    let gap = 10;
    if (f < 6) gap = 12;
    else if (f < 9) gap = [9, 5, 1][f - 6];
    else if (f < 16) gap = [2, 3, 4, 6, 8, 9, 10][f - 9];
    else if (f > 40) gap = 10 + Math.min(2, f - 40);
    const hy = 21 + gap * 0.95, hz = 23.4 + gap * 0.2;
    S.rod([0, hy - 0.4, hz], [0, hy + 4.6, hz], 3.6, steel);
    S.rod([0, hy + 2, hz + 2], [-3, hy + 7, hz + 17], 1.9, wood);
    if (f >= 9 && f < 13) {
      for (const [x, z] of [[-9, 3], [-4, 10], [7, 7]]) S.line([x * 0.7, 19, 23 + z * 0.7], [x * 1.3, 19, 23 + z * 1.3], "#ffb428");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rebar_bundle_iso;
},
function(){
const lace_fabric_iso = (() => {
  // 花模様のレース生地　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 40.5, OY = 51, K = 0.66;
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

  const N = 48, EDGE = 60;
  const lace = ramp("#e4e6f6", 0.36), laceHi = ramp("#ffffff", 0.22), laceD = ramp("#c4c8e4", 0.42), hole = ramp("#8474a8", 0.32), thread = ramp("#b0b4d8", 0.35);
  const gold = ramp("#e8b84a"), wood = ramp("#c08446"), woodD = ramp("#8a5626");

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    // 布の道筋：芯の手前から下り、床を手前へ流れる
    const base = [[-12.5, 34], [-9, 31], [-6.6, 26], [-5.4, 20], [-4.2, 14], [-2, 8.4], [1, 4.6], [5, 2.6], [10, 1.8], [15, 1.6], [20, 1.6], [25, 1.6]];
    const pts = base.map(([y, z], i) => {
      const k = Math.min(1, i / 4);
      return [Math.sin(i * 0.75 - ph) * 2.4 * k, y, z + Math.sin(i * 1.15 - ph * 2) * 1.5 * k];
    });
    let s = 0;
    const holeAt = (a, b) => {
      for (const [x, y] of [[-10, 9], [8, 16], [-7, 28], [11, 36], [-12, 45]]) {
        const dx = a - x, dy = b - y, d = Math.hypot(dx, dy);
        if (d < 1.4) return gold;
        const g = Math.atan2(dy, dx);
        if (d > 2.6 && d < 5.4 && Math.cos(g * 6) > -0.1) return hole;
        if (d >= 5.4 && d < 6.6) return thread;
      }
      for (const [x, y, t] of [[5, 5, 0.6], [-1, 19, -0.7], [13, 26, 0.9], [2, 36, -0.6], [-1, 47, 0.7], [-15, 19, 0.2], [14, 47, -0.3]]) {
        const c = Math.cos(t), n = Math.sin(t), u = (a - x) * c + (b - y) * n, v = -(a - x) * n + (b - y) * c;
        if (u * u / 22 + v * v / 4.4 < 1) return Math.abs(v) < 0.6 ? thread : hole;
      }
      return null;
    };
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      const w0 = 17 + i * 0.3, w1 = 17 + (i + 1) * 0.3;
      const s0 = s, last = i === pts.length - 2;
      S.plate(p, d, [1, 0, 0], [[-1.4, -w0], [L + 1.4, -w1], [L + 1.4, w1], [-1.4, w0]], 0.9, lace, (a, b) => {
        const along = s0 + a, across = -b;
        if (last && a > L - 2.6 - Math.abs(Math.sin((across + 1) * Math.PI / 6.4)) * -3.4) return null;
        const h = holeAt(across, along);
        if (h) return h;
        const edge = Math.abs(across) - (16 + along * 0.06);
        if (edge > -1.4) return laceHi;
        if (edge > -3.4 && edge < -2 && ((along + 200) % 5) < 1.8) return hole;
        const fold = Math.sin(across * 0.34 + along * 0.07 - ph);
        return fold > 0.55 ? laceHi : fold < -0.55 ? laceD : lace;
      });
      s += L;
    }
    // 巻き芯
    S.rod([-23, -15, 34], [23, -15, 34], 2.6, wood);
    S.rod([-18, -15, 34], [18, -15, 34], 6.6, lace, (a, b, c, nx, ny, nz) => {
      if (Math.abs(nz) > 0.9) { const d = Math.hypot(a, b); return d < 2.6 ? wood : Math.abs(d - 4.4) < 0.6 ? thread : laceHi; }
      const v = ((c + Math.atan2(b, a) * 3 + 90) % 8);
      return v < 1 ? thread : v > 4 && v < 5.2 && Math.sin(Math.atan2(b, a) * 7) > 0.4 ? hole : lace;
    });
    for (const x of [-23, 23]) S.ell(x, -15, 34, 3, 4.4, 4.4, woodD);
    for (const x of [-21, 21]) {
      S.box(x * 1.14, -15, 17, 2, 2.4, 17, wood);
      S.box(x * 1.14, -15, 1.4, 3.4, 7, 1.6, woodD);
    }
    // 縁の光
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % N) / N;
      const j = Math.min(pts.length - 2, (t * (pts.length - 1)) | 0), u = t * (pts.length - 1) - j;
      const p = [0, 1, 2].map(m => pts[j][m] + (pts[j + 1][m] - pts[j][m]) * u);
      S.spark([p[0] + (k ? 1 : -1) * (17.5 + j * 0.3), p[1], p[2] + 1], f % 8 < 4 ? 2 : 3, "#ffd060");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lace_fabric_iso;
},
function(){
const chopstick_rest_iso = (() => {
  // 動物の箸置き　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 39, OY = 51.5, K = 0.795;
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
  const rab = ramp("#eeecf8", 0.34), inner = ramp("#ffa8b8", 0.35), tray = ramp("#4470a8"), trayD = ramp("#2c4c7c"), trayHi = ramp("#dceaff", 0.3);
  const red = ramp("#d83034"), gold = ramp("#ffd54a", 0.4), eye = flat("#a01c34"), mouth = flat("#8a6c8c");

  function build(f, S) {
    const t = f % 24;
    const tw = t < 12 ? 0 : [0, 2, 4, 2, -1, 1, 0, 0, 0, 0, 0, 0][t - 12];
    const bob = t < 14 ? 0 : [2, 4, 3, 1, 0, 1, 0, 0, 0, 0][t - 14];
    // 陶の皿
    S.cyl(0, 0, 0, 2.4, 25, 28, tray, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const d = Math.hypot(x, y); return d > 24.6 ? tray : d > 23 ? trayHi : trayD; }
      return tray;
    });
    for (let i = 0; i < 9; i++) {
      const a = -0.6 + i * 0.36;
      S.dot([Math.cos(a) * 27.4, Math.sin(a) * 27.4, 1], "#dceaff");
    }
    // 尾・胴・足
    S.ell(0, -19, 11, 5, 5, 5, rab);
    S.ell(0, -6, 11.5, 11, 14.5, 9.6, rab);
    for (const s of [-1, 1]) {
      S.ell(s * 8.4, -10, 8.6, 5.4, 7.4, 6.8, rab);
      S.ell(s * 9.6, -4, 4, 3.6, 6.4, 2.4, rab);
      S.ell(s * 4.8, 17, 4, 3.4, 5.6, 2.4, rab);
    }
    // 耳
    const ear = (s, k) => {
      const root = [s * 4.4, 7, 22], tip = [s * (9 + k), -3 - k * 1.2, 35 - Math.abs(k) * 0.6];
      S.rod(root, tip, 2.6, rab, null, 3.6);
      S.ell(tip[0], tip[1], tip[2], 3.6, 3.6, 3.6, rab);
      S.rod([root[0] + s * 0.6, root[1] + 3, root[2] + 2], [tip[0] - s * 0.2, tip[1] + 3, tip[2] - 0.6], 0.8, inner, null, 1.6);
    };
    ear(-1, 0); ear(1, tw);
    // 頭
    S.ell(0, 11.5, 15.5, 9.4, 8.8, 8.8, rab);
    const blink = t >= 6 && t < 9;
    for (const [x, y, z] of [[-4.6, 19.4, 17.6], [4.6, 19.4, 17.6]]) {
      if (blink) { S.line([x - 1.6, y, z], [x + 1.6, y, z], "#8a1c30"); }
      else {
        S.ell(x, y, z, 1.7, 1.4, 2.2, eye);
        S.dot([x - 0.4, y + 1.6, z + 1.2], "#ffffff");
      }
    }
    S.ell(-7.4, 17.2, 13, 2, 1.4, 1.4, inner);
    S.ell(7.4, 17.2, 13, 2, 1.4, 1.4, inner);
    S.ell(0, 20.3, 14, 1.3, 0.9, 1, inner);
    S.dot([0, 21, 12.2], "#8a6c8c");
    S.dot([-1.2, 20.8, 11], "#8a6c8c"); S.dot([1.2, 20.8, 11], "#8a6c8c");
    // 一膳の箸（背にのせる）
    for (const [y, lift] of [[-12, 0], [-4, 0.8]]) {
      const a = [-28, y, 22.4 + bob * 0.7 + lift], b = [28, y - 1.6, 22.4 + bob + lift];
      const at = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      S.rod(a, b, 1.6, red, null, 1.2);
      S.rod(at(0.04), at(0.09), 1.9, gold);
      S.rod(at(0.12), at(0.15), 1.85, gold);
    }
    if (t >= 14 && t < 18) {
      S.line([29, -8, 24], [33, -9, 22], "#ffb428");
      S.line([-29, -8, 24], [-33, -7, 22], "#ffb428");
    }
    if (t >= 13 && t < 17) {
      S.line([14, -8, 38], [17, -11, 40], "#ffb428");
      S.line([11, -6, 41], [12, -8, 45], "#ffb428");
    }
    if (t < 3) S.spark([-8, 2, 25], 2, "#9cc0ff");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chopstick_rest_iso;
},
function(){
const shampoo_hat_iso = (() => {
  // シャンプーハット　12fps・36コマ（アイソメトリック立体）
  const size = 80;
  const OX = 39.5, OY = 57, K = 0.759;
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
  const yel = ramp("#fcc018", 0.42), yelHi = ramp("#ffdc44", 0.4), yelD = ramp("#e8a410", 0.45), rimC = ramp("#fff07c", 0.4);
  const inner = ramp("#5c3a58", 0.45), foam = ramp("#e8f2fe", 0.3), water = ramp("#58b4f0", 0.4);

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const bump = Math.sin(ph * 2);
    const R = 27;
    const petal = a => 0.88 + 0.12 * Math.abs(Math.sin(a * 4));
    // 花形のつば（外へ向かって少し下がる）
    for (const [r, z0, z1, mat] of [[R, 10, 13, yel], [R * 0.82, 13, 14.2, yelHi], [R * 0.62, 14.2, 15.4, yel]]) {
      S.vpr(z0, z1, [[-r, -r], [r, -r], [r, r], [-r, r]], mat, (x, y, z, nx, ny, nz) => {
        const a = Math.atan2(y, x), d = Math.hypot(x, y) / (r * petal(a));
        if (d > 1) return null;
        if (nz < 0.5) return yelD;
        if (d > 0.9) return rimC;
        if (Math.abs(Math.sin(a * 4)) < 0.12 && d > 0.55) return yelD;
        return mat;
      });
    }
    // 花びらの側面
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2, b = (i + 1) / 40 * Math.PI * 2;
      S.rod([Math.cos(a) * R * petal(a), Math.sin(a) * R * petal(a), 11.4], [Math.cos(b) * R * petal(b), Math.sin(b) * R * petal(b), 11.4], 1.6, yel);
    }
    // 中央の穴の立ち上がり
    S.cyl(0, 0, 15, 20, 13.4, 12.4, yelHi, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y) < 9.6 ? inner : rimC) : yelHi));
    // 泡の山
    const puffs = [[-7, -4, 24, 7], [6, -6, 24, 6.4], [-2, 4, 23, 6.6], [8, 4, 22.6, 5.4], [-9, 6, 21.6, 4.6], [-2, -3, 31, 7.6], [4, 1, 29, 5.6], [0, -2, 38.4, 4.8]];
    puffs.forEach(([x, y, z, r], i) => S.ell(x, y, z + (i % 2 ? bump : -bump) * 0.8, r, r, r * 0.86, foam));
    for (const [x, y, z] of [[-1, 6, 33], [-7, 2, 29], [6, 7, 27], [1, 1, 42]]) { S.dot([x, y, z], "#ffffff"); S.dot([x, y, z], "#a8c8f0", 1, 1); }
    // つばを伝う水と外へ落ちるしずく
    const sides = [-0.45, 0.12, 0.66, 1.2, 1.75, 2.3, 2.85];
    sides.forEach((a, i) => {
      for (let k = 0; k < 2; k++) {
        const t = ((f + i * 7 + k * 9) % 18) / 18;
        const r = 15 + t * 11, z = t < 0.35 ? 16.2 : t < 0.65 ? 15 : 13.8;
        const p = [Math.cos(a) * r, Math.sin(a) * r, z];
        S.dot(p, "#e8faff"); S.dot(p, "#40a0e8", 0, 1); S.dot(p, "#9cd8ff", 1, 0);
      }
      const t = ((f + i * 5) % 18) / 18;
      const r = R * petal(a) + 2.4;
      const x = Math.cos(a) * r, y = Math.sin(a) * r, z = 11 - t * 11;
      S.ell(x, y, z, 1.8, 1.8, 2.2, water);
      S.dot([x, y, z + 3], "#58b4f0");
    });
    // 降ってくる泡
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 9) % 36) / 36;
      const x = [-19, 12, -7, 18][i] + Math.sin(t * 9 + i) * 2, y = [2, -14, -16, -2][i];
      const z = 53 - t * (i < 2 ? 25 : 14);
      const r = 2.2 + (i % 2) * 0.8;
      S.ell(x, y, z, r, r, r, foam);
      S.dot([x, y + r * 0.6, z + r * 0.6], "#ffffff");
    }
    if (f % 12 < 6) S.spark([20, -12, 22], f % 12 < 3 ? 2 : 3, "#ffc83c");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shampoo_hat_iso;
},
function(){
const food_cover_net_iso = (() => {
  // 折りたたみ蠅帳　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 40, OY = 53.5, K = 0.805;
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
  const plate = ramp("#e4e8f6", 0.34), plateD = ramp("#b8bed8", 0.4), band = ramp("#2c6cc0"), rice = ramp("#f8f8fc", 0.3), nori = ramp("#24443a", 0.45);
  const net = ramp("#4c98e4"), netHi = ramp("#90ccff", 0.35), rib = ramp("#2c6cc0"), bead = ramp("#e83c40"), cord = ramp("#f4d488", 0.4);
  const pale = flat("#a4ccf0");
  const fly = ramp("#342c48", 0.4), wing = ramp("#dcecff", 0.25), red = flat("#e83c40");

  function build(f, S) {
    let o = 1;
    if (f >= 8 && f < 16) o = 1 - (f - 7) / 8;
    else if (f >= 16 && f < 22) o = 0;
    else if (f >= 22 && f < 30) o = (f - 21) / 8;
    else if (f >= 30 && f < 34) o = [1.08, 1.05, 0.97, 1][f - 30];
    // 皿
    S.cyl(0, 0, 0, 3, 24, 28, plate, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const d = Math.hypot(x, y); return d > 25 ? band : d > 23 ? plate : d > 21.6 ? plateD : plate; }
      return z < 1.4 ? band : plate;
    });
    // おにぎり
    const onigiri = (cx, cy) => {
      S.fpr(cy - 4.2, cy + 4.2, [[cx - 9, 5], [cx - 7, 3], [cx + 7, 3], [cx + 9, 5], [cx + 9, 8], [cx + 3, 17.6], [cx, 18.8], [cx - 3, 17.6], [cx - 9, 8]], rice);
      S.box(cx, cy + 0.4, 6.8, 3.8, 4.6, 3.9, nori);
      for (const [x, z] of [[-2, 13], [3, 12], [-5, 8]]) S.dot([cx + x, cy + 4.6, z], "#c8c4d8");
    };
    onigiri(-9, 4); onigiri(9, -5);
    // 網の傘
    const R = 11 + o * 16, H = 34 - o * 9;
    const nr = 6;
    const domeR = z => R * Math.sqrt(Math.max(0, 1 - ((z - 3) / H) * ((z - 3) / H)));
    // 網ごしの地色（視線方向の奥へずらして、皿や具より後ろに置く）
    S.ell(-60, -60, -57, R * 0.97, R * 0.97, H * 0.97, pale, (x, y, z) => (z < -57 ? null : pale));
    S.ell(0, 0, 3, R, R, H, net, (x, y, z) => {
      if (z < 3) return null;
      const u = (Math.atan2(y, x) / (Math.PI * 2) * nr + nr) % 1;
      const r = Math.hypot(x, y);
      if (Math.min(u, 1 - u) * (r * Math.PI * 2 / nr) < 0.75) return rib;
      if (Math.abs(z - 3 - H * 0.55) < 0.8) return netHi;
      if (o < 0.5) return ((x * 1.1 + 90) % 2.4 < 1.2) ? net : null;
      const a = ((x - y) * 0.6 + z + 90) % 8.4, b = ((y - x) * 0.6 + z + 90) % 8.4;
      return a < 1.1 || b < 1.1 ? net : null;
    });
    const ring = [];
    for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; ring.push([Math.cos(a) * domeR(3.6), Math.sin(a) * domeR(3.6), 3.8]); }
    for (let i = 0; i < 28; i++) S.rod(ring[i], ring[i + 1], 1.1, rib);
    // てっぺんの紐と引き玉
    const top = 3 + H, pull = f >= 6 && f < 24 ? 4 : 0;
    S.ell(0, 0, top, 3.6, 3.6, 2.2, rib);
    S.rod([0, 0, top], [0.8, -0.8, top + 5 + pull], 0.9, cord);
    S.ell(0.8, -0.8, top + 7 + pull, 2.8, 2.8, 2.8, bead);
    S.dot([0.4, 1, top + 9 + pull], "#ffc0b0");
    // 蠅
    let sx, sz;
    if (f < 30) { const t = f / 30; sx = 27 - Math.sin(t * Math.PI) * 4 + Math.sin(t * 31) * 2.5; sz = 44 - t * 10 - Math.sin(t * 23) * 3; }
    else if (f < 34) { const t = (f - 30) / 4; sx = 27 - t * 6; sz = 34 - t * 8; }
    else { const t = (f - 34) / 14; sx = 21 + t * 6 + Math.sin(t * Math.PI) * 4; sz = 26 + t * 18 + Math.sin(t * Math.PI) * 8; }
    const p = [sx * 0.5, -sx * 0.5, sz];
    const flap = f % 2 ? 1.4 : 0;
    S.ell(p[0] - 2.6, p[1] + 1, p[2] + 3 - flap, 2.8, 2, 1.6, wing);
    S.ell(p[0] + 1, p[1] - 2.6, p[2] + 3 - flap, 2, 2.8, 1.6, wing);
    S.ell(p[0], p[1], p[2], 3, 3, 2.6, fly);
    S.ell(p[0] + 1, p[1] + 2.2, p[2] + 0.8, 1.2, 1.2, 1.2, red);
    if (f >= 33 && f < 38) {
      for (const [a, b] of [[-7, 2], [-6, -4], [0, 8]]) S.line([p[0] + a * 0.4, p[1] - a * 0.4, p[2] + b], [p[0] + a * 0.75, p[1] - a * 0.75, p[2] + b * 1.5], "#ffb428");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_cover_net_iso;
},
function(){
const sword_rain_iso = (() => {
  // 降る光の剣陣　12fps・50コマ（アイソメトリック立体）
  const size = 80;
  const OX = 40, OY = 56, K = 0.702;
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

  const N = 50, EDGE = 5;
  const gold = ramp("#fcc42c", 0.42), goldHi = ramp("#ffe468", 0.4), goldD = ramp("#d89410", 0.45), blade = ramp("#fff0a0", 0.4), ridge = flat("#ffffff"), gem = ramp("#40c8f0", 0.4);
  const ringA = flat("#ffd040"), ringB = flat("#d89410"), flash = flat("#fff6b0");

  function build(f, S) {
    const R = 21;
    const ring = (x, y, r, w, mat, z) => {
      S.cyl(x, y, z, z + 0.8, r, r, mat, (a, b, c) => (Math.hypot(a - x, b - y) > r - w && c > z + 0.3 ? mat : null));
    };
    // 地面の光の輪
    ring(0, 0, 27, 2, ringA, 0);
    ring(0, 0, 14, 1.6, ringB, 0);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + f * Math.PI * 2 / 6 / N;
      S.ell(Math.cos(a) * R, Math.sin(a) * R, 0.6, 1.8, 1.8, 0.8, flash);
    }
    // 切っ先を下にした光の剣
    const sword = (x, y, z, glow) => {
      // 地面より下は描かない
      const cut = mat => (a, b, c) => (z + b < -0.2 ? null : mat);
      const flatOn = (pts, th, mat, pat) => S.plate([x, y, z], [0.97, -0.24, 0], [0, 0, 1], pts, th, mat, pat);
      flatOn([[0, -3], [2.7, 7], [2.3, 19], [-2.3, 19], [-2.7, 7]], 2.2, blade, (a, b) => z + b < -0.2 ? null : Math.abs(a) < 0.9 ? ridge : a > 0 ? gold : blade);
      for (const k of [-1, 1]) flatOn([[0, 18], [k * 6.8, 15.6], [k * 7.6, 17.6], [k * 2, 21], [0, 21]], 2.8, goldHi, cut(goldHi));
      if (z + 23 > 0) {
        S.rod([x, y, z + 20], [x, y, z + 28], 1.3, goldD, (a, b, c) => ((c % 2.6) < 1.1 ? gold : goldD));
        S.ell(x, y, z + 29, 2.3, 2.3, 2.3, goldHi);
      }
      S.dot([x + 1.6, y + 1.6, z + 19], "#40c8f0");
      if (glow) S.spark([x, y, z + 30], 2, "#ffd040");
    };
    const list = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.75 + i * Math.PI * 2 / 5;
      list.push({ i, x: Math.cos(a) * R, y: Math.sin(a) * R });
    }
    for (const s of list) {
      const t = (f - s.i * 10 + N) % N;
      const hover = 17 + Math.sin(f * Math.PI * 4 / 25 + s.i) * 1.2;
      if (t < 4) {
        const z = hover + (-4 - hover) * [0.15, 0.4, 0.7, 1][t];
        for (let k = 1; k <= 3; k++) {
          S.dot([s.x - 1.6, s.y + 1.6, z + 28 + k * 2.6], "#ffd040");
          S.dot([s.x + 1.6, s.y - 1.6, z + 29 + k * 2.6], "#e8a010");
        }
        sword(s.x, s.y, z, false);
      } else if (t < 18) {
        sword(s.x, s.y, -4, false);
        const k = t - 4;
        if (k < 8) {
          ring(s.x, s.y, 4 + k * 1.3, 2.2, flash, 0.9);
          if (k < 4) {
            S.spark([s.x + 3, s.y + 3, 0], 4 - k, "#ffb800");
            for (const d of [-1, 1]) {
              S.dot([s.x + d * (4 + k * 1.6), s.y - d * (4 + k * 1.6), 3 + k * 2.4], "#ffc428");
              S.dot([s.x + d * (2 + k), s.y - d * (2 + k), 6 + k * 2.4], "#e8a010");
            }
          }
        }
      } else if (t < 22) {
        if (t % 2 === 0) sword(s.x, s.y, -4, false);
        for (let k = 0; k < 4; k++) S.dot([s.x - 3 + k * 2, s.y + 3 - k * 2, 14 + (t - 18) * 4 + (k % 2) * 5], "#ffc428");
      } else if (t < 28) {
        if (t % 2 === 1 || t > 25) sword(s.x, s.y, hover, t > 25);
      } else sword(s.x, s.y, hover, t > 40);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sword_rain_iso;
},
function(){
const butterfly_light_iso = (() => {
  // 光の蝶の群舞　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 38.5, OY = 59, K = 0.688;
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
  const W0 = flat("#2c6cd0"), W1 = flat("#48a4f4"), W2 = flat("#84d4ff"), W3 = flat("#c8f2ff"), W4 = flat("#ffffff"), bodyC = flat("#2a3c80");

  function build(f, S) {
    const pos = u => {
      const a = u * Math.PI * 4;
      const R = 24 - u * 7;
      return [Math.cos(a) * R, Math.sin(a) * R, 3 + u * 48];
    };
    for (let i = 0; i < 6; i++) {
      const u = ((f / N) + i / 6) % 1;
      const p = pos(u), q = pos(u + 0.02);
      const fade = Math.min(1, u / 0.12, (1 - u) / 0.12);
      const s = 9.4 * (0.5 + 0.5 * fade);
      // 画面の右上へ向かう向きで、羽の形が分かるように開閉する
      const turn = Math.sin((u * 4 + i) * Math.PI) * 0.22;
      const fw = [-0.42 + turn, -0.9, 0], fl = Math.hypot(fw[0], fw[1]);
      fw[0] /= fl; fw[1] /= fl;
      const sd = [-fw[1], fw[0], 0];
      const th = [0.08, 0.5, 0.95, 0.5][(f + i * 3) % 4];
      for (const d of [-1, 1]) {
        const out = [sd[0] * d * Math.cos(th), sd[1] * d * Math.cos(th), Math.sin(th)];
        const up = [[0.08, 0], [0.08, 0.3], [0.62, 0.98], [1.18, 0.98], [1.14, 0.42], [0.72, 0.02]].map(q => [q[0] * s, q[1] * s]);
        const low = [[0.08, -0.08], [0.7, -0.1], [0.86, -0.54], [0.56, -0.86], [0.2, -0.64]].map(q => [q[0] * s, q[1] * s]);
        S.plate(p, out, fw, up, 1, W2, (a, b) => {
          if (a > s * 0.95 || b > s * 0.82) return W0;
          if (s > 6 && Math.hypot(a - s * 0.78, b - s * 0.64) < 1.2) return W4;
          return a < s * 0.55 && b < s * 0.45 ? W3 : W2;
        });
        S.plate(p, out, fw, low, 1, W1, (a, b) => (b < -s * 0.62 || a > s * 0.68 ? W0 : a < s * 0.42 ? W2 : W1));
      }
      const at = k => [p[0] + fw[0] * s * k, p[1] + fw[1] * s * k, p[2] + 0.4];
      S.rod(at(-0.6), at(0.55), 1, bodyC);
      S.ell(...at(0.65), 1.3, 1.3, 1.3, W3);
      for (const d of [-1, 1]) S.wire(at(0.65), [at(1.1)[0] + sd[0] * d * 2.6, at(1.1)[1] + sd[1] * d * 2.6, p[2] + 3], "#5c7cd0", 1);
      // 光の粉の尾
      for (let k = 1; k <= 7; k++) {
        const v = u - k * 0.022;
        if (v < 0) continue;
        const t = pos(v);
        const j = ((k * 7 + i * 3 + (f >> 1)) % 5) - 2;
        const c = k < 3 ? "#58b4f8" : k < 5 ? "#78ccff" : "#4894ec";
        const tp = [t[0] + j * 0.8, t[1] - j * 0.8, t[2] - 3 - ((k + f) % 3)];
        S.dot(tp, c);
        if (k < 4) { S.dot(tp, "#a8e4ff", 1, 0); S.dot(tp, c, 0, 1); }
      }
    }
    const spots = [[-22, 14, 14], [18, -20, 22], [-10, 24, 36], [26, 2, 10], [-20, -6, 50], [6, -24, 44]];
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 24;
      if (t < 8) S.spark(spots[k], t < 2 || t > 5 ? 1 : 2, "#50a8f8");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return butterfly_light_iso;
},
function(){
const fireboat_iso = (() => {
  // 放水する消防艇　12fps・48コマ（アイソメトリック立体）
  const size = 80;
  const OX = 39, OY = 49.5, K = 0.623;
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
  const red = ramp("#d8303a"), redD = ramp("#a41c28"), redHi = ramp("#f46050"), white = ramp("#e8eef8", 0.34), glass = ramp("#2c5ca8"), deck = ramp("#c08a5c");
  const gold = ramp("#d89c1c"), water = ramp("#8cd4fc", 0.28), waterHi = ramp("#e0f6ff", 0.15), sea = ramp("#2c78c8", 0.4), seaHi = ramp("#70bcec", 0.3), seaD = ramp("#2058a0", 0.4);

  function build(f, S) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.sin(ph * 2) * 1.3;
    // 海
    S.vpr(0, 4, [[-33, -9], [-23, -17], [25, -17], [35, -7], [35, 9], [25, 17], [-23, 17], [-33, 9]], sea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 3 ? seaHi : seaD;
      const w = Math.sin(x * 0.42 + y * 0.16 - ph * 4) + Math.sin(y * 0.55 + ph * 2);
      return w > 1.35 ? waterHi : w > 0.7 ? seaHi : w < -1.1 ? seaD : sea;
    });
    const b = bob + 3.4;
    // 船体
    const hull = [[-25, -9], [15, -9], [31, 0], [15, 9], [-25, 9]];
    S.vpr(b, b + 9.6, hull, red, (x, y, z, nx, ny, nz) => {
      const h = z - b;
      if (nz > 0.5) return Math.abs(y) > 7 || x > 21 ? redHi : deck;
      if (h > 8) return redHi;
      if (h > 5.2 && h < 7) return white;
      if (h < 2) return redD;
      if (Math.abs(h - 3.6) < 1.1 && ((x + 40) % 8) < 2.4 && x < 15) return glass;
      return red;
    });
    // 操舵室
    const d = b + 9.6;
    S.box(-13, 0, d + 4.5, 7, 6.6, 4.5, white, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5 && z > d + 3 && z < d + 7 && ((x + y + 60) % 5) > 1.4) return glass;
      return white;
    });
    S.box(-13, 0, d + 9.9, 8.4, 8, 1.2, red);
    S.cyl(-17, -2, d + 11, d + 17, 2.6, 2.6, red, (x, y, z) => (z > d + 15 ? flat("#2a2438") : z > d + 13 && z < d + 14.4 ? white : red));
    // 放水塔
    const tz = d + 29;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) S.rod([5 + sx * 5, sy * 5, d], [5 + sx * 2.4, sy * 2.4, tz], 0.9, sx + sy > 0 ? redHi : redD);
    for (let k = 0; k < 3; k++) {
      const z0 = d + k * 9.6, z1 = z0 + 9.6, w0 = 5 - k * 0.87, w1 = w0 - 0.87;
      S.rod([5 + w0, -w0, z0], [5 + w1, w1, z1], 0.6, red);
      S.rod([5 - w0, w0, z0], [5 + w1, w1, z1], 0.6, red);
    }
    S.box(5, 0, tz + 1, 5, 5, 1.2, white);
    S.cyl(5, 0, tz + 2, tz + 5, 1.6, 1.6, gold);
    S.rod([5, 0, tz + 5], [9, -4, tz + 6.4], 1.4, gold);
    S.rod([5, 0, tz + 5], [1, 4, tz + 6.4], 1.4, gold);
    S.rod([22, 0, d], [25, 0, d + 4], 1.6, gold);
    S.rod([-21, -5, d], [-23, -5, d + 6], 1.6, gold);
    // 放水の弧
    const jet = (p0, p1, h, w, seed) => {
      const at = u => [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u + h * 4 * u * (1 - u)];
      let prev = at(0);
      for (let i = 1; i <= 16; i++) {
        const q = at(i / 16);
        S.rod(prev, q, w, water);
        S.ell(q[0], q[1], q[2], w, w, w, water);
        prev = q;
      }
      for (let i = 0; i < 8; i++) {
        const u = ((i + (f % 6) / 6) / 8);
        const q = at(u);
        S.ell(q[0], q[1], q[2] + 0.6, w * 0.9, w * 0.9, w * 0.9, waterHi);
      }
      for (let i = 0; i < 6; i++) {
        const t = ((f + i * 4 + seed) % 12) / 12;
        const q = [p1[0] + (i - 2.5) * 1.3 * (0.4 + t), p1[1] - (i - 2.5) * 0.8 * (0.4 + t), p1[2] + Math.sin(t * Math.PI) * 4 - t * 3];
        S.dot(q, i % 2 ? "#b8e8ff" : "#58b4f0"); S.dot(q, "#58b4f0", 0, 1);
      }
    };
    jet([9, -4, tz + 6.4], [24, -25, 6], 17, 1.3, 0);
    jet([1, 4, tz + 6.4], [-24, 21, 6], 17, 1.3, 3);
    jet([25, 0, d + 4], [39, -5, 5], 12, 1.1, 6);
    jet([-23, -5, d + 6], [-33, -18, 5], 13, 1.1, 9);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fireboat_iso;
}
]);
