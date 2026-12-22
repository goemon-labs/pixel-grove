window.pixelBatch("3021-iso",[
function(){
const otoshidama_pouch_iso = (() => {
  // アイソメトリック立体（12fps・48コマ）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


function rampc(c, dk) { const d = dk || 0.58; return [mix(c, DARK, d), mix(c, DARK, d * 0.5), c, mix(c, LIGHT, 0.3), mix(c, LIGHT, 0.62)].map(pack); }
function basis(d, hint) { // 部品のz軸をdの向きへ向ける回転行列
  let l = Math.hypot(d[0], d[1], d[2]);
  const z = [d[0] / l, d[1] / l, d[2] / l], k = hint[0] * z[0] + hint[1] * z[1] + hint[2] * z[2];
  let a = [hint[0] - k * z[0], hint[1] - k * z[1], hint[2] - k * z[2]];
  l = Math.hypot(a[0], a[1], a[2]); a = [a[0] / l, a[1] / l, a[2] / l];
  const b = [z[1] * a[2] - z[2] * a[1], z[2] * a[0] - z[0] * a[2], z[0] * a[1] - z[1] * a[0]];
  return [a[0], b[0], z[0], a[1], b[1], z[1], a[2], b[2], z[2]];
}
function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
const OX = 40, OY = 62;
K = 1;
const red = ramp("#c01c2c", 0.55), redHi = ramp("#e8303a", 0.5), redD = ramp("#7a0f1e", 0.5), flapC = ramp("#e8303a", 0.55);
const white = ramp("#ffffff", 0.4), cordR = ramp("#e03a3a", 0.55), gold = ramp("#ffcb3d", 0.5), dark = flat("#4a0810");
const HW = 11.5, HZ = 52, FZ = 34;
const M2 = mul(YAW, Rz(0.55));

function build(t, S) {
  const open = 0.34 * bump(t, 14, 34);
  S.xf(M2, [0, 0, 0], [0, 0, 0]);
  // ポチ袋の本体
  S.box(0, 0, HZ / 2, HW, 3.2, HZ / 2, red, (lx, ly, lz, nx, ny, nz) => {
    if (ny < 0.5) return nz > 0.5 ? redHi : redD;
    const e = Math.min(HW - Math.abs(lx), lz, HZ - lz);
    if (e < 1.1) return redD;
    if (e < 2.2) return redHi;
    return (((Math.floor(lx * 3.1) * 7 + Math.floor(lz * 2.3) * 13) % 19) === 0) ? redHi : red;
  });
  S.xf(null);
  // 三角のふた（少しだけ開いて閉じる）
  const Mf = mul(M2, Rx(open));
  S.xf(Mf, [0, 3.6, HZ], [0, 0, 0], M2);
  S.fpr(3.2, 4.1, [[-HW, HZ], [0, FZ], [HW, HZ]], flapC, (lx, ly, lz, nx, ny, nz) => {
    if (ny < 0.5) return flapC;
    const d1 = dseg(lx, lz, -HW, HZ, 0, FZ), d2 = dseg(lx, lz, HW, HZ, 0, FZ);
    if (Math.min(d1, d2) < 0.9) return redD;
    return flapC;
  });
  S.xf(null);
  // 紅白の水引の蝶結び
  S.xf(M2, [0, 0, 0], [0, 0, 0]);
  for (const sg of [-1, 1]) {
    S.ell(sg * 3.9, 4.9, FZ + 0.6, 3.7, 1.1, 2.6, white, (lx, ly, lz, nx, ny, nz) => {
      const a = (lx - sg * 3.9) / 2.0, b = (lz - FZ - 0.6) / 1.1;
      return ny > 0.2 && a * a + b * b < 1 ? redD : white;
    });
    S.chain([[sg * 1.2, 4.8, FZ - 0.8], [sg * 2.6, 4.8, FZ - 7], [sg * 3.4, 4.8, FZ - 13]], 0.9, 0.9, sg < 0 ? white : cordR, null, 1.3);
  }
  S.ell(0, 5, FZ + 0.4, 2.1, 1.6, 2.1, cordR);
  const q = S.proj(0, 6.4, FZ + 0.4);
  S.xf(null);
  const m = t % 24;
  if (m >= 8 && m < 14) S.spark(q[0], q[1], m < 10 || m > 12 ? 1 : 2, WHITE, pack([255, 240, 160]));
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return otoshidama_pouch_iso;
},
function(){
const hagoita_paddle_iso = (() => {
  // アイソメトリック立体（12fps・48コマ）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


function rampc(c, dk) { const d = dk || 0.58; return [mix(c, DARK, d), mix(c, DARK, d * 0.5), c, mix(c, LIGHT, 0.3), mix(c, LIGHT, 0.62)].map(pack); }
function basis(d, hint) { // 部品のz軸をdの向きへ向ける回転行列
  let l = Math.hypot(d[0], d[1], d[2]);
  const z = [d[0] / l, d[1] / l, d[2] / l], k = hint[0] * z[0] + hint[1] * z[1] + hint[2] * z[2];
  let a = [hint[0] - k * z[0], hint[1] - k * z[1], hint[2] - k * z[2]];
  l = Math.hypot(a[0], a[1], a[2]); a = [a[0] / l, a[1] / l, a[2] / l];
  const b = [z[1] * a[2] - z[2] * a[1], z[2] * a[0] - z[0] * a[2], z[0] * a[1] - z[1] * a[0]];
  return [a[0], b[0], z[0], a[1], b[1], z[1], a[2], b[2], z[2]];
}
function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
const OX = 36, OY = 73;
K = 1;
const wood = ramp("#bd7c40", 0.58), woodD = ramp("#8a5028", 0.5);
const gold = ramp("#cf8d1e", 0.5), goldHi = ramp("#ffcb3d", 0.5), bgR = ramp("#8e1222", 0.55), bgD = ramp("#5e0a14", 0.5);
const pink = ramp("#ee6aa4", 0.55), pinkHi = ramp("#ffa2c8", 0.5), skin = ramp("#ffe0ee", 0.4), hair = ramp("#2a1a2e", 0.5), crimson = ramp("#e8303a", 0.55), white = ramp("#ffffff", 0.4);
const cork = ramp("#2a1a2e", 0.5), fea = ramp("#ffa2c8", 0.5), feaW = ramp("#ffffff", 0.4);
const HX = 12, ZB = 12, ZT = 44;
const outline = [[-9, ZB], [9, ZB], [HX, 15], [HX, 36], [9.5, 40.5], [5.5, 43], [0, ZT], [-5.5, 43], [-9.5, 40.5], [-HX, 36], [-HX, 15]];

function face(lx, lz) {
  const e = Math.min(HX - Math.abs(lx), lz - ZB, ZT - lz);
  if (e < 1.2) return goldHi;
  if (e < 2.4) return gold;
  // 髪
  if (Math.hypot((lx) / 4.8, (lz - 35.6) / 4.9) < 1) {
    if (Math.hypot(lx / 3.3, (lz - 34.3) / 3.5) < 1) {
      if ((Math.abs(lx - 1.3) < 0.55 || Math.abs(lx + 1.3) < 0.55) && Math.abs(lz - 34.4) < 0.7) return hair;
      if (Math.abs(lx) < 0.5 && Math.abs(lz - 32.6) < 0.4) return crimson;
      return skin;
    }
    return hair;
  }
  if (Math.hypot(Math.abs(lx) - 5.8, lz - 38.6) < 1.3) return goldHi;
  // 着物（赤い帯と花もよう）
  const hw = 3.6 + (30 - lz) * 0.42;
  if (lz < 30.5 && lz > 14.5 && Math.abs(lx) < hw) {
    if (lz > 22.4 && lz < 25.4) return goldHi;
    if (lz > 25.4 && lz < 29 && Math.abs(lx) < 3) return white;
    const f = Math.hypot(((lx * 1.3 + 8) % 6) - 3, ((lz * 1.0 + 3) % 6) - 3);
    if (f < 1.4) return white;
    return pink;
  }
  return (((Math.floor(lx * 1.4) + Math.floor(lz * 1.4)) & 3) === 0) ? goldHi : bgR;
}

function build(t, S) {
  const dz = 3 * bump(t, 8, 16);
  const u = (t - 12) / 24, hop = u > 0 && u < 1 ? 7 * 4 * u * (1 - u) : 0;
  S.xf(mul(YAW, Ry(0.22)), [0, 0, 0], [0, 0, dz]);
  S.box(0, 0, 7, 3.4, 1.9, 7.4, wood);
  S.fpr(-2.2, 2.2, outline, wood, (lx, ly, lz, nx, ny, nz) => (ny > 0.5 ? face(lx, lz) : wood));
  // 追い羽根
  const sz = 47.5 + hop;
  S.ell(0, 0, sz, 2.7, 2.7, 2.7, cork);
  S.cyl(0, 0, sz + 1.8, sz + 10, 1.8, 5.3, fea, (lx, ly, lz) => ((Math.round(Math.atan2(ly, lx) * 3.2) & 1) ? feaW : fea));
  S.xf(null);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hagoita_paddle_iso;
},
function(){
const setsubun_masu_iso = (() => {
  // アイソメトリック立体（12fps・48コマ）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


function rampc(c, dk) { const d = dk || 0.58; return [mix(c, DARK, d), mix(c, DARK, d * 0.5), c, mix(c, LIGHT, 0.3), mix(c, LIGHT, 0.62)].map(pack); }
function basis(d, hint) { // 部品のz軸をdの向きへ向ける回転行列
  let l = Math.hypot(d[0], d[1], d[2]);
  const z = [d[0] / l, d[1] / l, d[2] / l], k = hint[0] * z[0] + hint[1] * z[1] + hint[2] * z[2];
  let a = [hint[0] - k * z[0], hint[1] - k * z[1], hint[2] - k * z[2]];
  l = Math.hypot(a[0], a[1], a[2]); a = [a[0] / l, a[1] / l, a[2] / l];
  const b = [z[1] * a[2] - z[2] * a[1], z[2] * a[0] - z[0] * a[2], z[0] * a[1] - z[1] * a[0]];
  return [a[0], b[0], z[0], a[1], b[1], z[1], a[2], b[2], z[2]];
}
function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
const OX = 40, OY = 55;
K = 1;
const wood = ramp("#d9a860", 0.55), woodHi = ramp("#f0c882", 0.5), woodD = ramp("#a8691a", 0.5), inner = ramp("#a8691a", 0.55);
const beanA = ramp("#dd9e30", 0.6), beanB = ramp("#c8841f", 0.6), beanC = ramp("#f0b848", 0.6), beanG = ramp("#7a4a12", 0.5), beanHi = ramp("#f4c860", 0.5);
const HW = 17.5, WH = 15;

function beanPat(lx, ly, lz) {
  const sx = lx - ly, sy = (lx + ly) / 2 - lz;
  const row = Math.floor(sy / 3.6), off = (row & 1) * 2.3;
  const fx = ((((sx + off) % 4.6) + 4.6) % 4.6) - 2.3, fy = (((sy % 3.6) + 3.6) % 3.6) - 1.8;
  const cx = Math.floor((sx + off) / 4.6);
  if ((fx / 2.2) * (fx / 2.2) + (fy / 1.75) * (fy / 1.75) < 1) {
    const h = ((cx * 7 + row * 13) % 5 + 5) % 5;
    return h < 2 ? beanA : h < 4 ? beanB : beanC;
  }
  return beanG;
}

function build(t, S) {
  // 升の箱
  const wp = (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? woodHi : Math.sin(lz * 2.4 + lx * 0.5 + ly * 0.5) > 0.82 ? woodD : wood);
  S.box(0, 0, 1, HW, HW, 1, inner);
  S.box(16, 0, WH / 2, 1.5, HW, WH / 2, wood, wp);
  S.box(-16, 0, WH / 2, 1.5, HW, WH / 2, wood, wp);
  S.box(0, 16, WH / 2, HW, 1.5, WH / 2, wood, wp);
  S.box(0, -16, WH / 2, HW, 1.5, WH / 2, wood, wp);
  // 山盛りの大豆
  S.ell(0, 0, 11.5, 14.3, 14.3, 12, beanA, beanPat);
  // ぽんぽん跳ねる豆
  const spots = [[-3, 2], [4, -2], [1, 6]];
  spots.forEach((p, k) => {
    const u = (t - (4 + 12 * k)) / 14;
    const hop = u > 0 && u < 1 ? 9 * 4 * u * (1 - u) : 0;
    const r = Math.hypot(p[0], p[1]);
    const zs = 11.5 + 12 * Math.sqrt(Math.max(0, 1 - (r / 14.3) * (r / 14.3)));
    S.ell(p[0], p[1], zs + 0.4 + hop, 2.6, 1.9, 1.8, beanA, (lx, ly, lz) => (lz > zs + hop + 0.6 ? beanHi : beanA));
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return setsubun_masu_iso;
},
function(){
const hina_doll_pair_iso = (() => {
  // アイソメトリック立体（12fps・48コマ）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


function rampc(c, dk) { const d = dk || 0.58; return [mix(c, DARK, d), mix(c, DARK, d * 0.5), c, mix(c, LIGHT, 0.3), mix(c, LIGHT, 0.62)].map(pack); }
function basis(d, hint) { // 部品のz軸をdの向きへ向ける回転行列
  let l = Math.hypot(d[0], d[1], d[2]);
  const z = [d[0] / l, d[1] / l, d[2] / l], k = hint[0] * z[0] + hint[1] * z[1] + hint[2] * z[2];
  let a = [hint[0] - k * z[0], hint[1] - k * z[1], hint[2] - k * z[2]];
  l = Math.hypot(a[0], a[1], a[2]); a = [a[0] / l, a[1] / l, a[2] / l];
  const b = [z[1] * a[2] - z[2] * a[1], z[2] * a[0] - z[0] * a[2], z[0] * a[1] - z[1] * a[0]];
  return [a[0], b[0], z[0], a[1], b[1], z[1], a[2], b[2], z[2]];
}
function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
const OX = 40, OY = 56;
K = 1;
const felt = ramp("#c01c2c", 0.55), feltD = ramp("#8e1222", 0.5), gold = ramp("#cf8d1e", 0.5), goldHi = ramp("#ffe27a", 0.5);
const black = ramp("#2c2440", 0.55), blackD = ramp("#14101c", 0.5), skin = ramp("#fff0de", 0.4), white = ramp("#fffaf2", 0.4), eye = flat("#14101c");
const red = ramp("#d82a3a", 0.55), pink = ramp("#ff9ac0", 0.5), pinkL = ramp("#ffd0e2", 0.4), fanR = ramp("#e8303a", 0.55), fanG = ramp("#ffcb3d", 0.5);
const EX = -11.5, HX = 11.5;

function build(t, S) {
  const ph = t * Math.PI * 2 / N;
  const sweep = -24 + 48 * ((t % 48) / 48);
  S.xf(YAW, [0, 0, 0], [0, 0, 0]);
  // 赤い毛氈の台
  S.box(0, 0, 3, 24, 11, 3, felt, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.5) {
      if (Math.abs(lx) > 22.4 || ly > 9.4 || ly < -9.4) return Math.abs(lx - sweep) < 3.5 ? goldHi : gold;
      return felt;
    }
    if (lz > 4.7) return Math.abs(lx - sweep) < 3.5 ? goldHi : gold;
    return lz < 1.2 ? feltD : felt;
  });
  // お内裏様（黒い袍と烏帽子）
  S.cyl(EX, 0, 6, 24, 9.8, 5.2, black, (lx, ly, lz) => (lz < 8.2 ? blackD : black));
  for (const sg of [-1, 1]) S.ell(EX + sg * 6.6, 0.4, 16.5, 2.8, 4.2, 6.6, black);
  S.ell(EX, 2.4, 23.4, 3.4, 2.0, 1.5, white);
  S.ell(EX, 0, 28.6, 4.2, 4.0, 4.4, skin);
  S.ell(EX, -1.0, 30.9, 4.2, 3.9, 3.3, blackD);
  S.cyl(EX, -0.8, 32.5, 41, 2.9, 2.3, black);
  S.ell(EX, -1.4, 41.4, 2.3, 2.7, 1.5, black);
  for (const sg of [-1, 1]) S.ell(EX + sg * 1.5, 3.7, 28.6, 0.75, 0.55, 0.95, eye);
  // お雛様（赤い十二単と冠）
  S.cyl(HX, 0, 6, 22, 11.2, 6.2, red, (lx, ly, lz) => {
    if (lz < 8.4) return pinkL;
    if (lz < 10.6) return pink;
    if (lz < 12.2) return white;
    return ((Math.round((lx - HX) * 0.6 + lz * 0.9) % 5) === 0) ? pink : red;
  });
  for (const sg of [-1, 1]) S.ell(HX + sg * 7, 0.5, 15.8, 3.2, 4.4, 6.6, red, (lx, ly, lz) => (lz < 11 ? pink : red));
  S.ell(HX, 2.4, 22.8, 3.7, 2.1, 1.4, white);
  S.ell(HX, 2.6, 21.3, 3.5, 2.0, 1.2, pink);
  S.ell(HX, -1.8, 25.5, 6.4, 3.4, 9.8, blackD);
  S.ell(HX, 0, 28.4, 4.2, 4.0, 4.4, skin);
  S.ell(HX, -0.7, 31.0, 4.3, 3.9, 3.2, blackD);
  for (const sg of [-1, 1]) S.ell(HX + sg * 1.5, 3.7, 28.6, 0.75, 0.55, 0.95, eye);
  S.ell(HX, 0.5, 33.2, 3.6, 3.0, 1.1, gold);
  S.cyl(HX, 0.5, 33.6, 37.4, 0.8, 0.5, gold);
  for (let k = 0; k < 2; k++) {
    const sg = k ? 1 : -1, sw = 0.8 * Math.sin(ph + k * 1.6);
    S.chain([[HX + sg * 3.6, 2.4, 33], [HX + sg * 4.2 + sw, 3.2, 30.4]], 0.5, 0.9, goldHi, null, 1.2);
  }
  // 手元の小さな扇（わずかに揺れる）
  const a1 = 0.14 * Math.sin(ph), a2 = 0.14 * Math.sin(ph + 1.3);
  S.xf(mul(YAW, Ry(a1)), [EX + 3.4, 7.5, 15], [0, 0, 0], YAW);
  S.ell(EX + 3.4, 7.5, 17.5, 3.6, 0.8, 2.7, fanG, (lx, ly, lz) => ((Math.round((lx - EX) * 1.6) & 1) ? fanG : fanR));
  S.xf(null);
  S.xf(mul(YAW, Ry(a2)), [HX - 3.4, 7.5, 15], [0, 0, 0], YAW);
  S.ell(HX - 3.4, 7.5, 17.5, 3.9, 0.8, 2.8, fanR, (lx, ly, lz) => ((Math.round((lx - HX) * 1.6) & 1) ? fanG : fanR));
  S.xf(null);
  // 冠のきらめき
  const q = S.proj(HX, 0.5, 38);
  if (t % 24 < 4) S.spark(q[0], q[1], t % 24 < 2 ? 1 : 2, WHITE, pack([255, 226, 122]));
  S.xf(null);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hina_doll_pair_iso;
},
function(){
const hina_bonbori_iso = (() => {
  // アイソメトリック立体（12fps・48コマ）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


function rampc(c, dk) { const d = dk || 0.58; return [mix(c, DARK, d), mix(c, DARK, d * 0.5), c, mix(c, LIGHT, 0.3), mix(c, LIGHT, 0.62)].map(pack); }
function basis(d, hint) { // 部品のz軸をdの向きへ向ける回転行列
  let l = Math.hypot(d[0], d[1], d[2]);
  const z = [d[0] / l, d[1] / l, d[2] / l], k = hint[0] * z[0] + hint[1] * z[1] + hint[2] * z[2];
  let a = [hint[0] - k * z[0], hint[1] - k * z[1], hint[2] - k * z[2]];
  l = Math.hypot(a[0], a[1], a[2]); a = [a[0] / l, a[1] / l, a[2] / l];
  const b = [z[1] * a[2] - z[2] * a[1], z[2] * a[0] - z[0] * a[2], z[0] * a[1] - z[1] * a[0]];
  return [a[0], b[0], z[0], a[1], b[1], z[1], a[2], b[2], z[2]];
}
function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
function bump(t, a, b) { if (t <= a || t >= b) return 0; const s = Math.sin(Math.PI * (t - a) / (b - a)); return s * s; }
const OX = 40, OY = 63;
K = 1;
const blackC = ramp("#3a3040", 0.55), blackD = ramp("#1c1620", 0.5), red = ramp("#c8481c", 0.55), redD = ramp("#a8281c", 0.5), gold = ramp("#ffd466", 0.5);
const PR = 11, hexPts = [];
for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; hexPts.push([PR * Math.cos(a), PR * Math.sin(a)]); }

function build(t, S) {
  const ph = t * Math.PI * 2 / N;
  const L = 0.5 - 0.5 * Math.cos(ph);
  const paper = rampc(mix(rgb("#f6ead2"), rgb("#ffb050"), 0.25 + 0.7 * L), 0.5);
  const paperMid = rampc(mix(rgb("#ffe6b0"), rgb("#ff9a30"), 0.35 + 0.65 * L), 0.5);
  const paperHot = rampc(mix(rgb("#ffd890"), rgb("#ff8a22"), 0.4 + 0.6 * L), 0.45);
  // 黒い細脚の台座
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) S.cyl(sx * 9, sy * 9, 0, 22, 1.3, 1.3, blackC);
  for (const z of [5, 13]) {
    for (const s of [-1, 1]) {
      S.box(s * 9, 0, z, 0.9, 9.9, 0.9, blackC);
      S.box(0, s * 9, z, 9.9, 0.9, 0.9, blackC);
    }
  }
  S.box(0, 0, 22.6, 11.5, 11.5, 1.1, blackC);
  // 赤縁の下枠
  S.vpr(23.7, 26.7, hexPts.map(p => [p[0] * 1.06, p[1] * 1.06]), red, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? gold : red));
  // 六角形の和紙の火袋（内側から橙色の光）
  S.vpr(26.7, 44, hexPts, paper, (lx, ly, lz) => {
    for (const p of hexPts) if (Math.hypot(lx - p[0], ly - p[1]) < 1.15) return blackC;
    const m = Math.abs(lz - 35.3);
    if (m < 3.4) return paperHot;
    if (m < 6.8) return paperMid;
    return paper;
  });
  S.vpr(44, 47, hexPts.map(p => [p[0] * 1.06, p[1] * 1.06]), red, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? gold : red));
  // 屋根と飾り
  S.cyl(0, 0, 47, 54, 12.4, 2.4, red, (lx, ly, lz, nx, ny, nz) => (lz < 48.4 ? redD : red));
  S.ell(0, 0, 55, 1.9, 1.9, 2.1, gold);
  if (t % 24 < 4) {
    const q = S.proj(0, 0, 57);
    S.spark(q[0], q[1], t % 24 < 2 ? 1 : 2, WHITE, pack([255, 212, 102]));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hina_bonbori_iso;
},
function(){
const koinobori_iso = (() => {
  // 鯉のぼり　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 0.793, OX = 33, OY = 68; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), hb: [hx + hy, (hx + hy) / 2 + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { hb: [rm * 1.4143, rm * 0.7072 + (z1 - z0) / 2], c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { hb: [Math.hypot(rx, ry), Math.hypot((rx * rx + ry * ry) / 4, rz)], c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const hbx = p.hb && !p.M, rx = hbx ? K * p.hb[0] + 1 : K * p.r * 1.4143 + 1, ry = hbx ? K * p.hb[1] + 1 : K * p.r * 1.2248 + 1;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // 四角すい台（底の半幅 w0,d0 → 上の半幅 w1,d1）
  function frus(cx, cy, z0, z1, w0, w1, mat, pat, d0, d1) {
    d0 = d0 === undefined ? w0 : d0; d1 = d1 === undefined ? w1 : d1;
    const h = z1 - z0, a = Math.hypot(h, w0 - w1), b = Math.hypot(h, d0 - d1);
    const pl = [
      [h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a + h / a * cx],
      [-h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a - h / a * cx],
      [0, h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b + h / b * cy],
      [0, -h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b - h / b * cy],
      [0, 0, 1, z1], [0, 0, -1, -z0]
    ];
    const pts = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { pts.push([cx + sx * w0, cy + sy * d0, z0]); pts.push([cx + sx * w1, cy + sy * d1, z1]); }
    S.pl(pl, pts, mat, pat);
  }
const wood = ramp("#8c5a2b", 0.55), gold = ramp("#f5c800", 0.5), silver = ramp("#c9d2e0", 0.5), silverD = ramp("#7f8aa6", 0.5);
const dark = flat("#14101c"), white = flat("#ffffff");
const carps = [
  { z: 46, c: ramp("#2c3550", 0.55), b: ramp("#8a95b8", 0.5), ph: 0, s: 0.9 },
  { z: 33, c: ramp("#d02432", 0.58), b: ramp("#ffc0b0", 0.5), ph: 2.1, s: 0.84 },
  { z: 21, c: ramp("#2c6bc0", 0.58), b: ramp("#bfe0ff", 0.5), ph: 4.2, s: 0.76 }
];
const prof = [3.1, 4.1, 4.4, 4.2, 3.8, 3.3, 2.8, 2.3, 1.9, 1.5];

function build(t, S) {
  const ph = t * Math.PI * 2 / N;
  // 竿と台
  S.box(-2, 0, 1.5, 4.5, 4.5, 1.5, wood);
  S.cyl(-2, 0, 3, 54, 1.3, 1.1, wood);
  // 矢車（風向きの軸まわりに回る）
  S.ell(-2, 0, 55, 2.3, 2.3, 2.3, gold);
  const a = 2 * ph;
  for (let i = 0; i < 8; i++) {
    S.xf(Rx(a + i * Math.PI / 4), [-2, 0, 62], [0, 0, 0], [1, 0, 0, 0, 1, 0, 0, 0, 1]);
    S.box(-2, 0, 62 + 4.6, 0.7, 1.9, 4.6, i % 2 ? silverD : silver);
    S.box(-2, 0.9, 62 + 8.2, 0.7, 1.1, 1.3, gold);
  }
  S.xf(null);
  S.ell(-2, 0, 62, 1.8, 1.8, 1.8, gold);
  // 三匹の鯉
  for (const cp of carps) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const x = 0 + i * 2.7 * cp.s;
      const w = (i / 9) * (i / 9) * 0.5 + i / 9 * 0.5;
      pts.push([x, 3.2 * w * Math.sin(ph - i * 0.55 + cp.ph) * cp.s, cp.z + 2.2 * w * Math.sin(ph - i * 0.55 + cp.ph + 1.2) * cp.s - i * 0.28]);
    }
    for (let i = 0; i < 10; i++) {
      const r = prof[i] * cp.s, p = pts[i], cz = p[2];
      const belly = (lx, ly, lz) => (lz < cz - r * 0.35 ? cp.b : cp.c);
      S.ell(p[0], p[1], p[2], r * 0.82, r, r, cp.c, i < 2 ? null : belly);
    }
    // 目
    const e = pts[1], er = prof[1] * cp.s;
    S.ell(e[0] + 1.2, e[1] + er * 0.82, e[2] + 0.9, 1.5, 0.9, 1.5, white);
    S.ell(e[0] + 1.5, e[1] + er * 0.82 + 0.7, e[2] + 0.9, 0.8, 0.5, 0.9, dark);
    // 尾びれ
    const l = pts[9];
    S.ell(l[0] + 2.6 * cp.s, l[1], l[2], 2.8 * cp.s, 0.8, 3.6 * cp.s, cp.c);
    // 背びれ
    const d = pts[4];
    S.ell(d[0], d[1], d[2] + prof[4] * cp.s, 2.6 * cp.s, 0.7, 1.8, cp.c);
  }
}


  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return koinobori_iso;
},
function(){
const origami_kabuto_iso = (() => {
  // 折り紙のかぶと　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1.067, OX = 40, OY = 56; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), hb: [hx + hy, (hx + hy) / 2 + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { hb: [rm * 1.4143, rm * 0.7072 + (z1 - z0) / 2], c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { hb: [Math.hypot(rx, ry), Math.hypot((rx * rx + ry * ry) / 4, rz)], c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const hbx = p.hb && !p.M, rx = hbx ? K * p.hb[0] + 1 : K * p.r * 1.4143 + 1, ry = hbx ? K * p.hb[1] + 1 : K * p.r * 1.2248 + 1;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // 四角すい台（底の半幅 w0,d0 → 上の半幅 w1,d1）
  function frus(cx, cy, z0, z1, w0, w1, mat, pat, d0, d1) {
    d0 = d0 === undefined ? w0 : d0; d1 = d1 === undefined ? w1 : d1;
    const h = z1 - z0, a = Math.hypot(h, w0 - w1), b = Math.hypot(h, d0 - d1);
    const pl = [
      [h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a + h / a * cx],
      [-h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a - h / a * cx],
      [0, h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b + h / b * cy],
      [0, -h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b - h / b * cy],
      [0, 0, 1, z1], [0, 0, -1, -z0]
    ];
    const pts = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { pts.push([cx + sx * w0, cy + sy * d0, z0]); pts.push([cx + sx * w1, cy + sy * d1, z1]); }
    S.pl(pl, pts, mat, pat);
  }
const navy = ramp("#24336e", 0.55), gold = ramp("#f0b830", 0.5), goldD = ramp("#b97a14", 0.5), navyHi = ramp("#5a76cc", 0.45), goldHi = flat("#fff6d0"), shine = flat("#ffffff");

function build(t, S) {
  const ph = t * Math.PI * 2 / N;
  const sweep = -22 + 52 * t / N;
  const glint = (lx, lz) => Math.abs(lx * 0.8 + lz * 0.6 - sweep) < 2.2;
  S.xf(Rz(0.1 * Math.sin(ph)), [0, 0, 0]);
  // 折り返しの帯（金）
  S.box(0, 0, 3, 16, 12, 3, gold);
  // 紺の三角屋根（前後に長い三角柱）
  S.fpr(-12, 12, [[-15, 6], [15, 6], [0, 30]], navy, (lx, ly, lz) => (glint(lx, lz) ? navyHi : navy));
  // 前後の金の折り返し三角
  for (const sg of [-1, 1]) {
    const y0 = sg > 0 ? 12 : -14, y1 = sg > 0 ? 14 : -12;
    S.fpr(y0, y1, [[-13.5, 6], [13.5, 6], [0, 26.5]], gold, (lx, ly, lz) => (glint(lx, lz) ? goldHi : gold));
  }
  // 両角（左右に鋭く立つ金の板）
  S.fpr(-1.8, 1.8, [[-22, 4], [-12, 6], [-20, 32]], gold, (lx, ly, lz) => (glint(lx, lz) ? goldHi : gold));
  S.fpr(-1.8, 1.8, [[12, 6], [22, 4], [20, 32]], gold, (lx, ly, lz) => (glint(lx, lz) ? goldHi : gold));
  // 頂点の光
  const q = S.proj(0, 0, 30);
  if (t > 10 && t < 20) S.spark(q[0], q[1] - 1, t > 13 && t < 17 ? 2 : 1, shine, goldHi);
  S.xf(null);
}


  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return origami_kabuto_iso;
},
function(){
const teruteru_bozu_iso = (() => {
  // てるてる坊主　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1.067, OX = 40, OY = 67; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), hb: [hx + hy, (hx + hy) / 2 + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { hb: [rm * 1.4143, rm * 0.7072 + (z1 - z0) / 2], c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { hb: [Math.hypot(rx, ry), Math.hypot((rx * rx + ry * ry) / 4, rz)], c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const hbx = p.hb && !p.M, rx = hbx ? K * p.hb[0] + 1 : K * p.r * 1.4143 + 1, ry = hbx ? K * p.hb[1] + 1 : K * p.r * 1.2248 + 1;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // 四角すい台（底の半幅 w0,d0 → 上の半幅 w1,d1）
  function frus(cx, cy, z0, z1, w0, w1, mat, pat, d0, d1) {
    d0 = d0 === undefined ? w0 : d0; d1 = d1 === undefined ? w1 : d1;
    const h = z1 - z0, a = Math.hypot(h, w0 - w1), b = Math.hypot(h, d0 - d1);
    const pl = [
      [h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a + h / a * cx],
      [-h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a - h / a * cx],
      [0, h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b + h / b * cy],
      [0, -h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b - h / b * cy],
      [0, 0, 1, z1], [0, 0, -1, -z0]
    ];
    const pts = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { pts.push([cx + sx * w0, cy + sy * d0, z0]); pts.push([cx + sx * w1, cy + sy * d1, z1]); }
    S.pl(pl, pts, mat, pat);
  }
const cloth = ramp("#ffffff", 0.38), red = ramp("#d8283a", 0.55), dark = flat("#3a2a44"), cord = ramp("#e8d8b8", 0.5);

function build(t, S) {
  const ph = t * Math.PI * 2 / N;
  const sw = 0.2 * Math.sin(ph);
  const AZ = 52;
  // 吊りひも
  S.chain([[0, 0, AZ], [0, 0, AZ - 8], [0, 0, AZ - 14]], 0.7, 0.7, cord, null, 1.4);
  S.xf(Rax(1, 1, 0, sw), [0, 0, AZ]);
  // 裾（ふわりと広がる布）
  S.cyl(0, 0, 8, 22, 10.5, 5.2, cloth);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.2, f = 1.6 * Math.sin(ph * 2 + i * 1.3);
    S.ell(8.6 * Math.cos(a), 8.6 * Math.sin(a), 10 + f, 3.9, 3.9, 3.4, cloth);
  }
  // 頭と首
  S.ell(0, 0, 31, 8.4, 8.4, 8.2, cloth);
  S.ell(0, 0, 23, 5.2, 5.2, 3, cloth);
  // 赤いリボン
  S.cyl(0, 0, 21.5, 24, 5.6, 5.6, red);
  S.ell(3.3, 3.3, 22.7, 2.6, 2.6, 2, red);
  S.ell(5.4, 1.2, 21, 1.5, 1.2, 3.4, red);
  S.ell(1.2, 5.4, 21, 1.2, 1.5, 3.4, red);
  // 顔
  for (const sg of [-1, 1]) {
    const a = Math.PI / 4 + sg * 0.34;
    S.ell(8.1 * Math.cos(a), 8.1 * Math.sin(a), 32, 0.9, 0.9, 1.1, dark);
  }
  const m = Math.PI / 4;
  S.ell(8.2 * Math.cos(m), 8.2 * Math.sin(m), 29.2, 1.2, 1.2, 0.5, dark);
  S.xf(null);
}


  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return teruteru_bozu_iso;
},
function(){
const tanabata_bamboo_iso = (() => {
  // 七夕の笹飾り　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1.017, OX = 40, OY = 64; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), hb: [hx + hy, (hx + hy) / 2 + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { hb: [rm * 1.4143, rm * 0.7072 + (z1 - z0) / 2], c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { hb: [Math.hypot(rx, ry), Math.hypot((rx * rx + ry * ry) / 4, rz)], c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const hbx = p.hb && !p.M, rx = hbx ? K * p.hb[0] + 1 : K * p.r * 1.4143 + 1, ry = hbx ? K * p.hb[1] + 1 : K * p.r * 1.2248 + 1;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // 四角すい台（底の半幅 w0,d0 → 上の半幅 w1,d1）
  function frus(cx, cy, z0, z1, w0, w1, mat, pat, d0, d1) {
    d0 = d0 === undefined ? w0 : d0; d1 = d1 === undefined ? w1 : d1;
    const h = z1 - z0, a = Math.hypot(h, w0 - w1), b = Math.hypot(h, d0 - d1);
    const pl = [
      [h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a + h / a * cx],
      [-h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a - h / a * cx],
      [0, h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b + h / b * cy],
      [0, -h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b - h / b * cy],
      [0, 0, 1, z1], [0, 0, -1, -z0]
    ];
    const pts = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { pts.push([cx + sx * w0, cy + sy * d0, z0]); pts.push([cx + sx * w1, cy + sy * d1, z1]); }
    S.pl(pl, pts, mat, pat);
  }
const pot = ramp("#5a3a2a", 0.55), bam = ramp("#4fae45", 0.55), bamD = ramp("#2f7a35", 0.55), leaf = ramp("#2fa040", 0.55), leafL = ramp("#7ad060", 0.5);
const strips = [ramp("#e83a3a", 0.55), ramp("#ffd23a", 0.5), ramp("#4ab8ee", 0.55), ramp("#ff8ab4", 0.5)];
const cord = flat("#fff4d8");

function build(t, S) {
  const ph = t * Math.PI * 2 / N;
  S.cyl(0, 0, 0, 5, 7, 6, pot, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? bamD : pot));
  // 笹竹（節つき）
  for (let i = 0; i < 4; i++) {
    const z0 = 5 + i * 10.4;
    S.cyl(0, 0, z0, z0 + 9.4, 1.9, 1.8, bam);
    S.cyl(0, 0, z0 + 9.4, z0 + 10.6, 2.3, 2.3, bamD);
  }
  S.cyl(0, 0, 46.6, 52, 1.7, 1.1, bam);
  // 枝
  const brA = [[0, 0, 40], [6, -3, 45], [13, -4, 46.5]];
  const brB = [[0, 0, 33], [-3, 7, 37], [-4, 14, 37.5]];
  S.chain(brA, 1.1, 0.8, bamD, null, 1.5);
  S.chain(brB, 1.1, 0.8, bamD, null, 1.5);
  // 短冊（風を受けて交互になびく）
  const att = [[6.5, -3.2, 44.4], [12, -4, 46], [-3.4, 9.6, 37.1], [-4, 13.6, 37.4]];
  att.forEach((p, i) => {
    const a = 0.3 * Math.sin(ph + i * 1.7);
    S.chain([[p[0], p[1], p[2]], [p[0], p[1], p[2] - 2]], 0.5, 0.5, cord, null, 1);
    S.xf(Rax(1, 1, 0, a), [p[0], p[1], p[2] - 2]);
    S.box(p[0], p[1], p[2] - 10, 0.5, 2.3, 8, strips[i], (lx, ly, lz) => (lz > p[2] - 4.5 ? strips[i] : strips[i]));
    S.xf(null);
  });
  // 笹の葉
  const lv = [[0, 0, 51, 0.4], [0, 0, 51, 2.4], [0, 0, 47, 4.2], [6, -3, 45, 1.2], [13, -4, 46.5, -0.4], [13, -4, 46.5, 0.8], [0, 0, 38, 3.2], [-3, 7, 37, 2.2], [-4, 14, 37.5, 1.6], [-4, 14, 37.5, 3.1], [0, 0, 30, -0.7], [0, 0, 26, 5.2]];
  lv.forEach((p, i) => {
    const sw = 0.16 * Math.sin(ph + i * 0.9);
    S.xf(mul(Rz(p[3] + sw), Ry(0.35 + 0.1 * Math.sin(ph + i))), [p[0], p[1], p[2]]);
    S.ell(p[0] + 5.2, p[1], p[2], 5.4, 1.5, 0.5, i % 2 ? leaf : leafL);
    S.xf(null);
  });
}


  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tanabata_bamboo_iso;
},
function(){
const kayaributa_iso = (() => {
  // 蚊遣り豚　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1.3, OX = 33, OY = 59; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), hb: [hx + hy, (hx + hy) / 2 + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { hb: [rm * 1.4143, rm * 0.7072 + (z1 - z0) / 2], c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { hb: [Math.hypot(rx, ry), Math.hypot((rx * rx + ry * ry) / 4, rz)], c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const hbx = p.hb && !p.M, rx = hbx ? K * p.hb[0] + 1 : K * p.r * 1.4143 + 1, ry = hbx ? K * p.hb[1] + 1 : K * p.r * 1.2248 + 1;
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
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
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
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // 四角すい台（底の半幅 w0,d0 → 上の半幅 w1,d1）
  function frus(cx, cy, z0, z1, w0, w1, mat, pat, d0, d1) {
    d0 = d0 === undefined ? w0 : d0; d1 = d1 === undefined ? w1 : d1;
    const h = z1 - z0, a = Math.hypot(h, w0 - w1), b = Math.hypot(h, d0 - d1);
    const pl = [
      [h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a + h / a * cx],
      [-h / a, 0, (w0 - w1) / a, (h * w0 + (w0 - w1) * z0) / a - h / a * cx],
      [0, h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b + h / b * cy],
      [0, -h / b, (d0 - d1) / b, (h * d0 + (d0 - d1) * z0) / b - h / b * cy],
      [0, 0, 1, z1], [0, 0, -1, -z0]
    ];
    const pts = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { pts.push([cx + sx * w0, cy + sy * d0, z0]); pts.push([cx + sx * w1, cy + sy * d1, z1]); }
    S.pl(pl, pts, mat, pat);
  }
const clay = ramp("#f6efe2", 0.42), earIn = ramp("#f0b0a8", 0.5), dark = flat("#2b2030"), nose = ramp("#e9a89a", 0.5);
const coil = ramp("#3f8a3a", 0.55), coilD = ramp("#1f4a24", 0.5), smoke = ramp("#ffffff", 0.3);

function build(t, S) {
  const ph = t * Math.PI * 2 / N;
  const glow = Math.sin(ph) > 0.5;
  // 足
  for (const [x, y] of [[-6, 5.5], [-6, -5.5], [7, 5], [7, -5]]) S.cyl(x, y, 0, 4, 2.7, 2.5, clay);
  // 胴・頭
  S.ell(-1, 0, 11, 13, 9.4, 8.8, clay);
  S.ell(10.5, 0, 12, 6.8, 6.6, 6.4, clay);
  S.ell(16, 0, 11, 3.4, 4.2, 3.4, nose);
  S.ell(18.8, 0, 11, 0.9, 1.6, 1.6, dark);
  for (const sg of [-1, 1]) {
    S.ell(15.6, sg * 2.2, 14.6, 0.9, 0.9, 1, dark);
    S.ell(8.5, sg * 4.6, 18.4, 2.4, 1.6, 3, glow ? ramp("#ffffff", 0.2) : clay);
    S.ell(9.2, sg * 5.3, 18, 1.1, 0.9, 1.8, earIn);
  }
  // 背中の穴と蚊取り線香
  S.cyl(-4, 0, 17.2, 20.2, 5.2, 5.2, clay, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.5) return clay;
    const d = Math.hypot(lx + 4, ly), a = Math.atan2(ly, lx + 4);
    return d > 4.2 ? clay : (((d * 0.62 + a / (2 * Math.PI)) % 1 + 1) % 1 < 0.55 ? coil : coilD);
  });
  // しっぽ
  S.chain([[-13, 0, 11], [-16, 0, 14], [-16.5, 1, 18], [-14, 1.6, 20.5]], 1.2, 0.8, clay, null, 1.3);
  // 煙（口の穴から立ち昇る）
  for (let j = 0; j < 8; j++) {
    const u = ((j / 8 + t / N) % 1);
    const r = 0.5 + 2.4 * Math.sin(Math.PI * Math.min(1, u * 1.15));
    S.ell(19 + 3.5 * Math.sin(u * 7 + ph) + u * 2, 3 * Math.sin(u * 6 + ph * 2) * u, 12 + 34 * u, r, r, r, smoke);
  }
}


  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kayaributa_iso;
}
]);
