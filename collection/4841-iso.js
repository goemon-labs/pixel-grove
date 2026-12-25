window.pixelBatch("4841-iso",[
function(){
const mirror_house_iso = (() => {
  // 鏡の館ミラーハウス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57.3, K = 0.926;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  S.box(0, 0, 1.5, 23, 15, 1.5, R("#8e96ac"));
  const wall = R("#7c3cae");
  const fig = (u, z, cx, s, st) => { // 鏡に映る人影
    const h = 17 * s * (1 + st * 0.2), w = s * (1 - st * 0.14), base = 5 + (1 - s) * 8;
    const du = u - cx;
    if (Math.hypot(du / w, (z - (base + h - 3.5 * s)) / s) < 3.6) return true;
    const rel = (z - base) / h;
    if (rel > 0.2 && rel < 0.68 && Math.abs(du) < (4.4 - rel * 2) * w) return true;
    return rel >= 0 && rel <= 0.2 && Math.abs(du) > 0.6 && Math.abs(du) < 2.8 * w;
  };
  const sweep = (f % 24) * 2.2 - 25;
  S.box(0, -1, 17, 19, 11, 14, wall, (x, y, z, nx, ny) => {
    if (ny > 0.5 && Math.abs(x) < 16 && z < 27) {
      const p = x < -5.5 ? 0 : x > 5.5 ? 2 : 1, cx = (p - 1) * 10.8;
      if (Math.abs(Math.abs(x) - 5.5) < 0.9 || Math.abs(x) > 15 || z > 25.8) return R("#cf8d1e");
      for (const [n, s, c] of [[0, 1, "#3e2378"], [1, 0.7, "#2c4fa0"], [2, 0.48, "#3d82d6"]]) {
        const off = p === 1 ? n * 1.6 : p === 0 ? [0, 2.6, -2.6][n] : [0, -2.6, 2.6][n];
        if (fig(x, z, cx + off, s, Math.sin(ph * 2 - n * 0.9 - p))) return F(c);
      }
      const d = x + (z - 15) * 0.5 - sweep;
      if ((d >= 0 && d < 2.6) || (d >= 4 && d < 5)) return F("#ffffff");
      return F(z > 19 ? "#c2ecff" : z > 10 ? "#a0d4f4" : "#84bce8");
    }
    if (nx > 0.5 && Math.abs(y + 1) < 6 && Math.abs(z - 17) < 8) return Math.abs(y + 1) > 4.8 || Math.abs(z - 17) > 6.6 ? R("#cf8d1e") : F(Math.abs(y + 1 + (z - 17) * 0.5) < 1.4 ? "#ffffff" : "#84bce8");
    return wall;
  });
  // 縞の屋根
  S.hip(0, -1, 31, 46, 22, 14, 2, 1, R("#d02432"), (x, y, z, nx, ny) => {
    if (z < 32.6) return R("#cf8d1e");
    const u = Math.abs(ny) > Math.abs(nx) ? x / Math.max(1, 22 - (z - 31) * 1.3) : (y + 1) / Math.max(1, 14 - (z - 31) * 0.87);
    return R(Math.floor(u * 3 + 10) % 2 ? "#d02432" : "#fff8e6");
  });
  S.cyl(0, -1, 45, 55, 0.9, 0.9, R("#8a5412"));
  const w = Math.sin(ph * 3);
  S.fpr(-1.8, -0.2, [[0, 50], [9, 52 + w], [0, 55]], R("#ffc23a"));
  // 電球
  for (let k = 0; k < 4; k++) {
    for (const x of [-20.5, 20.5]) {
      const on = (k + (f >> 2)) % 3 === 0;
      S.ball(x, 11, 8 + k * 7, 2, on ? F("#fff09a") : R("#cf8d1e"));
      if (on) S.dot(x - 0.5, 13, 8.6 + k * 7, "#ffffff");
    }
  }
  if (f % 24 < 12) S.star(-13, 12, 25, f % 12 < 6 ? 2 : 1, "#c2ecff", "#ffffff");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mirror_house_iso;
},
function(){
const lint_remover_iso = (() => {
  // 毛玉取り機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37.7, OY = 52.2, K = 0.701;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const mv = Math.sin(ph) * 7, mx = mv * 0.8, my = -mv * 0.8;
  const knit = R("#35b8a8");
  // 毛糸の布
  S.vpr(0, 4, [[-21, -23], [21, -23], [25, -18], [25, 21], [20, 24], [-22, 24], [-25, 19], [-25, -18]], knit, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return R(z < 2 ? "#1a8480" : "#35b8a8");
    const i = Math.floor(x + 60) % 5, j = Math.floor(y + 60 + (i < 2 || i > 3 ? 1 : 0)) % 4;
    return R(i === 0 ? "#1a8480" : (i + j) % 4 === 0 ? "#90e8d0" : knit === 0 ? "#35b8a8" : "#35b8a8");
  });
  // 布の上の毛玉
  for (const [x, y] of [[-18, 8], [-10, 18], [16, -16], [18, 12], [4, 19], [-17, -14]]) if (Math.hypot(x - mx, y - my) > 13) S.ball(x, y, 5.4, 2.4, R("#90e8d0"));
  // 刃のある丸い頭
  S.cyl(mx, my, 4, 7, 14, 14, R("#8e96ac"), (x, y, z, nx, ny, nz) => R("#8e96ac"));
  S.cyl(mx, my, 7, 10, 13.5, 12, R("#c0c8d8"), (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return R("#c0c8d8");
    const u = Math.floor(x - mx + 40 + (f % 4)), v = Math.floor(y - my + 40);
    return (u % 4 === 0 && v % 4 === 0) || (u % 4 === 2 && v % 4 === 2) ? F("#3a3c50") : R("#e8eef6");
  });
  // 透明な室
  S.cyl(mx, my, 10, 23, 10, 10, R("#c2ecff"), (x, y, z, nx, ny, nz) => {
    const an = Math.atan2(y - my, x - mx);
    if (nz < 0.5 && an > 1.7 && an < 1.95) return F("#ffffff");
    return R("#c2ecff");
  });
  const balls = [[0, 6, 2.6], [2.1, 5, 2.2], [4.2, 6.5, 2], [1.1, 2.5, 1.8], [3.3, 3, 2.4]];
  balls.forEach(([b, r, s], k) => {
    const a = b + ph * 4, z = 17 + Math.sin(a * 1 + k) * 3.6;
    S.pix(mx + Math.cos(a) * r * 0.9 + 6, my + Math.sin(a) * r * 0.9 + 6, z, s > 2.1 ? [".aa.", "abba", "abba", ".aa."] : [".a.", "aba", ".a."], k % 2 ? { a: "#1a8480", b: "#90e8d0" } : { a: "#d84c80", b: "#ffaac4" });
  });
  // 本体と持ち手
  const body = R("#d9dfea");
  S.cyl(mx, my, 23, 29, 11.5, 9.5, body, (x, y, z) => (z < 25 ? R("#f0689a") : body));
  S.chain([[mx, my, 29], [mx - 4, my - 12, 35], [mx - 7, my - 22, 36]], 6.4, 5, body, null, 1.1);
  S.chain([[mx - 7, my - 22, 36], [mx - 8, my - 26, 36]], 5, 4, R("#f0689a"), null, 0.9);
  S.ell(mx - 1, my - 3, 36, 2.6, 3, 1.6, R("#f0689a"));
  // 吸い込まれる毛玉
  for (let k = 0; k < 3; k++) {
    const u = (t * 4 + k / 3) % 1;
    if (u > 0.85) continue;
    const an = 0.2 + k * 1.3, d = 14 + (1 - u) * 8;
    S.ball(mx + Math.cos(an) * d, my + Math.sin(an) * d, 6 + u * 2, u > 0.6 ? 1.2 : 1.9, R("#ffaac4"));
  }
  for (let k = 0; k < 3; k++) if ((f + k * 4) % 12 < 8) S.line([mx + 15, my - 9 - k * 4, 16 + k * 5], [mx + 21, my - 13 - k * 4, 16 + k * 5], "#8e96ac");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lint_remover_iso;
},
function(){
const hiyashi_ame_iso = (() => {
  // 冷やし飴　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 30.4, OY = 59.4, K = 0.96;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const bob = Math.sin(ph * 2) * 1.5, glass = R("#c2ecff");
  // 持ち手
  S.chain([[9, -9, 31], [17, -17, 30], [19, -19, 21], [16, -16, 12], [9, -9, 10]], 3.2, 3.2, glass, null, 1);
  // 生姜
  const ginger = R("#d8a866");
  S.ell(20, 9, 3.4, 7, 5, 3.4, ginger, (x, y) => (Math.floor(x * 0.6 + y + 60) % 5 === 0 ? R("#b8772e") : ginger));
  S.ell(24, 4, 5, 3.6, 3.6, 4, ginger);
  S.ell(16, 14, 3, 3.4, 3.4, 3, R("#e2c890"));
  // ジョッキと飴色の液
  S.cyl(0, 0, 0, 36, 14.5, 15.5, glass, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return null;
    const a = Math.atan2(y, x);
    if (a > 1.55 && a < 1.82 && z > 7 && z < 31) return F("#ffffff");
    if (z < 6) return R(z > 4.6 ? "#e2f4ff" : "#8cc4e8");
    if (z > 30) return glass;
    if (z > 28) return F("#ffd070");
    return R(a > 2.2 || a < -0.5 ? "#c85a14" : z < 14 ? "#d96a14" : "#f08c1c");
  });
  S.cyl(0, 0, 28, 29, 14.4, 14.4, F("#ffb02c"), (x, y, z, nx, ny, nz) => (Math.sin(x * 0.5 + ph * 2) + Math.sin(y * 0.5) > 1 ? F("#ffd070") : F("#f8a020")));
  // 氷
  const ice = (x, y, z, a) => {
    S.xf(mul(Rz(a), Rx(0.18)), [x, y, z]);
    S.box(x, y, z, 6, 6, 6, R("#ffd890"), (u, v, w, nx, ny, nz) => {
      const e = (Math.abs(u - x) > 4.8) + (Math.abs(v - y) > 4.8) + (Math.abs(w - z) > 4.8);
      return e > 1 ? F("#fff8e6") : R(nz > 0.5 ? "#ffecc0" : "#ffcc70");
    });
    S.xf(null);
  };
  ice(5, -4, 31 - bob * 0.8, 0.5 + Math.sin(ph * 2) * 0.08);
  ice(-5, 3, 33 + bob, -0.3 - Math.sin(ph * 2) * 0.1);
  // 飲み口の縁
  for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; S.ball(Math.cos(a) * 14.9, Math.sin(a) * 14.9, 36.4, 1.5, R("#e2f4ff")); }
  // 泡
  for (let k = 0; k < 5; k++) { const u = (t * 2 + k / 5) % 1, a = 0.3 + k * 0.45; S.dot(Math.cos(a) * 15.6, Math.sin(a) * 15.6, 9 + u * 17, "#ffd070"); }
  // 水滴
  for (const [a, o, z] of [[1.15, 0.1, 27], [0.4, 0.55, 29], [2.2, 0.8, 24], [1.45, 0.35, 18]]) {
    const u = (t + o) % 1, zz = z - u * u * (z - 2), r = 15.5;
    S.pix(Math.cos(a) * r, Math.sin(a) * r, zz, [".a.", "bac", ".c."], { a: "#e2f4ff", b: "#ffffff", c: "#6cbcf2" });
  }
  // 氷の鳴る光
  if (f % 24 < 8) S.star(-13, 1, 49, 1 + (f % 4 < 2 ? 2 : 1), "#cf8d1e", "#fff09a");
  if (f % 24 > 10 && f % 24 < 18) S.star(7, -13, 48, 2 + (f % 2), "#3d82d6", "#c2ecff");
  S.line([-7, 1, 43], [-9, 1, 47], "#cf8d1e");
  S.line([0, -4, 45], [0, -4, 50], "#cf8d1e");
}
function mul(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hiyashi_ame_iso;
},
function(){
const fairy_light_jar_iso = (() => {
  // 電飾の光る瓶　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 63.6, K = 0.845;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const glass = R("#3a4a78");
  // 木の台
  S.cyl(0, 0, 0, 4, 19, 19, R("#94633c"));
  // 瓶の胴と首
  S.ell(0, 0, 26, 24, 24, 23, glass, (x, y, z) => (z < 6.5 ? R("#8cc4e8") : glass));
  S.cyl(0, 0, 45, 53, 11.5, 11.5, R("#8cc4e8"), (x, y, z) => (Math.abs(z - 49) < 1 ? R("#e2f4ff") : R("#8cc4e8")));
  S.cyl(0, 0, 53, 60, 13, 13, R("#b8772e"), (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.floor(x + 40) * 3 % 7 === 0 || Math.floor(y + 40) * 5 % 11 === 0 ? R("#8a5412") : R("#d8a866");
    return Math.abs(z - 56.5) < 0.8 ? R("#8a5412") : R("#b8772e");
  });
  // 麻ひもと札
  S.chain([[5, 11, 50], [9, 19, 44], [8, 25, 40]], 0.8, 0.8, R("#d8b888"), null, 0.7);
  S.ell(8, 26, 37, 2.6, 2, 3.4, R("#cf8d1e"));
  // 瓶の中の銅線と灯り（手前側の見える位置に置く）
  const cz = 26, at = (u, v, d) => { // u=画面右 v=画面上 の位置を手前の面に取る
    const k = d || 22;
    return [u * 0.7071 - v * 0.41 + k, -u * 0.7071 - v * 0.41 + k, cz + v * 0.82 + k];
  };
  const wire = [[0, 18], [-6, 11], [-15, 7], [-6, 1], [10, 5], [17, -2], [5, -6], [-15, -5], [-19, -12], [-5, -11], [12, -12], [16, -16], [2, -17], [-12, -17], [-6, -21], [8, -21]];
  for (let k = 0; k < wire.length - 1; k++) {
    const a = wire[k], b = wire[k + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 3];
    S.line(at(...a), at(...m), "#a86a28");
    S.line(at(...m), at(...b), "#cf8d1e");
  }
  S.line([0, 0, 58], at(0, 18), "#cf8d1e");
  const lamps = [[-4, 13], [-15, 7], [3, 3], [10, 5], [17, -2], [5, -6], [-7, 1], [-15, -5], [-19, -12], [-5, -11], [5, -12], [12, -12], [16, -16], [2, -17], [-12, -17], [-6, -21], [8, -21]];
  lamps.forEach(([u, v], k) => {
    const q = (f - k * 5 + 96) % 24, p = at(u, v);
    const map = { a: "#a6b43c", b: "#f8f060", c: "#ffffff" };
    if (q < 9) {
      S.pix(...p, ["..a..", ".aba.", "abcba", ".aba.", "..a.."], map);
      if (q > 1 && q < 7) S.pix(...p, ["...a...", ".......", ".......", "a.....a", ".......", ".......", "...a..."], map);
    } else if (q < 13) S.pix(...p, [".a.", "aba", ".a."], map);
    else S.pix(...p, ["ba", "a."], { a: "#8a7a30", b: "#cfc860" });
  });
  // ガラスの反射
  for (let v = -12; v <= 13; v++) {
    const u = -Math.sqrt(Math.max(0, 1 - v * v / 500)) * 21;
    S.dot(...at(u, v), v > 5 ? "#ffffff" : "#8cc4e8");
    S.dot(...at(u, v), v > 5 ? "#ffffff" : "#8cc4e8", 1, 0);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fairy_light_jar_iso;
},
function(){
const discus_throw_iso = (() => {
  // 円盤投げの円盤　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.6, OY = 65.1, K = 0.857;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const gx = 8 * Math.sin(ph), gz = 30 + 12 * Math.cos(ph), tilt = 0.14 * Math.cos(ph) - 0.2;
  const C = (u, z) => [u * 0.7, -u * 0.7, z];
  const c = C(gx, gz);
  const rot = f / 24 * Math.PI * 2;
  // 円盤（木の胴と金属の輪）
  S.xf(Rx(tilt), c);
  const [x0, y0, z0] = c;
  const rad = (x, y) => Math.hypot(x - x0, y - y0);
  S.cyl(x0, y0, z0 - 4, z0, 14, 20, R("#b8772e"), (x, y, z) => (z < z0 - 2.4 ? R("#8a5412") : R("#b8772e")));
  S.cyl(x0, y0, z0, z0 + 3, 21, 21, R("#c0c8d8"), (x, y, z, nx, ny, nz) => (nz > 0.5 && rad(x, y) < 17 ? null : R("#aab2c6")));
  S.cyl(x0, y0, z0, z0 + 4, 17, 14, R("#c8782c"), (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return R("#94501e");
    const r = rad(x, y), a = Math.atan2(y - y0, x - x0) - rot;
    const k = a / (Math.PI / 4) + 80, m = k - Math.floor(k);
    if (r > 6 && m < 0.14) return R("#7e3a18");
    return R(Math.floor(k) % 2 ? "#c8782c" : "#dc9040");
  });
  S.cyl(x0, y0, z0 + 4, z0 + 6, 7, 5.4, R("#c0c8d8"));
  S.ball(x0, y0, z0 + 6, 2.8, R("#ffc23a"));
  for (let k = 0; k < 2; k++) { const a = rot + k * Math.PI; S.ball(x0 + Math.cos(a) * 11, y0 + Math.sin(a) * 11, z0 + 4.2, 2, R(k ? "#2c4fa0" : "#d02432")); }
  if (f % 16 < 8) S.star(x0 - 14, y0 + 9, z0 + 4, f % 8 < 4 ? 3 : 2, "#c2ecff", "#ffffff");
  S.xf(null);
  // 軌道の風（円盤に重なる所は描かない）
  const hub = S.proj(x0, y0, z0);
  const air = (p, col, dy) => {
    const q = S.proj(...p);
    if (Math.hypot((q[0] - hub[0]) / 30, (q[1] + dy - hub[1]) / 20) > 1) S.dot(...p, col, 0, dy);
  };
  for (let n = 3; n < 22; n++) {
    const p = ph - n * 0.11, u = 8 * Math.sin(p), z = 30 + 12 * Math.cos(p);
    const col = n < 8 ? "#3d82d6" : n < 15 ? "#6cbcf2" : "#8e96ac";
    for (const [du, dz] of [[-13, -13], [0, -18], [14, -14]]) {
      if ((n + du + 40) % 9 === 0) continue;
      air(C(u + du, z + dz), col, 0);
      if (n < 10) air(C(u + du, z + dz), col, 1);
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return discus_throw_iso;
},
function(){
const sifaka_iso = (() => {
  // 横跳びシファカ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 58.3, K = 0.623;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const hop = Math.abs(Math.sin(ph * 2)), hx = 8 * Math.sin(ph), lift = hop * 8, dir = Math.cos(ph) >= 0 ? 1 : -1;
  const squash = hop < 0.3 ? 2 : 0, lag = Math.sin(ph * 4 - 1);
  const C = (u, d, z) => [u * 0.72 + d * 0.7, -u * 0.72 + d * 0.7, z]; // u=横, d=手前, z=高さ
  const white = R("#f2ece0"), brown = R("#6a3a24"), black = R("#3a2830"), x = hx, y = lift - squash;
  // 尾
  const tx = x - dir * 5;
  S.chain([C(tx, -6, y + 18), C(tx - dir * 11, -8, y + 9), C(tx - dir * 19, -8, y + 9 + lag * 2), C(tx - dir * 24, -7, y + 16 + lag * 4), C(tx - dir * 23, -6, y + 24 + lag * 6)], 3.2, 2.8, white, (a, b, c) => (Math.floor(c * 0.5 + a * 0.3 + 40) % 4 === 0 ? R("#d8ccb8") : white));
  // 脚
  for (const s of [-1, 1]) {
    const kx = x + s * (11 + (hop < 0.3 ? 2 : 0)), kz = y + 14 - squash * 0.5 + hop * 2;
    const fx = x + s * 8 + dir * hop * 3, fz = lift + 2 + (s === dir ? hop * 4 : 0);
    S.chain([C(x + s * 4, 0, y + 20), C(kx, 3, kz)], 4.6, 3.4, white);
    S.chain([C(kx, 3, kz), C(fx, 1, fz)], 3.2, 2.4, white);
    S.ell(...C(fx + s * 1.5, 3, fz), 3.6, 3.6, 2.2, black);
  }
  // 胴
  S.ell(...C(x, 0, y + 25), 8.6, 8.6, 11 - squash * 0.5, white, (a, b, c) => (c < y + 20 ? R("#d8ccb8") : white));
  // 上げた腕
  const wave = Math.sin(ph * 4) * 2;
  for (const s of [-1, 1]) {
    const ex = C(x + s * 14, 1, y + 32), hand = C(x + s * 16, 2, y + 45 + s * wave);
    S.chain([C(x + s * 6, 1, y + 30), ex], 3.8, 3, white);
    S.chain([ex, hand], 2.8, 2.2, white);
    S.ball(...hand, 2.8, black);
    for (let k = -1; k <= 1; k++) S.ball(...C(x + s * 16 + k * 2.2, 2, y + 48.4 + s * wave - Math.abs(k)), 1.1, black);
  }
  // 頭
  const hz = y + 41;
  for (const s of [-1, 1]) {
    S.ball(...C(x + s * 9.6, 1, hz + 6), 4, white);
    S.ball(...C(x + s * 9.8, 4, hz + 6), 2, black);
  }
  S.ell(...C(x, 1, hz), 10, 10, 9.6, white);
  S.ell(...C(x, 0, hz + 5), 8.4, 8.4, 6, brown);
  S.ell(...C(x + dir * 0.6, 7, hz - 1), 6.6, 6.6, 6, black);
  for (const s of [-1, 1]) {
    const e = C(x + s * 3.6 + dir, 13, hz + 0.6);
    S.ball(...e, 2.4, F("#ffc23a"));
    S.ball(...C(x + s * 3.6 + dir * 1.3, 15, hz + 1.2), 1.3, F("#140e1c"));
    S.dot(...C(x + s * 3.6 + dir, 16, hz + 2.4), "#ffffff");
  }
  S.ell(...C(x + dir, 13, hz - 4), 3.2, 3.2, 2.6, R("#5e647c"));
  S.ball(...C(x + dir, 16, hz - 3.4), 1.2, F("#140e1c"));
  // 舞う毛
  for (let k = 0; k < 6; k++) {
    const u = (t * 4 + k / 6) % 1;
    if (u < 0.7) { const px = x - dir * (13 + u * 10 + (k % 3) * 2), pz = y + 34 - k * 4 + u * 5; S.dot(...C(px, 0, pz), "#b8977c"); S.dot(...C(px + dir, 0, pz), "#e2c8a4"); }
  }
  // 着地の土ぼこり
  if (hop < 0.35) for (const s of [-1, 1]) {
    const d = 15 + hop * 14;
    S.pix(...C(x + s * d, 2, 2), [".aa.", "abba"], { a: "#b8977c", b: "#e2c8a4" });
    S.pix(...C(x + s * (d + 5), 1, 3), ["a.", ".a"], { a: "#b8977c" });
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sifaka_iso;
},
function(){
const nagamochi_chest_iso = (() => {
  // 長持　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 45.3, OY = 53, K = 0.72;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const u = Math.max(0, Math.min(1, 0.5 - Math.cos(ph) * 0.85));
  const open = u * u * (3 - 2 * u) * 1.15;
  const creak = (f > 6 && f < 18) ? (f % 2) * 0.03 : 0;
  const lac = R("#7a3a22"), iron = R("#3a3c50"), W = 24, D = 11;
  // 脚
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) S.box(sx * (W - 4), sy * (D - 3), 2, 3, 2.4, 2, iron);
  // 箱と錦
  S.box(0, 0, 13, W, D, 10, lac, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) {
      if (Math.abs(x) > W - 2 || Math.abs(y) > D - 2) return R("#94633c");
      const i = Math.floor(x + 60) % 10, j = Math.floor(y + 60) % 8;
      if (Math.abs(i - 5) + Math.abs(j - 4) < 3) return R(Math.floor((x + 60) / 10) % 2 ? "#ffd070" : "#90e8d0");
      return R(x < -8 ? "#d02432" : x < 8 ? "#7c3cae" : "#2c4fa0");
    }
    const e = ny > 0.5 ? x : y, m = ny > 0.5 ? W : D;
    if (Math.abs(e) > m - 2.6 || z < 6 || z > 20.6) return iron;
    if (ny > 0.5 && Math.abs(Math.abs(x) - 11) < 1.6) return iron;
    if (ny > 0.5) {
      const r = Math.hypot(x, z - 15);
      if (r < 4.6) return Math.abs(x) < 1 && z < 16 && z > 12.5 ? F("#140e1c") : R("#d89a2c");
    }
    return Math.floor(z) % 4 === 0 && Math.floor(e + 60) % 9 < 5 ? R("#5a2a18") : lac;
  });
  // 金具の鋲
  for (const x of [-22, -11, 11, 22]) for (const z of [7.6, 19]) S.ball(x, D + 0.4, z, 1.1, R("#ffd070"));
  // 蓋（奥を軸に開く）
  S.xf(Rx(open + creak), [0, -D, 23]);
  S.box(0, 0, 26, W + 1, D + 1, 3, R("#94502c"), (x, y, z, nx, ny, nz) => {
    if (nz < -0.5) return R("#c23a20");
    if (Math.abs(x) > W - 2.4 || Math.abs(Math.abs(x) - 11) < 1.8) return iron;
    if (nz > 0.5 && Math.abs(y) > D - 1) return iron;
    return R("#94502c");
  });
  for (const x of [-11, 11]) S.ball(x, D + 1.4, 26, 1.3, R("#ffd070"));
  S.xf(null);
  // 担ぎ棒と吊り金具
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI * 2; S.ball(s * (W + 2.4), Math.cos(a) * 3.2, 13.5 + Math.sin(a) * 3.6, 1.1, R("#d89a2c")); }
  }
  S.chain([[-W - 10, D + 6, 2.6], [W + 10, D + 6, 2.6]], 2.4, 2.4, R("#b8772e"), null, 1);
  for (const s of [-1, 1]) S.ball(s * (W + 11), D + 6, 2.6, 2.8, R("#d89a2c"));
  // 中の輝き
  if (open > 0.4) for (let k = 0; k < 4; k++) {
    const x = -16 + k * 11, z = 27 + ((f + k * 5) % 12);
    S.star(x, 2 - (k % 2) * 4, z, (f + k * 3) % 12 < 6 ? 2 : 1, "#cf8d1e", "#fff09a");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return nagamochi_chest_iso;
},
function(){
const led_bulletin_iso = (() => {
  // 電光掲示板　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 66.1, K = 0.827;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const metal = R("#5e647c");
  // 支柱と台
  S.box(0, 0, 2, 12, 9, 2, R("#8e96ac"));
  S.box(0, 0, 5, 7, 6, 1.2, metal);
  S.cyl(0, 0, 6, 27, 3.6, 3.6, R("#8e96ac"));
  S.box(0, 0, 27.5, 8, 5, 1.6, metal);
  const arrow = [".......##......", ".......###.....", "##########.....", "###########....", "############...", "###########....", "##########.....", ".......###.....", ".......##......"];
  const cloud = [".....####......", "...########....", "..##########...", ".#############.", "###############", ".#############."];
  // 表示器の箱と光の粒
  S.box(0, 0, 41, 29, 6, 12.5, metal, (x, y, z, nx, ny) => {
    if (ny < 0.5) return metal;
    if (Math.abs(x) > 26.4 || Math.abs(z - 41) > 10.4) return Math.abs(Math.abs(x) - 27.8) < 0.8 && Math.abs(Math.abs(z - 41) - 11.4) < 0.8 ? R("#c0c8d8") : metal;
    const cx = Math.floor((x + 26) / 2), cy = Math.floor((51 - z) / 2);
    const fx = (x + 26) / 2 - cx, fy = (51 - z) / 2 - cy;
    const sx = (((cx + Math.round(t * 34)) % 34) + 34) % 34, ax = sx - 1, rx = sx - 18;
    let c = null;
    if (ax >= 0 && ax < 15 && cy >= 0 && cy < 9 && arrow[cy][ax] === "#") c = "#ff9a20";
    if (rx >= 0 && rx < 15 && cy >= 0) {
      if (cy < 6 && cloud[cy][rx] === "#") c = "#5fe070";
      if (cy > 6 && cy < 10 && (rx + 1) % 4 === (cy === 7 ? 2 : cy === 8 ? 1 : 0) && rx > 0 && rx < 14) c = "#4ab8f0";
    }
    if (c) return F(fx > 0.6 && fy > 0.6 ? "#8a5412" : c);
    return F(fx < 0.5 && fy < 0.5 ? "#3a3c50" : "#140e1c");
  });
  // 雨よけと太陽電池
  S.hip(0, 0, 53.5, 56.5, 30.5, 6.6, 27, 4, R("#3a3c50"), (x, y, z, nx, ny, nz) => (nz > 0.5 ? R(Math.floor(x + 60) % 6 === 0 || Math.abs(y) < 0.7 ? "#6cbcf2" : "#1c2a5e") : R("#8e96ac")));
  S.cyl(0, 0, 57, 60, 2, 2, metal);
  const on = f % 12 < 6;
  for (const s of [-1, 1]) {
    const lit = (s < 0) === on;
    S.cyl(s * 21, 0, 57, 59, 4, 4, metal);
    S.ell(s * 21, 0, 59, 3.6, 3.6, 4, lit ? F("#ffb02c") : R("#8a4a20"), (x, y, z) => (z < 59 ? null : lit ? F(x < s * 21 && y > 0 ? "#fff09a" : "#ffb02c") : R("#8a4a20")));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return led_bulletin_iso;
},
function(){
const throne_hall_carpet_iso = (() => {
  // 赤絨毯の王座の間　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52, K = 0.592;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const stone = R("#a9b1c8"), gold = R("#e8a828"), red = R("#c8202c");
  // 床と絨毯（奥の -x へ伸びる）
  S.box(0, 0, -2.5, 30, 26, 2.5, stone, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return R("#5e647c");
    if (Math.abs(y) < 9) return Math.abs(y) > 7.6 ? R("#7c1420") : Math.abs(y) > 6.2 ? gold : R(Math.abs(y) < 3 ? "#d8303c" : "#b81c2a");
    const c = (Math.floor((x + 60) / 7) + Math.floor((y + 60) / 7)) % 2;
    return R(c ? "#a9b1c8" : "#8e96ac");
  });
  // 奥の壁（-x）と左の壁（-y）
  const wallPat = (u, z) => (Math.floor(z) % 6 === 0 || Math.floor(u + 60 + (Math.floor(z / 6) % 2) * 5) % 10 === 0 ? R("#6c7494") : R("#8e96ac"));
  S.box(-31.5, 0, 21, 1.5, 26, 23.5, R("#8e96ac"), (x, y, z, nx) => {
    if (nx < 0.5) return R("#8e96ac");
    // アーチ窓
    const inA = (w, h) => Math.abs(y) < w && z > 24 && (z < h || Math.hypot(y, z - h) < w);
    if (inA(5.4, 33)) return Math.abs(y) < 0.7 || Math.abs(z - 31) < 0.7 ? R("#3a3c50") : F(y + z > 34 && y + z < 38 ? "#ffffff" : "#8cd0f8");
    if (inA(6.8, 33)) return gold;
    return wallPat(y, z);
  });
  S.box(0, -27.5, 21, 30, 1.5, 23.5, R("#8e96ac"), (x, y, z, nx, ny) => {
    if (ny < 0.5) return R("#8e96ac");
    const k = (x + 60) % 20;
    if (k > 7 && k < 13 && z > 20 && z < 34 && (z < 31 || Math.abs(k - 10) < (34 - z))) return Math.abs(k - 10) < 0.8 || z > 30 ? gold : F("#c2ecff");
    return wallPat(x, z);
  });
  // 段と玉座
  S.box(-22, 0, 1.5, 9, 13, 1.5, stone, (x, y, z, nx, ny, nz) => (Math.abs(y) < 7 ? (Math.abs(y) > 5.8 ? gold : red) : stone));
  S.box(-24, 0, 4.2, 6, 10, 1.4, stone, (x, y, z) => (Math.abs(y) < 6 ? red : stone));
  S.box(-27, 0, 18, 1.8, 7.4, 13, gold, (x, y, z, nx) => (nx > 0.5 && Math.abs(y) < 5.2 && z > 10 && z < 29 ? R(Math.abs(y) < 3 ? "#d8303c" : "#a6182a") : gold));
  S.ell(-27, 0, 31, 2, 6, 4.4, gold);
  S.ball(-27, 0, 36, 2.4, R("#d02432"));
  S.box(-23.5, 0, 8.4, 4.4, 6, 2.6, gold);
  S.box(-23, 0, 11.6, 3.8, 4.4, 1, red);
  for (const s of [-1, 1]) { S.box(-23.5, s * 6.6, 13, 4, 1.4, 3, gold); S.ball(-20, s * 6.6, 16.4, 2, R("#ffd070")); S.ball(-27, s * 7.4, 32, 2.2, R("#ffd070")); }
  // 垂れ幕（奥の壁の両側）
  for (const s of [-1, 1]) {
    for (let k = 0; k < 8; k++) {
      const z = 37 - k * 3, w = k > 1 ? Math.sin(k * 0.8 - ph * 2 + s) * 0.7 : 0;
      S.box(-29, s * 16 + w, z, 0.9, k === 7 ? 2.4 : 4, 1.6, R("#b81c2a"), (x, y, zz) => (Math.abs(y - s * 16 - w) > 2.8 || (zz > 24 && zz < 29 && Math.abs(y - s * 16 - w) + Math.abs(zz - 26.5) < 2.8) ? gold : R("#c8202c")));
    }
    S.box(-28.6, s * 16, 39, 1.2, 5.4, 1, gold);
  }
  // 列柱
  for (const [x, y] of [[-12, -20], [10, -20], [2, 22], [22, 22]]) {
    const h = y > 0 ? 17 : 38;
    S.box(x, y, 2, 4, 4, 2, gold);
    S.cyl(x, y, 4, h, 2.8, 2.8, R("#dfe4f2"), (a, b) => (Math.floor(Math.atan2(b - y, a - x) * 4 + 20) % 2 ? R("#dfe4f2") : R("#b8c0d8")));
    S.box(x, y, h + 1.6, 4, 4, 1.8, gold);
  }
  // 燭台と窓の光
  for (const [x, y, k] of [[22, -13, 0], [12, 12, 2], [-8, -12, 4], [20, -21, 1]]) {
    S.cyl(x, y, 0, 1.6, 2.8, 2.8, gold);
    S.cyl(x, y, 1.6, 9, 1, 1, gold);
    S.cyl(x, y, 9, 10, 2.4, 2.4, gold);
    S.cyl(x, y, 10, 13, 1.2, 1.2, F("#fff8e6"));
    const fl = (f + k) % 6;
    S.pix(x, y, 16, fl < 2 ? [".b.", ".a.", "aba", "cbc", ".c."] : fl < 4 ? ["b..", ".a.", "aba", "cbc", ".c."] : ["..b", ".aa", "aba", "cbc", ".c."], { a: "#ffd070", b: "#fff09a", c: "#f07a1c" });
    if ((fl + k) % 3) S.dot(x, y, 20 + (fl % 3), "#f07a1c", fl - 3, 0);
  }
  const drift = Math.sin(ph) * 2;
  for (let n = 0; n < 16; n++) {
    const d = n * 1.6, y = -3 + (n % 4) * 2 + drift;
    S.dot(-29 + d, y, 27 - d * 0.75, "#fff09a");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return throne_hall_carpet_iso;
},
function(){
const sea_stack_iso = (() => {
  // 海に立つ奇岩　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53.9, K = 0.692;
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
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  // 海のかたまり
  S.box(0, 0, 3, 25, 25, 3, R("#2c4fa0"), (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return z > 4.4 ? R("#6cbcf2") : z < 2 ? R("#1c2a5e") : R("#2c4fa0");
    const w = Math.sin((x - y) * 0.22 + Math.sin((x + y) * 0.2) - ph * 3);
    return R(w > 0.86 ? "#c2ecff" : w > 0.45 ? "#3d82d6" : "#2c5cae");
  });
  // 岩の塔
  const rock = R("#6a5040");
  const strata = (k) => (x, y, z) => {
    const n = Math.sin(x * 0.7 + Math.sin(z * 0.5) * 2 + k) + Math.sin(y * 0.6 + z * 0.35);
    return n > 1.15 ? R("#8a6c54") : n < -1.1 ? R("#3e2c2c") : Math.floor(z + Math.sin(x * 0.4) * 1.5) % 7 === 0 ? R("#4e3830") : rock;
  };
  const poly = (cx, cy, r, o) => [0, 1, 2, 3, 4, 5, 6].map(k => { const a = k / 7 * Math.PI * 2 + o, q = r * (1 + 0.16 * Math.sin(k * 2.7 + o * 3)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
  S.vpr(4, 15, poly(0, 0, 13, 0.3), rock, strata(0));
  S.vpr(14, 26, poly(-1, 0, 10.4, 0.8), rock, strata(1));
  S.vpr(25, 38, poly(0, -1, 8.8, 0.1), rock, strata(2));
  S.vpr(37, 47, poly(-1, -1, 9.6, 0.6), rock, strata(3));
  S.vpr(4, 13, poly(11, -9, 4.6, 0.2), rock, strata(4));
  // 頂の緑
  for (const [x, y, z, r, h] of [[-4, 0, 48, 7, 4.4], [3, -3, 48.6, 6.4, 4.4], [0, 3, 47.6, 6.4, 3.8], [-1, -2, 51, 5.4, 4]]) {
    S.ell(x, y, z, r, r, h, R("#3a9a44"), (a, b, c) => {
      const n = Math.sin(a * 1.7) + Math.sin(b * 1.7) + Math.sin(c * 2);
      return R(n > 1.1 ? "#6cc84a" : n < -1.1 ? "#1f6b3a" : "#3a9a44");
    });
  }
  // 根元で砕ける白波
  const surge = (Math.sin(ph * 3) + 1) / 2;
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2, b = (Math.sin(ph * 3 + k * 1.7) + 1) / 2;
    S.ell(Math.cos(a) * 13.6, Math.sin(a) * 13.6, 6, 3, 3, 1.4 + b * 2.4, R("#eef8ff"));
  }
  for (const [a, o] of [[2.2, 0], [0.8, 0.35], [-0.4, 0.7]]) {
    for (let k = 0; k < 5; k++) {
      const u = (t * 3 + k / 5 + o) % 1, d = 14 + u * 7 + surge;
      S.pix(Math.cos(a + (k - 2) * 0.16) * d, Math.sin(a + (k - 2) * 0.16) * d, 8 + Math.sin(u * Math.PI) * (6 + k % 3 * 3), ["ab", "bc"], { a: "#ffffff", b: "#c2ecff", c: "#6cbcf2" });
    }
  }
  // 周回する海鳥
  for (let k = 0; k < 3; k++) {
    const a = ph + k * Math.PI * 2 / 3;
    const x = Math.cos(a) * 22, y = Math.sin(a) * 22, z = 37 + (k - 1) * 8 + Math.sin(a * 2) * 2;
    const up = (f + k * 3) % 12 < 6;
    S.pix(x, y, z, up ? ["ca.......ac", ".aa.....aa.", "..aaa.aaa..", "....aaa....", ".....b....."] : ["...........", "....aaa....", "..aaaaaaa..", ".aa..a..aa.", "ca.......ac"], { a: "#ffffff", b: "#f0a030", c: "#5e647c" });
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sea_stack_iso;
}
]);
