window.pixelBatch("4831-iso",[
function(){
const tip_jar_button_iso = (() => {
  // 投げ銭を送る　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.4, OY = 59.3, K = 0.806;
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
  const k = f % 24, press = k < 4 ? 2 : 0, hit = k >= 16 && k < 22;
  const sq = hit ? [2, 1, -2, -1, 1, 0][k - 16] : 0;
  const J = [8, -14], B = [-6, 14];
  // ボタン（厚みのある角丸の板）
  const rr = (cx, cy, hx, hy, c) => [[cx - hx + c, cy - hy], [cx + hx - c, cy - hy], [cx + hx, cy - hy + c], [cx + hx, cy + hy - c], [cx + hx - c, cy + hy], [cx - hx + c, cy + hy], [cx - hx, cy + hy - c], [cx - hx, cy - hy + c]];
  S.vpr(0, 3, rr(B[0], B[1], 15, 11, 5), R("#9c2c5c"));
  S.vpr(3, 9 - press, rr(B[0], B[1], 14, 10, 5), R("#f0689a"), (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return R("#d84c80");
    const u = (x - B[0]) * 0.75, v = (y - B[1]) * 0.75;
    const p = (u - v) / 5.2, q = -(u + v) / 5.2;
    const h = p * p + q * q - 1;
    return h * h * h - p * p * q * q * q < 0 ? F("#ffffff") : R("#f0689a");
  });
  if (press) { S.star(B[0] - 17, B[1], 8, 2, "#d84c80", "#ff7ca4"); S.star(B[0] + 15, B[1] - 12, 14, 2, "#d84c80", "#ff7ca4"); }
  // 瓶（中に硬貨）
  const r = 12.5 + sq, h = 30 - sq;
  S.cyl(J[0], J[1], 0, h, r, r, R("#b4d6ee"), (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return R("#d8ecfa");
    const a = Math.atan2(y - J[1], x - J[0]);
    if (a > 1.45 && a < 1.75 && z > 5) return F("#ffffff");
    if (z < 13 + 2 * Math.sin(a * 4)) {
      const cz = z % 4.4, ca = (a * r + (Math.floor(z / 4.4) % 2) * 3.5 + 70) % 7;
      return R(cz < 1 || ca < 1 ? "#8a5412" : cz > 2.8 ? "#ffd070" : "#cf8d1e");
    }
    return R("#b4d6ee");
  });
  S.cyl(J[0], J[1], h, h + 3, r - 3, r - 3, R("#e2f2fc"));
  S.cyl(J[0], J[1], h + 3, h + 6, r - 1.5, r - 1.5, R("#c0c8d8"), (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x - J[0] - (y - J[1])) < 12 && Math.abs(x - J[0] + (y - J[1])) < 2.6 ? F("#251728") : R("#c0c8d8")));
  // 飛ぶ硬貨
  if (k >= 2 && k < 18) {
    const at = u => [B[0] + (J[0] - B[0]) * u, B[1] + (J[1] - B[1]) * u, 14 + (h - 6) * u + Math.sin(u * Math.PI) * 26];
    const u = (k - 2) / 15, p = at(u);
    const turn = [0, 0.7, 1.45, -0.7][f % 4];
    S.xf(Rz(turn), p);
    S.xf(mulZX(turn), p);
    S.cyl(p[0], p[1], p[2] - 1.3, p[2] + 1.3, 5.6, 5.6, R("#ffc23a"), (x, y, z, nx, ny, nz) => (Math.abs(nz) > 0.5 && Math.abs(x - p[0]) < 1.2 && Math.abs(y - p[1]) < 3 ? R("#cf8d1e") : R("#ffc23a")));
    S.xf(null);
    for (let n = 1; n < 5; n++) { const v = u - n * 0.06; if (v > 0) S.dot(...at(v), n < 3 ? "#cf8d1e" : "#ffd070"); }
  }
  // 舞うハート
  for (let n = 0; n < 2; n++) {
    const u = ((f + 6 + n * 12) % 24) / 24;
    if (u >= 0.85) continue;
    const s = u < 0.15 ? 0.6 : 1;
    const x = J[0] + (n ? 9 : -9) + 1.5 * Math.sin(u * 7), y = J[1] + (n ? -5 : 5), z = 40 + u * 15;
    for (const e of [-1, 1]) S.ball(x + e * 2.2 * s, y - e * 2.2 * s, z, 2.9 * s, R("#ff5c8c"));
    S.chain([[x, y, z - 0.6 * s], [x, y, z - 4.6 * s]], 3 * s, 0.6, R("#ff5c8c"), null, 0.7);
  }
}
function mulZX(a) { // 硬貨を立ててから回す
  const c = Math.cos(a), s = Math.sin(a);
  return [c, 0, s, s, 0, -c, 0, 1, 0];
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tip_jar_button_iso;
},
function(){
const bouillabaisse_iso = (() => {
  // ブイヤベース　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55.3, K = 0.793;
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
  const pot = R("#d9622a");
  // 持ち手
  for (const s of [-1, 1]) S.chain([[s * 22, -s * 8, 17], [s * 26, -s * 13, 18], [s * 26, -s * 18, 18], [s * 17, -s * 19, 17]].map(p => [p[0] * 0.95, p[1] * 0.95, p[2]]), 2.2, 2.2, R("#c0c8d8"), null, 1);
  // 鍋
  S.cyl(0, 0, 0, 3, 20, 23, pot);
  S.cyl(0, 0, 3, 18, 23, 25, pot, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) { const r = Math.hypot(x, y); return r > 22.6 ? R("#f6e6c4") : R(Math.sin(x * 0.7 + ph * 2) + Math.sin(y * 0.8 - ph) > 1.3 ? "#ffb448" : "#f07a1c"); }
    return Math.abs(z - 7) < 1 ? R("#f6e6c4") : pot;
  });
  // 白身魚の頭
  S.ell(-10, -5, 23, 9, 7.5, 9.5, R("#d8dee8"), (x, y, z) => (z < 20 ? R("#ffffff") : z > 28 ? R("#8e96ac") : R("#d8dee8")));
  S.chain([[-12, -7, 29], [-15, -10, 36]], 3.4, 0.8, R("#8e96ac"));
  S.ball(-6, 1.5, 27, 3, R("#ffd070"));
  S.ball(-5.2, 3.5, 27, 1.8, F("#251728"));
  S.dot(-5, 6, 28.5, "#ffffff");
  S.line([-9, 3, 19], [-3, 2, 20], "#8e96ac");
  // 海老
  S.chain([[6, -13, 19], [11, -13, 25], [14, -8, 29], [14, -1, 28], [11, 4, 23]], 4.6, 2.4, R("#e8402c"), (x, y, z) => (Math.floor(y * 0.55 + z * 0.3 + 40) % 2 ? R("#e8402c") : R("#ff7a50")), 1.2);
  S.chain([[11, 4, 23], [9, 8, 20]], 2, 3.2, R("#ff7a50"));
  S.ball(8, -10, 23, 1.5, F("#251728"));
  const tw = Math.sin(ph * 2) * 1.5;
  S.line([6, -13, 22], [-1 + tw, -16, 38], "#e8402c");
  S.line([7, -12, 22], [5 + tw, -17, 40], "#c23a20");
  // 黒い二枚貝
  const op = o => Math.max(0, Math.min(1, Math.sin(ph + o) * 2 + 0.5)) * 5;
  [[0, 3, 0], [-9, 13, 2.2], [13, 9, 4.3]].forEach(([x, y, o]) => {
    const open = op(o);
    S.ell(x, y, 19, 6.4, 5.4, 3, R("#3a3c50"));
    if (open > 0.4) {
      S.ell(x, y, 21, 4, 3.2, 1.6, R("#f07a1c"));
      S.ell(x - open * 0.3, y - open * 0.5, 21 + open, 6.2, 4.2, 2.2, R("#3a3c50"), (a, b, c) => (c < 20.6 + open ? R("#dec3d3") : R("#3a3c50")));
    } else S.ell(x, y, 21, 6.2, 5.2, 2.6, R("#3a3c50"), (a, b) => (Math.abs(a - x - (b - y)) < 1 ? R("#8e96ac") : R("#3a3c50")));
  });
  // 香草
  for (const [x, y] of [[5, 14], [3, -5], [17, 3], [-16, 6]]) { S.ball(x, y, 19.5, 1.5, R("#3a9a44")); S.ball(x + 2, y, 19.5, 1.2, R("#6cc84a")); }
  S.steam(-4, 8, 30, 15, t * 2, 0);
  S.steam(-18, 4, 32, 13, t * 2 + 0.4, 2);
  S.steam(12, -16, 35, 14, t * 2 + 0.7, 4);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bouillabaisse_iso;
},
function(){
const matamata_turtle_iso = (() => {
  // マタマタ亀　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 45.3, OY = 44.3, K = 0.794;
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
  const reach = Math.max(0, Math.sin(ph - 0.6)) * 5, suck = f >= 8 && f < 30;
  const bob = Math.sin(ph * 2) * 0.7, leg = Math.sin(ph * 2) * 1.8;
  const skin = R("#8a7048"), skinD = R("#6a5436");
  // 尾と脚
  S.chain([[0, -17, 9], [1, -24 - leg * 0.3, 6]], 2.6, 0.7, skin);
  for (const [sx, sy, p] of [[-1, -1, -1], [1, -1, 1], [-1, 1, 1], [1, 1, -1]]) {
    const x = sx * 15, y = sy * 9 - 4 + leg * p;
    S.chain([[sx * 8, sy * 8 - 4, 9], [x, y + sy * 2, 3]], 4.6, 3.4, sx + sy > 0 ? skin : skinD);
    for (let k = -1; k <= 1; k++) S.ball(x + k * 2.2 + sx, y + sy * 3 + 1.6 - Math.abs(k), 1.4, 1.1, R("#e2c8a4"));
  }
  // 首
  const hy = 17 + reach, hz = 11 + bob;
  S.chain([[0, 6, 11], [0, hy - 4, hz]], 5.8, 4.4, skin, (x, y) => (Math.floor(y * 0.6 + 40) % 3 === 0 ? skinD : skin), 1.2);
  for (const s of [-1, 1]) for (let y = 10; y < hy - 4; y += 4) S.ball(s * 5, y, hz - 2, 1.3, R("#b8977c"));
  // 甲羅
  const shell = R("#6a4428");
  S.ell(0, -6, 10, 17, 16, 5, R("#b8772e"), (x, y) => (Math.floor(Math.atan2(y + 6, x) * 6 + 30) % 2 ? R("#94633c") : R("#b8772e")));
  S.ell(0, -6, 12, 15, 14, 9, shell, (x, y, z) => {
    const a = Math.abs((x + 30) % 8 - 4), b = Math.abs((y + 36) % 8 - 4);
    return a > 3.3 || b > 3.3 ? R("#3e2618") : shell;
  });
  for (const [x, y, z, h] of [[0, -16, 18, 7], [0, -8, 20, 8], [0, 1, 19, 7], [-8, -12, 17, 6], [8, -12, 17, 6], [-9, -2, 17, 6], [9, -2, 17, 6]]) S.cyl(x, y, z - 2, z + h - 1, 4.2, 0.4, R("#94633c"));
  // 枯れ葉のような三角の頭
  S.vpr(hz - 2.6, hz + 2.2, [[-11, hy - 3], [-3, hy - 5], [3, hy - 5], [11, hy - 3], [3, hy + 9], [-3, hy + 9]], R("#a2844e"), (x, y, z, nx, ny, nz) => {
    if (nz > 0.5 && (Math.abs(x) < 0.8 || Math.abs(Math.abs(x) * 0.7 - (y - hy + 2) % 5) < 0.6)) return R("#6a5436");
    return R("#a2844e");
  });
  for (const s of [-1, 1]) { S.chain([[s * 6, hy - 3, hz], [s * 12, hy - 4, hz + 2]], 1.8, 0.5, R("#a2844e")); S.ball(s * 3.6, hy + 4, hz + 2.6, 1.9, F("#ffd070")); S.ball(s * 3.6, hy + 4.6, hz + 3.4, 0.9, F("#251728")); }
  // 筒の鼻
  S.chain([[0, hy + 8, hz], [0, hy + 14, hz + 0.6]], 1.6, 1.1, skin, null, 0.7);
  const open = suck && f % 6 < 4 ? 2 : 0;
  S.box(0, hy + 2, hz - 3.6 - open, 3.6, 5, 0.9, R("#6a5436"));
  if (open) S.box(0, hy + 2, hz - 3, 2.8, 4.6, 0.7, F("#6e0f1e"));
  // 小魚
  const u = f < 30 ? f / 30 : -1;
  const fish = (x, y, z, s) => {
    S.ell(x, y, z, 2.2 * s, 4.4 * s, 2.6 * s, R("#6cbcf2"));
    S.chain([[x, y + 3.5 * s, z], [x, y + 6.5 * s, z]], 0.8 * s, 2.4 * s, R("#3d82d6"), null, 0.8);
    S.dot(x + 2.2 * s, y - 2 * s, z + 0.6, "#140e1c");
  };
  const my = hy + 14;
  if (u >= 0) {
    const s = u > 0.8 ? 0.65 : 1;
    fish(5 * (1 - u), 36 - u * u * (36 - my - 2), 5 + u * u * (hz - 5) + Math.sin(f) * 0.7, s);
  } else if (f > 34) fish(5, 36, 5 + Math.sin(ph * 4), Math.min(1, (f - 34) / 6 + 0.4));
  if (suck) for (let k = 0; k < 3; k++) { const d = (k * 5 - f * 2 + 600) % 12; S.dot((k - 1) * 3, my + 2 + d, hz + (k - 1) * 2, "#6cbcf2"); S.dot((k - 1) * 3, my + 3 + d, hz + (k - 1) * 2, "#c2ecff"); }
  for (let k = 0; k < 3; k++) {
    const u2 = (t * 2 + k / 3) % 1;
    S.pix(-13, 14 + k * 4, 16 + u2 * 18, [".aa.", "a..b", "a..a", ".aa."], { a: "#6cbcf2", b: "#ffffff" });
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return matamata_turtle_iso;
},
function(){
const barong_iso = (() => {
  // 聖獣バロン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.7, OY = 58, K = 0.96;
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
  const clack = [0, 1, 3, 5, 5, 3, 0, 0][f % 8] * (f % 24 < 16 ? 1 : 0), sw = Math.sin(ph * 2);
  const red = R("#c8281e"), gold = R("#e8a828"), white = R("#f0eadc"), shade = R("#c8bcae");
  // 白いふさ毛
  [[-18, -4, 26], [18, -4, 26], [-20, -3, 16], [20, -3, 16], [-18, 0, 7], [18, 0, 7], [-11, 2, 3], [11, 2, 3], [0, 1, 2], [-13, -8, 30], [13, -8, 30], [0, -10, 24]].forEach(([x, y, z], k) => {
    const d = Math.sin(ph * 2 + k) * 1.3;
    const pat = (a, b, c) => (Math.floor(a * 0.9 + 40 + Math.sin(c * 0.6)) % 3 === 0 ? shade : white);
    S.ell(x, y, z, 7.5, 7, 7, white, pat);
    S.chain([[x, y + 2, z - 3], [x * 1.18 + d, y + 3, z - 10]], 3.6, 0.8, white, pat);
  });
  // 耳の扇飾り
  for (const s of [-1, 1]) {
    S.fpr(-2, 2, s < 0 ? [[-26, 30], [-18, 27], [-17, 42], [-21, 40], [-26, 44]] : [[18, 27], [26, 30], [26, 44], [21, 40], [17, 42]], gold, (x, y, z) => (Math.hypot(Math.abs(x) - 22, z - 35) < 2.6 ? R("#c8281e") : gold));
    S.ball(s * 23 + sw, 2, 24, 2.4, gold);
  }
  // 冠
  for (let k = -3; k <= 3; k++) {
    const x = k * 5.6, z = 43 - Math.abs(k) * 1.8;
    S.cyl(x, -2, z - 3, z + 9 - Math.abs(k), 3.8, 0.4, gold);
    S.ball(x, 1.6, z, 1.6, R(k % 2 ? "#35b8a8" : "#c8281e"));
  }
  S.ell(0, 0, 39, 17, 8, 5, gold, (x, y, z) => (Math.abs(z - 38) < 0.8 ? R("#c8281e") : gold));
  // 顔
  S.ell(0, 0, 27, 16, 11, 13, red);
  // 口の中と舌
  S.box(0, 5, 15 - clack / 2, 10, 5, 2.5 + clack / 2, F("#3a1020"));
  S.ell(0, 9, 14 - clack, 5, 5, 1.6, R("#f0506a"));
  // 下あご
  S.ell(0, 5, 9 - clack, 14, 9, 4.4, red, (x, y, z) => (z < 7.4 - clack ? gold : red));
  for (let x = -7.5; x <= 7.5; x += 3.8) S.box(x, 12.4, 13 - clack, 1.3, 1, 1.6, F("#fff8e6"));
  for (const s of [-1, 1]) S.cyl(s * 10.5, 11, 12 - clack, 19 - clack, 1.8, 0.2, F("#ffffff"));
  // 上の歯と金の唇
  S.ell(0, 9, 20.5, 14, 6, 2.2, gold);
  for (let x = -7.5; x <= 7.5; x += 3.8) S.box(x, 13.6, 18, 1.3, 1, 1.8, F("#fff8e6"));
  for (const s of [-1, 1]) S.cyl(s * 10.5, 12.6, 13, 20, 0.2, 1.9, F("#ffffff"));
  // 鼻と目と眉
  S.ell(0, 11.5, 25, 6, 4.5, 3.8, red);
  for (const s of [-1, 1]) {
    S.ball(s * 2.6, 15.4, 25.4, 1.4, F("#3a1020"));
    S.ell(s * 7.6, 9, 31, 5, 3.6, 4.8, F("#fff8e6"));
    S.ball(s * 7.6 + sw * 0.6, 12.2, 31, 2.7, F("#f07a1c"));
    S.ball(s * 7.6 + sw * 0.6, 14, 31.4, 1.6, F("#140e1c"));
    S.chain([[s * 2.5, 10, 35], [s * 8, 11, 37.5], [s * 14.5, 7, 35.5]], 2, 1, gold);
  }
  // 鏡の飾り
  for (const x of [-9, 0, 9]) S.ball(x, 8, x ? 39 : 40.5, 2.6, R("#6cbcf2"));
  const sp = [[0, 10, 42], [-9, 10, 40], [9, 10, 40], [-23, 4, 38], [23, 4, 38], [0, 0, 52]][(f >> 3) % 6];
  S.star(sp[0], sp[1], sp[2], [1, 2, 3, 4, 4, 3, 2, 1][f % 8], "#fff09a", "#ffffff");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return barong_iso;
},
function(){
const fur_anorak_iso = (() => {
  // 毛皮縁のアノラック　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.4, OY = 62.1, K = 0.746;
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
  const sw = Math.sin(ph * 2), coat = R("#c8282c"), dk = R("#a01c28");
  // 袖と袖口
  for (const s of [-1, 1]) {
    S.chain([[s * 11, 0, 32], [s * 20, 1, 22], [s * 22, 2, 14]], 6, 5, s < 0 ? coat : dk);
    S.cyl(s * 22.4, 2.2, 9, 14, 6.4, 6.4, R("#f0e4d0"), (x, y, z) => (Math.floor(Math.atan2(y - 2.2, x - s * 22.4) * 5 + 20) % 3 === 0 ? R("#b8977c") : R("#f0e4d0")));
    S.ell(s * 22.6, 2.4, 6, 3.6, 3.6, 3.6, R("#5a3222"));
  }
  // 胴（裾広がり）
  S.cyl(0, 0, 0, 36, 17, 11.5, coat, (x, y, z, nx, ny, nz) => {
    const a = Math.atan2(y, x), u = a * 16;
    if (Math.abs(a - Math.PI / 2) < 0.07 && z < 30) return R("#5a1020");
    if (z < 3) return R("#f0e4d0");
    if (z > 5 && z < 15) {
      if (z < 6.4 || z > 13.6) return R("#2c4fa0");
      const p = Math.abs(((u + 700) % 7) - 3.5) + Math.abs(z - 10);
      return R(p < 1.5 ? "#f07a1c" : p < 3 ? "#2c4fa0" : "#fff8e6");
    }
    if (z > 18 && z < 21 && Math.abs(Math.abs(a - Math.PI / 2) - 0.55) < 0.28) return R("#7c1420");
    return coat;
  });
  // フード
  S.ell(0, -2, 45, 14, 12, 14, coat, (x, y, z) => (Math.abs(x) < 0.8 && z > 50 ? dk : coat));
  // 顔の開口部
  S.ell(0, 6.6, 43, 8, 5, 9, F("#3a0e1a"), (x, y, z) => (z < 40 ? F("#5a1a26") : F("#2a0a16")));
  // 毛皮の縁取り
  for (let k = 0; k < 18; k++) {
    const a = k / 18 * Math.PI * 2, x = Math.cos(a) * 10.5, z = 43 + Math.sin(a) * 11.5;
    const w = Math.sin(ph * 2 + k * 1.3);
    const fur = R(Math.sin(a) > -0.2 ? "#eadcc4" : "#c8ac8c");
    S.ball(x, 9.6, z, 3.7, fur);
    S.chain([[x, 10, z], [x * 1.42 + w, 10, 43 + (z - 43) * 1.4 + w * 0.6]], 1.9, 0.5, fur, null, 0.8);
  }
  // ひも
  for (const s of [-1, 1]) {
    const x = s * 4, d = sw * 1.4;
    S.chain([[x, 12, 33], [x + d, 15, 24]], 0.7, 0.7, F("#fff8e6"), null, 0.6);
    S.ball(x + d, 15, 22, 2.4, R("#f6f0e4"));
  }
  // 雪
  const pts = [[-27, -4], [-18, 16], [26, -10], [21, 12], [-26, 8], [28, 0], [-6, 22], [12, 20], [-14, -18], [10, -20]];
  pts.forEach(([x, y], k) => {
    const u = (t + k * 0.137) % 1, z = 60 - u * 58, d = Math.sin(u * 9 + k) * 2;
    if (k % 3 === 0) S.star(x + d, y - d, z, 2, "#6cbcf2", "#c2ecff");
    else S.pix(x + d, y - d, z, ["ab", "ba"], { a: "#6cbcf2", b: "#c2ecff" });
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fur_anorak_iso;
},
function(){
const khao_man_gai_iso = (() => {
  // カオマンガイ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 33.1, OY = 52.8, K = 0.683;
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
  // 皿
  S.cyl(0, 0, 0, 2, 24, 27, R("#c0c8d8"));
  S.cyl(0, 0, 2, 4, 28, 29, R("#eef2f8"), (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 24 ? R("#ffffff") : R("#eef2f8")));
  // ご飯の山
  const rice = R("#f6eccc");
  S.ell(-8, -8, 4, 15, 14, 14, rice, (x, y, z) => {
    if (z < 4) return null;
    const h = (Math.floor(x * 0.9 + 40) * 7 + Math.floor(y * 0.9 + 40) * 5 + Math.floor(z) * 3) % 13;
    return h < 2 ? R("#e2c890") : h === 5 ? R("#fffdf4") : rice;
  });
  // 蒸し鶏の切り身（斜めにずらして重ねる）
  for (let k = 4; k >= 0; k--) {
    const x = -4 + k * 5.4, y = 9 - k * 5.4, z = 9 + (4 - k) * 0.5;
    S.xf(mul(Rz(-Math.PI / 4), Ry(0.55)), [x, y, z]);
    S.ell(x, y, z, 3, 9.6, 6.6, R("#f8e6c4"), (a, b, c) => {
      const q = Math.hypot((b - y) / 9.6, (c - z) / 6.6);
      if (c - z > 2.6 && q > 0.6) return R("#e0982c");
      if (q > 0.82) return R("#eccf9c");
      return Math.floor(b * 0.5 + c * 0.9 + 60) % 5 === 0 ? R("#f0d4a4") : R("#fdf0d4");
    });
    S.xf(null);
  }
  // かけたれ
  const run = Math.sin(ph) * 1.5 + 1.5, sauce = R("#7a3a16");
  S.chain([[0, 7, 15.6], [5, 2, 17]], 2, 1.6, sauce);
  S.chain([[11, -4, 16], [15, -8, 15]], 1.8, 1.4, sauce);
  S.chain([[3, 6, 15], [5, 10, 11 - run]], 1.3, 1.5, sauce, null, 0.7);
  S.chain([[14, -6, 14], [17, -3, 10 - run * 0.7]], 1.2, 1.4, sauce, null, 0.7);
  // きゅうり
  for (let k = 0; k < 4; k++) {
    const x = -15 + k * 6, y = 13 + Math.sin(k / 3 * Math.PI) * 4;
    S.cyl(x, y, 4 + k * 0.3, 6.4 + k * 0.3, 4.8, 4.8, R("#2e7a34"), (a, b, c, nx, ny, nz) => {
      if (nz < 0.5) return R("#2e7a34");
      const r = Math.hypot(a - x, b - y);
      return R(r > 3.7 ? "#2e7a34" : r > 2.2 ? "#b4ec6a" : Math.floor(Math.atan2(b - y, a - x) * 3 + 10) % 2 ? "#d8f4a0" : "#90c850");
    });
  }
  // 香菜
  for (const [x, y, z] of [[-9, -5, 18], [-7, -8, 18.4], [-6, -4, 17.4]]) S.ball(x, y, z, 2, R("#3a9a44"));
  S.ball(-8, -6, 19.6, 1.4, R("#6cc84a"));
  // たれの小さじ
  S.ell(16, -26, 30, 6.5, 6.5, 3, R("#eef2f8"), (x, y, z, nx, ny, nz) => (z > 31 && Math.hypot(x - 16, y + 26) < 4.6 ? R("#7a3a16") : R("#eef2f8")));
  S.chain([[19, -30, 31], [20, -40, 37]], 2, 1.4, R("#c0c8d8"));
  const dy = (f % 12) / 12;
  S.chain([[14, -20, 29], [13.5, -19, 26]], 0.9, 1, sauce, null, 0.6);
  S.ell(13, -18, 25 - dy * dy * 11, 1.4, 1.4, 2.2, sauce);
  S.steam(-19, -2, 21, 16, t * 2, 0);
  S.steam(-6, -18, 24, 15, t * 2 + 0.45, 2);
  S.steam(21, -6, 22, 12, t * 2 + 0.7, 4);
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
return khao_man_gai_iso;
},
function(){
const ekiben_vendor_iso = (() => {
  // 駅弁の立ち売り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 44.1, OY = 69.3, K = 1.029;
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
  const bob = Math.sin(ph * 4) * 0.8, up = Math.sin(ph * 2) * 2;
  const happi = R("#2c4fa0"), skin = R("#ffcba0"), wood = R("#b8772e");
  // 脚と靴
  for (const s of [-1, 1]) {
    S.cyl(s * 5, 0, 2, 16, 3.8, 3.8, R("#3a3c50"));
    S.ell(s * 5, 2, 2.4, 4.4, 5.6, 2.4, R("#7e4a30"));
  }
  // 法被
  S.cyl(0, 0, 13, 34 + bob, 12, 8.5, happi, (x, y, z) => {
    if (y > 0 && Math.abs(x) < 2.4) return R(z > 26 ? "#ffcba0" : "#fff8e6");
    if (y > 0 && Math.abs(x) < 4) return R("#fff8e6");
    if (z < 17 && Math.floor(Math.atan2(y, x) * 6 + 30) % 2) return R("#fff8e6");
    return happi;
  });
  // 左腕（箱を支える）
  S.chain([[-8, 1, 30 + bob], [-15, 5, 23], [-13, 11, 20]], 3.8, 3.2, happi);
  S.ball(-12.5, 12, 19.5 + bob, 2.8, skin);
  // 掲げる腕と弁当
  S.chain([[8, 0, 31 + bob], [15, 2, 29 + up]], 3.8, 3.2, happi);
  S.chain([[15, 2, 30 + up], [17, 1, 41 + up]], 2.6, 2.4, skin);
  S.box(17, 0, 47 + up, 7, 6, 3.4, R("#e2c890"), (x, y, z) => (Math.abs(x - 17) < 2 ? R(z > 49 + up && Math.abs(y) < 2 ? "#fff8e6" : "#d02432") : z > 48 + up && z < 49 + up ? R("#8a5412") : R("#e2c890")));
  S.ball(17, 1, 43 + up, 3, skin);
  // 頭
  const hz = 43 + bob;
  S.ell(0, 0, hz, 10.5, 10, 9.5, skin);
  S.ell(0, -3, hz + 1, 10.8, 8.4, 9, R("#3e2618"), (x, y) => (y > 2 ? null : R("#3e2618")));
  const blink = f % 24 === 20 || f % 24 === 21, shout = f % 12 < 7;
  for (const s of [-1, 1]) {
    if (blink) S.ell(s * 4, 9.6, hz, 1.8, 0.8, 0.6, F("#251728"));
    else { S.ell(s * 4, 9.4, hz + 0.6, 1.6, 1.2, 2.2, F("#251728")); S.dot(s * 4 - 0.6, 11, hz + 1.8, "#ffffff"); }
    S.ell(s * 6.8, 7.4, hz - 2.6, 1.8, 1.4, 1.2, F("#ff7ca4"));
  }
  if (shout) S.ell(0, 9.6, hz - 3.6, 2.6, 1.4, 2.4, F("#8a1830"));
  else S.ell(0, 9.6, hz - 3.4, 2, 1, 0.6, F("#8a1830"));
  // 帽子
  S.ell(0, -0.5, hz + 8, 10.8, 10.4, 6, happi, (x, y, z) => (z < hz + 7 ? null : happi));
  S.cyl(0, -0.5, hz + 6, hz + 8.4, 11, 11, R("#3a3c50"), (x, y, z) => (z < hz + 7 ? R("#3a3c50") : R("#cf8d1e")));
  S.ell(0, 9, hz + 6, 7, 6, 1.2, R("#1c2a5e"));
  S.ball(0, 10, hz + 10, 2, R("#ffd070"));
  // 首紐
  for (const s of [-1, 1]) S.chain([[s * 6.5, 7, 34 + bob], [s * 13, 15, 24 + bob]], 0.9, 0.9, R("#d02432"), null, 0.8);
  // 木箱と弁当の山
  S.box(0, 15, 19 + bob, 16, 7, 4, wood, (x, y, z, nx, ny, nz) => {
    if (ny > 0.5) return Math.hypot(x, (z - 19 - bob) * 1.3) < 3.4 ? R(Math.hypot(x, (z - 19 - bob) * 1.3) < 1.6 ? "#d02432" : "#fff8e6") : Math.abs(x) > 13.6 || Math.abs(z - 19 - bob) > 2.8 ? R("#8a5412") : wood;
    return Math.abs(x) > 14.4 ? R("#8a5412") : wood;
  });
  const stack = (x, z, c, band) => S.box(x, 15, z, 5.6, 5.4, 2.1, R(c), (a) => (Math.abs(a - x) < 1.3 ? R(band) : R(c)));
  stack(-7.5, 25 + bob, "#e2c890", "#3a9a44"); stack(7.5, 25 + bob, "#e2c890", "#d02432");
  stack(-7.5, 29.3 + bob, "#fff8e6", "#cf8d1e"); stack(7.5, 29.3 + bob, "#f0a0b0", "#2c4fa0");
  // 呼び声の線
  if (shout) {
    const d = f % 12 < 3 ? 0 : 1.6;
    for (const [dz, k] of [[6, 5], [0, 0], [-6, -5]]) {
      const x0 = -15 - d, z0 = hz - 2 + dz;
      S.line([x0, 3, z0], [x0 - 6, 5, z0 + k * 0.8], "#f07a1c");
    }
  }
  if (f % 24 < 12) S.star(26, -2, 53 + up, f % 6 < 3 ? 2 : 1, "#cf8d1e", "#fff09a");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ekiben_vendor_iso;
},
function(){
const magdeburg_hemispheres_iso = (() => {
  // マグデブルクの半球　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 63.4, K = 0.9;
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
  const tug = Math.max(0, Math.sin(ph * 2)), sh = tug > 0.6 ? (f % 2 ? 0.7 : -0.7) : 0, pull = tug * 2.4;
  const brass = R("#d89a2c"), hz = 23 + sh;
  // 台座
  S.box(0, 0, 2, 11, 9, 2, R("#7e4a30"));
  S.cyl(0, 0, 4, 9, 4, 3, R("#8a5412"));
  // 二つの半球と継ぎ目
  S.ell(0, 0, hz, 15, 15, 15, brass, (x) => (Math.abs(x) < 1 ? F("#3e2618") : Math.abs(x) < 3.4 ? R("#ffd070") : x < 0 ? brass : R("#c8861e")));
  S.dot(-6, 9, hz + 8, "#ffffff"); S.dot(-5, 10, hz + 8, "#fff09a"); S.dot(-6, 9, hz + 7, "#fff09a");
  for (const s of [-1, 1]) for (const a of [0.2, 0.9, 1.6]) S.ball(s * 2.4, Math.cos(a) * 15, hz + Math.sin(a) * 15, 1.1, R("#fff09a"));
  // 排気弁
  S.cyl(0, 0, hz + 14, hz + 19, 2.4, 2.4, R("#b8772e"));
  S.cyl(0, 0, hz + 19, hz + 21.4, 4, 4, R("#d02432"));
  // 輪と綱と持ち手
  for (const s of [-1, 1]) {
    const rx = s * (18 + pull * 0.5), hx = s * (32 + pull);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; S.ball(rx + Math.cos(a) * 3.8, 0, hz + Math.sin(a) * 4.6, 1.4, R("#cf8d1e")); }
    for (const e of [-1, 1]) {
      const z1 = hz + e * 8 * (1 - tug * 0.55);
      S.chain([[rx + s * 3, 0, hz], [hx, 0, z1]], 1.2, 1.2, R("#d8b888"), (x, y, z) => (Math.floor(x * 1.1 + z + 90) % 3 === 0 ? R("#8a5412") : R("#e2c8a4")), 0.8);
    }
    S.chain([[hx, 0, hz - 11], [hx, 0, hz + 11]], 2.3, 2.3, R("#94633c"));
    for (const e of [-1, 1]) S.ball(hx, 0, hz + e * 12, 2.8, R("#cf8d1e"));
    if (tug > 0.2) {
      const x = s * (24 + pull), z = hz + 21;
      S.line([x, 0, z], [x + s * 9, 0, z], "#d02432");
      S.line([x + s * 9, 0, z], [x + s * 5, 0, z + 3], "#d02432");
      S.line([x + s * 9, 0, z], [x + s * 5, 0, z - 3], "#d02432");
    }
  }
  if (tug > 0.7) S.star(0, 0, hz + 27, 2 + (f % 2), "#cf8d1e", "#fff09a");
  else if (f % 24 < 12) S.star(-8 + (f % 12) * 1.4, 12, hz - 4 + (f % 12), f % 12 < 3 || f % 12 > 8 ? 1 : 2, "#fff09a", "#ffffff");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return magdeburg_hemispheres_iso;
},
function(){
const portable_oxygen_cart_iso = (() => {
  // 携帯酸素ボンベの台車　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35.8, OY = 67.6, K = 0.902;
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
  const sw = Math.sin(ph * 2), steel = R("#8e96ac"), green = R("#2f9a52");
  // 台と車軸
  S.box(0, 1, 6, 10, 10, 1.2, steel);
  S.chain([[-14, -5, 7], [14, -5, 7]], 1.4, 1.4, R("#5e647c"), null, 1);
  // 手引きの支柱と握り
  for (const s of [-1, 1]) S.chain([[s * 9, -5, 6], [s * 9, -10, 56]], 1.5, 1.5, steel, null, 0.9);
  S.chain([[-9, -10, 57], [9, -10, 57]], 2.4, 2.4, R("#3a3c50"), null, 1);
  S.chain([[-9, -8, 30], [9, -8, 30]], 1.2, 1.2, steel, null, 0.9);
  // 車輪
  for (const s of [-1, 1]) {
    const x = s * 15;
    S.xf(Ry(Math.PI / 2), [x, -5, 7]);
    S.cyl(x, -5, 4.8, 9.2, 8, 8, R("#3a3c50"), (a, b, c, nx, ny, nz) => {
      if (Math.abs(nz) < 0.5) return R("#3a3c50");
      const r = Math.hypot(a - x, b + 5);
      return R(r > 5.4 ? "#3a3c50" : r > 3.8 ? "#c0c8d8" : r < 1.6 ? "#c0c8d8" : "#8e96ac");
    });
    S.xf(null);
  }
  // ボンベ
  S.cyl(0, 1, 7, 36, 8.4, 8.4, green, (x, y, z) => {
    if (z > 17 && z < 28) {
      const d = Math.hypot((x + 1) * 1.1, z - 22.5);
      if (y > 3 && d < 3.8) return R(d < 1.8 ? "#ffffff" : "#2c4fa0");
      return R("#eef2f8");
    }
    return Math.abs(z - 11) < 1.2 ? R("#1f6b3a") : green;
  });
  S.ell(0, 1, 36, 8.4, 8.4, 5.5, green, (x, y, z) => (z < 36 ? null : green));
  S.cyl(0, 1, 40, 45, 3, 3, R("#c0c8d8"));
  S.box(0, 1, 46.6, 4.8, 3.4, 2, R("#d89a2c"));
  // 圧力計
  S.xf(Rx(-Math.PI / 2), [6, 3, 47]);
  const a = -0.6 + Math.sin(ph) * 0.8;
  S.cyl(6, 3, 45.6, 48.4, 3.8, 3.8, R("#c0c8d8"), (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return R("#c0c8d8");
    const u = x - 6, v = -(y - 3), along = u * Math.sin(a) + v * Math.cos(a), side = Math.abs(u * Math.cos(a) - v * Math.sin(a));
    if (along > -0.4 && along < 3 && side < 0.8) return F("#d02432");
    return F(Math.hypot(u, v) > 2.8 ? "#8e96ac" : "#ffffff");
  });
  S.xf(null);
  // 細い管と鼻用の管先
  const tube = [[0, 3, 49], [1, 10, 50], [6, 14, 38], [14, 13, 24], [21, 7, 24], [21, 2, 36 + sw], [17, 3, 43 + sw]];
  S.chain(tube, 0.9, 0.9, R("#6cbcf2"), null, 0.7);
  S.chain([[11, 9, 42 + sw], [14, 6, 46 + sw], [17, 3, 43 + sw], [20, 0, 46 + sw], [23, -3, 42 + sw]], 1.2, 1.2, R("#c2ecff"), null, 0.7);
  for (const [x, y] of [[13, 7], [18, 2]]) S.chain([[x, y, 46 + sw], [x, y, 50 + sw]], 1, 1, R("#c2ecff"), null, 0.7);
  // 空気の粒
  for (let k = 0; k < 6; k++) {
    const u = (t * 3 + k / 6) % 1;
    const x = (k % 2 ? 18 : 13) + Math.sin(u * 6 + k) * 2 + (k % 2 ? u * 6 : -u * 3), y = (k % 2 ? 2 : 7) - (k % 2 ? u * 4 : -u * 3), z = 51 + sw + u * 12;
    if (u < 0.55) S.star(x, y, z, 1, "#3d82d6", "#c2ecff");
    else S.pix(x, y, z, ["aa", "a."], { a: "#6cbcf2" });
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return portable_oxygen_cart_iso;
},
function(){
const knee_joint_iso = (() => {
  // 膝関節　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 44, OY = 73.3, K = 1.033;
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
  const bend = (1 - Math.cos(ph)) / 2, a = bend * 0.95;
  const bone = R("#eadfc4"), pink = R("#f0708c"), blue = R("#5ab4ec");
  const jz = 32;
  // 手前＝+y、膝の前＝+x。x-z面で曲げる
  const Rt = (x, z) => [x * Math.cos(a) + (z - jz) * Math.sin(a), jz - x * Math.sin(a) + (z - jz) * Math.cos(a)];
  // 太ももの骨
  S.chain([[-2, 0, 60], [0, 0, 42]], 3.8, 3.6, bone, null, 0.9);
  S.ell(-2, 0, 60, 6, 5.5, 3.5, bone);
  S.ell(-2.6, 0, 40, 6.4, 6.4, 5.4, bone);
  S.ell(3, 0, 39.4, 5.8, 6.4, 4.8, bone);
  S.ell(0.2, 0, 35.4, 7, 6.6, 1.8, blue);
  // すねの骨と腓骨
  S.xf(Ry(a), [0, 0, jz]);
  S.cyl(0, 0, 22, 28.6, 3.8, 7.4, bone);
  S.cyl(0, 0, 3, 22, 3.2, 3.8, bone);
  S.ell(0, 0, 3, 4.8, 4.8, 3, bone);
  S.cyl(0, 0, 28.6, 30.8, 7.4, 7, blue, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 5 ? (Math.abs(x) < 0.9 ? R("#8a7a70") : R("#d8c8a8")) : blue));
  S.chain([[-9, 3, 18], [-6, 3, 4]], 1.8, 1.8, R("#d8c8a8"), null, 0.8);
  S.xf(null);
  // 靱帯（中の十字と手前の側副靱帯）
  const c2 = Rt(5, 27), d2 = Rt(-5, 27);
  S.chain([[-5, 3, 36], [c2[0], 4, c2[1]]], 1.1, 1.1, pink, null, 0.7);
  S.chain([[5, 5, 36], [d2[0], 6, d2[1]]], 1.1, 1.1, R("#d84c80"), null, 0.7);
  const m2 = Rt(-3, 17);
  S.chain([[-5, 7, 41], [(-5 + m2[0]) / 2 - 2 + bend, 9, (41 + m2[1]) / 2], [m2[0], 4.5, m2[1]]], 1.5, 1.3, pink, null, 0.7);
  // 膝のお皿と腱
  const k = [12.5 - bend * 2, 1, 34 - bend * 4], low = Rt(5, 17);
  S.chain([[3.5, 1, 52], [k[0] - 0.5, 1, k[2] + 5]], 1.4, 1.7, R("#f8a8b8"), null, 0.8);
  S.chain([[k[0] - 0.5, 1, k[2] - 5], [low[0], 1, low[1]]], 1.7, 1.4, R("#f8a8b8"), null, 0.8);
  S.ell(k[0], k[1], k[2], 2.8, 3.8, 5.2, bone);
  // 動きの弧
  for (let n = 0; n < 9; n++) {
    const b = 0.05 + n * 0.11;
    S.dot(-26 * Math.sin(b), 0, jz - 26 * Math.cos(b), n < 5 ? "#3d82d6" : "#8e96ac");
  }
  if (bend > 0.85) S.star(21, 0, 40, 2 + (f % 4 < 2 ? 1 : 0), "#cf8d1e", "#fff09a");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return knee_joint_iso;
}
]);
