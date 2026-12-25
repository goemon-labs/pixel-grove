window.pixelBatch("4601-iso",[
function(){
const ratatouille_iso = (() => {
  // ラタトゥイユ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let side; // A<0（広がりの急な円すい）では「内側」が二つの根の外側になる
      if (A > 0) {
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; side = null; }
        else { if (sb < lo) return false; side = sb; }
      } else {
        if (zb >= sb) side = null;
        else if (za <= sa) side = zb <= sa ? null : sa;
        else return false;
      }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 48;
OY = 49; K = 0.818; EDGE = 3;
const pot = R("#d02432"), potIn = R("#8a1426"), soup = R("#d8581c"), soupHi = R("#f08428");
const veg = [[R("#2f8a42"), R("#cfe88a"), C("#8fbf58")], [R("#e59a14"), R("#ffe680"), C("#d8a428")],
  [R("#5a2d86"), R("#f2e2c4"), C("#b89a86")], [R("#b8182a"), R("#ff6a50"), C("#ffd08a")]];

function build(f, S) {
  const ph = f * TAU / N;
  // 鍋の胴と中の煮汁
  S.cyl(0, 0, 0, 15, 19, 22, pot, (x, y, z) => {
    const r = Math.hypot(x, y);
    if (z > 14.6) return r > 19.5 ? pot : r > 17.8 ? potIn : Math.sin(x * 0.7) + Math.sin(y * 0.8 + ph * 2) > 1 ? soupHi : soup;
    return pot;
  });
  for (let i = 0; i < 90; i++) {
    const a = i * TAU / 90;
    S.ball(21.2 * Math.cos(a), 21.2 * Math.sin(a), 15.4, 1.3, pot);
  }
  // 左右の取っ手
  for (const s of [-1, 1]) {
    const d = 0.707 * s;
    const at = (u, v, z) => [d * u + 0.707 * v * s, -d * u + 0.707 * v * s, z];
    S.chain([at(20, -7, 12), at(27, -4, 12.5), at(27, 4, 12.5), at(20, 7, 12)], 2, 2, pot);
  }
  // 渦巻き状に重なる薄切り
  const slice = (r, a, z, kind, rad) => {
    const [skin, flesh, seed] = veg[kind];
    S.xf(Rz(a));
    S.xf(mulX(a, -0.5), [r * Math.cos(a), r * Math.sin(a), z]);
    const cx = r * Math.cos(a), cy = r * Math.sin(a);
    S.ell(cx, cy, z, rad, rad, 1.5, skin, (x, y) => {
      const q = Math.hypot(x - cx, y - cy);
      if (q > rad - 1.4) return skin;
      return q > 1 && q < 2.4 && (Math.round(x) + Math.round(y)) % 3 === 0 ? [seed, seed, seed, seed, seed] : flesh;
    });
    S.xf();
  };
  for (let k = 0; k < 11; k++) slice(13.4, k * TAU / 11 + 0.15, 16.5, k % 4, 5.2);
  for (let k = 0; k < 6; k++) slice(6.6, k * TAU / 6 + 0.6, 18, (k + 2) % 4, 4.8);
  slice(0, 0.4, 19.6, 3, 3.8);
  S.line([-2, 2, 22], [3, -2, 22.5], C("#35a253"), 3);
  S.line([0, -2, 22], [2, 3, 22.5], C("#6cca55"), 3);
  // 泡
  [[16, 2.4, 0], [15.5, 0.6, 17], [3, -2.2, 31], [17, 1.6, 9], [10, 4, 39]].forEach(b => {
    const t = (f + b[2]) % 24, x = b[0] * Math.cos(b[1]), y = b[0] * Math.sin(b[1]);
    if (t >= 8 && t < 17) S.ball(x, y, 17 + (t - 8) * 0.25, 1.6 + (t - 8) * 0.12, soupHi, () => R("#ff9a2e"));
    else if (t >= 17 && t < 20) S.spark(x, y, 21, 2, C("#ffc46a"));
  });
  // 湯気
  [-11, 1, 12].forEach((u, k) => {
    const off = (f + k * 16) % 48;
    for (let j = 0; j < 12; j++) {
      const z = 29 + j + off / 8;
      const s = u + Math.round(2.4 * Math.sin(j * 0.55 - ph * 3 + k * 2));
      const c = j > 1 && j < 10 ? C("#c3cbdc") : C("#eef2fa");
      S.glow(s * 0.7 - 3, -s * 0.7 - 3, z, c);
      if (j > 2 && j < 9) S.glow(s * 0.7 - 2.3, -s * 0.7 - 3.7, z, C("#eef2fa"));
    }
  });
}
// 接線まわりに傾ける行列（薄切りが瓦のように重なる）
function mulX(a, tilt) {
  const x = -Math.sin(a), y = Math.cos(a), c = Math.cos(tilt), s = Math.sin(tilt), k = 1 - c;
  return [c + x * x * k, x * y * k, y * s, x * y * k, c + y * y * k, -x * s, -y * s, x * s, c];
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ratatouille_iso;
},
function(){
const gibbon_iso = (() => {
  // テナガザル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 48;
OX = 39; OY = 65; K = 0.86; EDGE = 4;
const bark = R("#8a4c2a"), leaf = R("#35a253"), fur = R("#564e70", 0.5), furD = R("#484160", 0.5),
  pale = R("#ecd2b8"), white = R("#fffaf2"), face = R("#2e2839"), muzzle = R("#c98a6e"), K0 = F("#1b1622"), W = F("#ffffff");

function build(f, S) {
  const ph = f * TAU / N;
  const a = 0.45 * Math.sin(ph * 2);
  const half = f < 24 ? 0 : 1, side = half ? -1 : 1, swing = Math.sin((f % 24) / 24 * Math.PI);
  const top = 46;
  // 枝と葉（奥行き方向へ斜めに伸びる）
  S.chain([[-27, 0, top - 1], [-12, 0, top], [4, 0, top - 0.5], [16, 0, top + 0.5], [27, 0, top]], 2.6, 2.4, bark);
  S.chain([[-19, 0, top], [-23, -5, top + 4]], 1.3, 0.9, bark);
  S.chain([[19, 0, top], [23, 5, top + 4]], 1.3, 0.9, bark);
  [[-25, -6, top + 6], [-18, 4, top + 2], [24, 6, top + 6], [27, -4, top + 1]].forEach((l, k) => {
    const w = Math.round(Math.sin(ph * 2 + k));
    S.ell(l[0] + w, l[1], l[2], 4.8, 3.4, 1.8, leaf, (x, y) => Math.abs(y - l[1]) < 0.6 ? R("#21704a") : leaf);
  });
  // 握った手を支点に体が振れる
  const P = (x, z, y, k) => {
    const an = a * (k === undefined ? 1 : k), d = top - z;
    return [x * Math.cos(an) + d * Math.sin(an), y || 0, top - d * Math.cos(an) + x * Math.sin(an) * 0.3];
  };
  const hipL = P(-4, 14), hipR = P(4, 14);
  [[hipL, -1], [hipR, 1]].forEach(([h, s]) => {
    const knee = [h[0] + s * 8 - a * 5, h[1] + 5, h[2] - 3];
    const foot = [h[0] + s * 4 - a * 9, h[1] + 4, h[2] - 11];
    S.chain([h, knee, foot], 3.4, 2.4, s < 0 ? furD : fur);
    S.ell(foot[0] + s, foot[1] + 1.5, foot[2] - 0.5, 3, 3.4, 2, pale);
  });
  const chest = P(0, 27), low = P(0, 16);
  S.chain([chest, low], 7.4, 6.6, fur, (x, y, z) => y > 4.6 && Math.abs(x - z * 0 - (chest[0] + low[0]) / 2) < 4 ? R("#776a8c") : fur);
  // 自由な腕：枝から横へ下ろして戻す
  const free = [side * swing * 22 - side * 2.5, 2 + swing * 6, top - swing * 24];
  const fsh = P(side * 5, 27, 1);
  const elbow = [(fsh[0] + free[0]) / 2 + side * (3 + swing * 3), (fsh[1] + free[1]) / 2 + 2, (fsh[2] + free[2]) / 2 - 2 * swing];
  S.chain([fsh, elbow, free], 3, 2.2, fur);
  S.ball(free[0], free[1], free[2], 3, pale);
  // つかむ腕
  const gsh = P(-side * 5, 27, 0), grip = [-side * 2.5, 0.5, top];
  S.chain([gsh, [(gsh[0] + grip[0]) / 2 - side * 6, 1, (gsh[2] + grip[2]) / 2], grip], 3, 2.2, furD);
  S.ell(grip[0], grip[1], grip[2] + 0.5, 3, 3.6, 3.2, pale);
  // 頭：白い縁の黒い顔
  const h = P(0, 30.5, 0, 0.6), c = [h[0] + 1, 6, h[2] - 0.5];
  const fx = 0.5, fy = 0.82, fz = 0.28;
  S.ball(c[0], c[1], c[2], 9.4, fur, (x, y, z) => {
    const dx = x - c[0], dy = y - c[1], dz = z - c[2];
    const d = (dx * fx + dy * fy + dz * fz) / 9.4 / Math.hypot(fx, fy, fz);
    if (d > 0.8) return face;
    return d > 0.6 ? white : fur;
  });
  const eye = (u, v, r, m) => {
    const d = [c[0] + fx * 9.2 + u * 0.85, c[1] + fy * 9.2 - u * 0.52, c[2] + fz * 9.2 + v];
    S.ball(d[0], d[1], d[2], r, m);
    return d;
  };
  const blink = f === 20 || f === 21;
  for (const s of [-1, 1]) {
    const e = eye(s * 3, 0.8, 1.6, blink ? face : white);
    if (!blink) S.ball(e[0] + 0.9, e[1] + 1.1, e[2] + 0.4, 0.9, K0);
  }
  eye(0, -3.2, 2.4, muzzle);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gibbon_iso;
},
function(){
const garuda_iso = (() => {
  // 神鳥ガルーダ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 48;
OX = 40; OY = 65; K = 0.95; EDGE = 3;
const red = R("#d02432"), red2 = R("#a3162a"), flame = R("#f07820"), gold = R("#ffc028"), skin = R("#d98e6a"),
  cream = R("#fff0de"), K0 = F("#1b1622"), gem = R("#3fc2b4"), ruby = R("#ec3d3c");

function build(f, S) {
  const ph = f * TAU / N;
  const flap = Math.sin(ph * 2);
  const b = -1.5 * flap;
  // 翼（斜め奥と手前へ広がる風切り羽）
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const ang = 0.95 - k * 0.27 + flap * 0.5 + (s < 0 ? -0.42 : 0.18), L = 25 - k * 2;
      const pivot = [s * 6, -5 - k * 0.7, 27 + b - k * 0.8];
      S.xf(Ry(s > 0 ? -ang : -(Math.PI - ang)), pivot);
      const x0 = pivot[0], end = x0 + L;
      S.ell(x0 + L / 2, pivot[1], pivot[2], L / 2 + 1, 1.8, 3.1, k % 2 ? red2 : red, x => x > end - 6 ? gold : x > end - 10 ? flame : k % 2 ? red2 : red);
      S.xf();
    }
    S.chain([[s * 5, -4, 29 + b], [s * (5 + 10 * Math.cos(0.8 + flap * 0.4)), -4, 29 + b + 10 * Math.sin(0.8 + flap * 0.4)]], 3.2, 2, gold);
  }
  // 尾羽
  [-6, 0, 6].forEach((d, k) => {
    const w = Math.sin(ph * 2 + k) * 1.5;
    S.chain([[d * 0.4, -4, 14 + b], [d + w, -8, 1 + Math.abs(d) * 0.3]], 1.8, 3, k === 1 ? gold : red);
  });
  // 脚と鉤爪
  for (const s of [-1, 1]) {
    S.chain([[s * 4, 0, 15 + b], [s * 6, 1, 7 + b]], 3.4, 2.4, red);
    S.chain([[s * 6, 1, 7 + b], [s * 6.5, 2, 3 + b]], 1.5, 1.5, gold);
    for (const t of [-2.6, 0, 2.6]) S.chain([[s * 6.5, 2, 3 + b], [s * 6.5 + t, 6, 1 + b]], 1.1, 0.8, gold);
  }
  // 腰布・帯
  S.cyl(0, 0, 9 + b, 18 + b, 8, 5.4, red, (x, y, z) => z < 10.6 + b ? gold : Math.abs(x - y * 0.5) < 1.8 && y > 0 ? gold : red);
  S.cyl(0, 0, 17 + b, 20 + b, 6, 6, gold, (x, y, z) => y > 4.5 && Math.abs(x - 1) < 1.3 ? ruby : gold);
  // 人の胴
  S.ell(0, 0, 25 + b, 7.6, 5.4, 6.4, skin, (x, y, z) => y > 3 && Math.abs(x) < 0.6 && z < 24 + b ? R("#a85f4a") : skin);
  // 腕（胸の前で構える）
  for (const s of [-1, 1]) {
    S.chain([[s * 8, 0, 28 + b], [s * 12, 2, 21 + b], [s * 4, 8, 22 + b - flap]], 2.4, 1.9, skin);
    S.ball(s * 10, 4, 21.5 + b, 2.3, gold);
  }
  // 首飾り
  for (let i = 0; i <= 14; i++) {
    const a = i / 14 * Math.PI;
    S.ball(Math.cos(a) * 6, 2.5 + Math.sin(a) * 3.4, 30.5 + b - Math.sin(a) * 3.5, 1.2, gold);
  }
  S.ball(0.6, 6.6, 25.5 + b, 1.8, gem);
  // 鳥の頭
  const c = [1, 1, 38 + b];
  S.ball(c[0], c[1], c[2], 8, red, (x, y, z) => {
    const d = ((x - c[0]) * 0.45 + (y - c[1]) * 0.89) / 8;
    return d > 0.62 && z < c[2] + 3.5 ? cream : red;
  });
  for (const s of [-1, 1]) {
    const ex = c[0] + 0.45 * 7.6 + s * 3, ey = c[1] + 0.89 * 7.6 - s * 1.5;
    S.ball(ex, ey, c[2] + 1.2, 1.5, gold);
    S.ball(ex + 0.6, ey + 0.8, c[2] + 1.2, 1, K0);
    S.line([ex - s * 2.2, ey + 1, c[2] + 3], [ex + s * 1.8, ey, c[2] + 4.6], C("#1b1622"), 3);
  }
  // くちばし（下向きの鉤形）
  S.chain([[5, 8.5, 37 + b], [6.4, 11, 36 + b], [6.8, 11.4, 33.5 + b]], 2.5, 0.8, gold);
  // 宝冠
  S.cyl(c[0], c[1] - 0.5, 43.5 + b, 46.5 + b, 6, 6.4, gold, (x, y, z) => Math.sin(Math.atan2(y - c[1], x - c[0]) * 5) > 0.75 && z < 45.8 + b ? gem : gold);
  for (let k = 0; k < 6; k++) {
    const a = k * TAU / 6 + 0.9;
    S.cyl(c[0] + 5 * Math.cos(a), c[1] + 5 * Math.sin(a), 46 + b, 50 + b, 1.8, 0.2, gold);
  }
  S.cyl(c[0], c[1], 46 + b, 52 + b, 2.6, 0.5, gold);
  S.ball(c[0], c[1], 52.5 + b, 1.7, ruby);
  // 炎色の光
  for (let k = 0; k < 9; k++) {
    const t = (f * 2 + k * 11) % 48, sd = k % 2 ? 1 : -1;
    const x = 40 + sd * (17 + (k * 7) % 17) + Math.round(2 * Math.sin(ph * 2 + k));
    const y = 70 - t * 0.8 - (k % 3) * 5;
    if (t < 30) S.spark2(x, y, t > 8 && t < 22 ? 1 : 0, C(k % 3 ? "#ff9a2e" : "#ffcb3d"), C("#fff09a"), true);
    else S.dot2(x, y, C("#e06a1c"), true);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return garuda_iso;
},
function(){
const peking_opera_iso = (() => {
  // 京劇の武将役　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 48;
OX = 40; OY = 67; K = 0.87; EDGE = 3;
const red = R("#d02432"), blue = R("#2f6fd0"), green = R("#2f9a58"), gold = R("#ffc028"), skin = R("#fff0de"),
  black = R("#2e2839"), white = R("#fffaf2"), quill = R("#c8823f"), tip = R("#fff09a"), pink = R("#ee6fa0"), hand = R("#f4b88e");

function build(f, S) {
  const ph = f * TAU / N;
  const sw = Math.sin(ph * 2), tilt = 1.2 * Math.sin(ph);
  // 背の四本の旗
  [[-1, 17, 36, 0], [1, 17, 36, 1], [-1, 23, 22, 2], [1, 23, 22, 3]].forEach(q => {
    const [s, dx, top, k] = q;
    const x = s * dx * 0.56 - 6, y = -s * dx * 0.56 - 6, z = top + 8;
    S.chain([[s * 4, -6, 20], [x, y, z + 1]], 1, 1, gold);
    const w = Math.sin(ph * 3 + k * 1.7) * 2.4;
    const m = k % 3 === 0 ? red : k % 3 === 1 ? blue : green;
    S.ypr(y - 1.5, y, [[x, z + 1], [x + s * 10, z - 5 + w], [x - s * 1, z - 14 + w * 0.5]], m, (px, py, pz) => {
      const edge = pz > z - (px - x) * s * 0.62 - 0.8 || pz < z - 14 + (px - x) * s * 0.82 + 1.6;
      return edge ? gold : m;
    });
    S.ball(x, y, z + 2, 1.8, gold);
  });
  // 雉の長い羽
  for (const s of [-1, 1]) {
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      pts.push([tilt + s * (4 + t * 24), -1 - t * 3, 46 + Math.sin(t * 2.3) * 12 - t * t * 5 + sw * t * t * 4 * s]);
    }
    S.chain(pts, 1.8, 0.8, quill, x => Math.floor(Math.abs(x) / 3.2) % 2 ? tip : quill, 0.8);
  }
  // 靴
  for (const s of [-1, 1]) {
    S.bx(s * 6 - 3.4, s * 6 + 3.4, -3, 6, 0, 3, white);
    S.bx(s * 6 - 3, s * 6 + 3, -3, 4, 3, 8, black);
  }
  // 衣装
  S.cyl(0, 0, 6, 25, 13, 7.4, red, (x, y, z) => {
    if (z < 8) return gold;
    if (y > 0 && Math.abs(x) < 4.4) return Math.abs(x) > 3.2 || (z % 5 < 1.2 && Math.abs(x) < 1) ? gold : green;
    return red;
  });
  S.cyl(0, 0, 18, 21.4, 9.6, 8.8, gold, (x, y, z) => y > 6 && Math.abs(x) < 2.4 ? R("#1f8a8a") : gold);
  S.ell(0, 0, 25, 8.6, 6.6, 6, red);
  // 袖と手
  S.chain([[-8, 0, 28], [-15, 4, 21], [-8, 8, 20]], 3.8, 3, red);
  S.ball(-6, 9.5, 20, 2.4, hand);
  const arm = sw * 2;
  S.chain([[8, 0, 28], [15, 3, 27], [17, 6, 32 + arm]], 3.8, 3.2, red);
  S.ball(17.5, 6.5, 34 + arm, 3, white);
  S.ball(18, 7, 37.5 + arm, 2.2, hand);
  // 肩当て
  for (const s of [-1, 1]) S.ell(s * 8.6, 0, 30, 5.2, 4.4, 2.8, gold, (x, y, z) => Math.abs(x - s * 9.4) < 1 && z > 31 ? red : gold);
  // 顔と隈取り（手前左へ向ける）
  const c = [tilt + 0.5, 2, 39], fx = 0.55, fy = 0.835;
  S.ball(c[0], c[1], c[2], 9, skin, (x, y, z) => {
    const dx = x - c[0], dy = y - c[1], w = z - c[2];
    const u = dx * fy - dy * fx, d = dx * fx + dy * fy;
    if (d < 3) return black;
    const au = Math.abs(u);
    if (au < 0.9 && w > -0.5) return red;
    if (au > 1.4 && au < 6.4 && w > -1.6 && w < 2.6 - (au - 3) * (au - 3) * 0.08) {
      return au > 2.4 && au < 4.4 && w > -0.3 && w < 1.4 ? (au < 3.4 ? black : white) : black;
    }
    if (au > 2 && au < 5 && w > 2.6 && w < 3.9) return red;
    if (au > 4.4 && w < -1.6 && w > -4) return pink;
    if (au < 2.6 && w < -3.4 && w > -5.2) return red;
    return skin;
  });
  // 冠
  S.cyl(c[0], c[1] - 0.6, 45, 49, 8.6, 7.6, gold, (x, y, z) => {
    const a = Math.atan2(y - c[1], x - c[0]);
    return z > 46 && z < 48 && Math.sin(a * 7) > 0.6 ? (Math.sin(a * 3.5) > 0 ? blue : red) : gold;
  });
  S.cyl(c[0], c[1] - 1, 49, 55, 5.4, 0.6, gold);
  S.ball(c[0], c[1] - 1, 55.5, 2.2, red);
  for (const s of [-1, 1]) {
    S.ball(c[0] + s * 6.6, c[1] - s * 3, 50 - Math.abs(sw), 2.4, pink);
    S.ball(c[0] + s * 8.6, c[1] - s * 4.6, 40 + sw * s * 0.6, 2, red);
    S.line([c[0] + s * 8.6, c[1] - s * 4.6, 39], [c[0] + s * 9 + sw, c[1] - s * 4.6, 33], C("#d02432"), 1.5);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return peking_opera_iso;
},
function(){
const mobius_strip_iso = (() => {
  // メビウスの帯　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let side; // A<0（広がりの急な円すい）では「内側」が二つの根の外側になる
      if (A > 0) {
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; side = null; }
        else { if (sb < lo) return false; side = sb; }
      } else {
        if (zb >= sb) side = null;
        else if (za <= sa) side = zb <= sa ? null : sa;
        else return false;
      }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 60;
OX = 40; OY = 41; K = 0.828; EDGE = 5;
const blueR = R("#3b7fd8"), orR = R("#ff9a2e"), edgeB = C("#bfe8ff"), edgeO = C("#fff09a"), midB = C("#64b5f0"), midO = C("#ffc46a");
const RAD = 21, W = 10;
function point(u, v) {
  const rr = RAD + v * Math.cos(u / 2);
  const a = u - 0.15 + Math.PI / 4;
  return [rr * Math.cos(a), rr * Math.sin(a), v * Math.sin(u / 2) * 1.2];
}
function normal(u, v) {
  const p = point(u, v), a = point(u + 0.01, v), b = point(u, v + 0.3);
  const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
  let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
  const l = Math.hypot(nx, ny, nz) || 1;
  return [p, nx / l, ny / l, nz / l];
}
// 帯の形は固定なので最初に点群を作っておく
const ribbon = [];
for (let i = 0; i < 440; i++) {
  const u = i / 440 * TAU;
  for (let j = 0; j <= 30; j++) {
    const v = -W + j / 30 * 2 * W;
    const n = normal(u, v), p = n[0];
    let nx = n[1], ny = n[2], nz = n[3];
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const blue = Math.cos(u) > -0.05;
    const l = (nx * LX + ny * LY + nz * LZ) / LL;
    let c = (blue ? blueR : orR)[shade(l)];
    if (Math.abs(v) > W - 1.3) c = blue ? edgeB : edgeO;
    else if (Math.abs(v) > W - 2.6) c = (blue ? blueR : orR)[0];
    else if (Math.floor(i / 22) % 2 === 0 && Math.abs(v) < 1) c = blue ? midB : midO;
    ribbon.push([p[0], p[1], p[2], c]);
  }
}

function build(f, S) {
  const bob = Math.round(1.5 * Math.sin(f * TAU / N));
  for (const q of ribbon) S.pt(q[0], q[1], q[2] + bob, q[3]);
  // 帯の上を巡る光の玉（二周で一続き）
  for (let t = 5; t >= 0; t--) {
    const u = ((f - t * 1.3 + N) % N) / N * TAU * 2;
    const n = normal(u, 0), p = n[0];
    const sg = n[1] + n[2] + n[3] < 0 ? -1 : 1;
    const x = p[0] + n[1] * 2.5, y = p[1] + n[2] * 2.5, z = p[2] + n[3] * 2.5 + bob;
    const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
    if (t > 0) {
      S.dot2(sx, sy, C(t < 3 ? "#fff09a" : "#ffcb3d"));
      if (t < 3) S.dot2(sx + 1, sy, C("#ffcb3d"));
    } else {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 10) S.dot2(sx + dx, sy + dy, C(d <= 2 ? "#ffffff" : d <= 5 ? "#fff09a" : d <= 8 ? "#ffcb3d" : "#8a5412"));
      }
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mobius_strip_iso;
},
function(){
const throat_spray_iso = (() => {
  // のど用スプレー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let side; // A<0（広がりの急な円すい）では「内側」が二つの根の外側になる
      if (A > 0) {
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; side = null; }
        else { if (sb < lo) return false; side = sb; }
      } else {
        if (zb >= sb) side = null;
        else if (za <= sa) side = zb <= sa ? null : sa;
        else return false;
      }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 48;
OX = 37; OY = 55; K = 0.798; EDGE = 4;
const blue = R("#3b7fd8"), blueHi = R("#8ccff5"), white = R("#eef2fa"), gray = R("#939bb4"), label = R("#fffaf2"),
  teal = R("#1f8a8a"), skin = R("#f4b88e"), nail = R("#ffa6c4");
const oct = (cx, cy, r, c) => [[cx - r + c, cy - r], [cx + r - c, cy - r], [cx + r, cy - r + c], [cx + r, cy + r - c], [cx + r - c, cy + r], [cx - r + c, cy + r], [cx - r, cy + r - c], [cx - r, cy - r + c]];

function build(f, S) {
  const t = f % 24;
  const d = t < 3 ? t : t < 11 ? 3 : t < 14 ? 13 - t : 0;
  const bx = 6, by = -6;
  // 瓶と白いラベル（しずくの印）
  S.vpr(0, 26, oct(bx, by, 11, 3.5), blue, (x, y, z, nx, ny) => {
    if (z > 7 && z < 19 && (ny > 0.6 || nx > 0.6)) {
      if (ny > 0.6) {
        const u = x - bx, w = z - 12;
        if (u * u + (w < 0 ? w * w : w * w * 0.35) < 9 - Math.max(0, w) * 1.6) return teal;
      }
      return label;
    }
    return ny > 0.6 && x > bx - 6.5 && x < bx - 4.5 && z > 20 ? blueHi : blue;
  });
  S.cyl(bx, by, 26, 29, 8, 7, blueHi);
  // ポンプ
  S.cyl(bx, by, 29, 34, 7, 7, white, (x, y, z) => Math.floor(Math.atan2(y - by, x - bx) * 5) % 2 ? white : gray);
  S.cyl(bx, by, 34, 39 - d, 3.6, 3.6, gray);
  S.vpr(39 - d, 44 - d, oct(bx, by, 6.4, 2), white);
  // 曲がった長いノズル（手前左へ）
  S.chain([[bx, by + 5, 41 - d], [bx, by + 16, 43 - d], [bx, by + 24, 40 - d], [bx, by + 28, 34 - d]], 2.4, 1.8, white);
  S.ball(bx, by + 28.5, 33 - d, 2.4, blue);
  // 親指と手
  S.chain([[bx + 20, by - 9, 57 - d], [bx + 10, by - 4, 54 - d], [bx + 1, by, 47 - d]], 4.6, 3.6, skin);
  S.ell(bx + 2.5, by + 1.5, 49.5 - d, 2.6, 2.6, 1.6, nail);
  S.chain([[bx + 20, by - 9, 57 - d], [bx + 20, by - 4, 46 - d], [bx + 13, by + 3, 38 - d]], 4, 2.8, skin);
  // 霧
  if (t >= 2 && t < 20) {
    const age = t - 2;
    for (let k = 0; k < 52; k++) {
      const a = ((k * 37) % 52) / 52 - 0.5, b = ((k * 23) % 52) / 52 - 0.5;
      const sp = 0.7 + ((k * 13) % 10) / 14;
      const dist = 3 + age * sp * 1.5 - (k % 5) * 1.3;
      if (dist < 2 || dist > 21 - (age > 12 ? (age - 12) * 2 : 0)) continue;
      const x = bx + a * dist * 1.1, y = by + 29 + dist * 0.45, z = 32 - d - dist * 0.95 + b * dist * 0.7;
      const c = C(k % 3 === 0 ? "#64b5f0" : k % 3 === 1 ? "#bfe8ff" : "#3b7fd8");
      S.glow(x, y, z, c);
      if (dist > 7 && k % 4 === 0) { S.glow(x + 1, y, z, C("#bfe8ff")); S.glow(x, y, z - 1, c); }
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return throat_spray_iso;
},
function(){
const painted_nails_iso = (() => {
  // ネイルした指先　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let side; // A<0（広がりの急な円すい）では「内側」が二つの根の外側になる
      if (A > 0) {
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; side = null; }
        else { if (sb < lo) return false; side = sb; }
      } else {
        if (zb >= sb) side = null;
        else if (za <= sa) side = zb <= sa ? null : sa;
        else return false;
      }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 48;
OX = 43; OY = 45; K = 0.754; EDGE = 2;
const skin = R("#f4b88e", 0.45), pinkN = R("#ee6fa0"), goldN = R("#ffc028"), cuff = R("#ffa6c4"), lace = R("#fffaf2"),
  blue = R("#64b5f0");

function build(f, S) {
  const lift = k => { const t = (f - k * 8 + N) % N; return t < 12 ? 4.5 * Math.sin(t / 12 * Math.PI) : 0; };
  // 手首と袖口（右下から左上へ伸びる手）
  S.chain([[10, 1, 8], [18, 1, 8]], 9, 9, skin);
  S.xpr(19, 29, circ(1, 8, 11.5, 14), cuff, (x, y, z) => x < 21 ? lace : (Math.round(y / 3) + Math.round(z / 3) + Math.round(x / 3)) % 4 === 0 ? lace : cuff);
  S.ell(7, 1, 8, 13, 16.5, 6.4, skin);
  // そろえた四本の指
  const fingers = [[-19, -14, 3.8], [-25, -4.8, 4], [-27, 4.6, 4], [-21, 14, 3.6]];
  const nail = (x, y, z, dx, dy, k) => {
    S.ell(x, y, z, 6, 3.4, 2.2, pinkN, (px, py) => (px - x) * dx + (py - y) * dy > 1.6 ? goldN : pinkN);
    // 艶が流れる
    const sh = ((f * 2 - k * 7 + 96) % 48) - 8;
    if (sh >= -4 && sh <= 5) for (let j = -1; j <= 1; j++) S.pt(x + sh * dx - j * dy, y + sh * dy + j * dx, z + 2.6, WHITE);
    S.ball(x - dx * 3, y - dy * 3, z + 2, 1.3, k % 2 ? R("#fff09a") : blue);
  };
  fingers.forEach((q, k) => {
    const up = lift(k);
    S.chain([[2, q[1] * 0.95, 9], [-9, q[1], 9 + up * 0.5], [q[0], q[1], 7 + up]], q[2] + 0.3, q[2], skin);
    nail(q[0] + 1.6, q[1], 10.4 + up, -1, 0, k);
  });
  // 親指
  const tl = lift(4);
  S.chain([[10, 12, 7], [3, 24, 5 + tl * 0.5], [-6, 29, 4 + tl]], 5.4, 4.2, skin);
  nail(-4.6, 28.4, 7.4 + tl, -0.89, 0.45, 4);
  [[-28, -18, 16, 0], [12, -26, 14, 16], [-18, 28, 14, 32]].forEach(s => {
    const t = (f + s[3]) % 24;
    if (t < 12) S.spark(s[0], s[1], s[2], t < 3 || t > 8 ? 1 : 3, C("#ffcb3d"), WHITE);
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return painted_nails_iso;
},
function(){
const bamboo_leaf_boat_iso = (() => {
  // 笹舟　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let side; // A<0（広がりの急な円すい）では「内側」が二つの根の外側になる
      if (A > 0) {
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; side = null; }
        else { if (sb < lo) return false; side = sb; }
      } else {
        if (zb >= sb) side = null;
        else if (za <= sa) side = zb <= sa ? null : sa;
        else return false;
      }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 48;
OX = 40; OY = 48; K = 0.93; EDGE = 3;
const water = R("#3b7fd8", 0.45), ripple = C("#8ccff5"), foam = C("#dff2ff"), deep = R("#2b4fa8"),
  leaf = R("#4cb04a"), leafD = R("#21704a"), leafL = R("#8fd85a"), vein = R("#2f9a4a"), stem = R("#9a8c3a");

function build(f, S) {
  const ph = f * TAU / N;
  const bob = 1.8 * Math.sin(ph * 2), tilt = 0.07 * Math.sin(ph * 2 + 1.3);
  // 水面と波紋
  S.cyl(0, 0, -5, 0, 24, 25.5, water, (x, y, z) => {
    if (z < -0.4) return deep;
    const q = Math.hypot(x, y * 1.35);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48, rr = 16 + t * 14;
      if (Math.abs(q - rr) < 0.7) return F(t < 0.6 ? "#8ccff5" : "#64b5f0");
    }
    if (x * x + y * y > 590) return F("#8ccff5");
    return Math.abs(x) < 19 && Math.abs(y - 3) < 7 ? deep : water;
  });
  S.xf(Ry(-tilt), [0, 0, 5], [0, 0, bob]);
  // 船底と側面
  S.vpr(0.5, 4, [[-18, -3], [-10, -5.5], [10, -5.5], [20, 0], [10, 5.5], [-10, 5.5], [-18, 3]], leafD);
  S.vpr(4, 6, [[-19, -5], [-10, -8], [11, -8], [23, 0], [11, 8], [-10, 8], [-19, 5]], leaf, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return leaf;
    return Math.abs(y) < 0.7 ? vein : Math.abs(((x - Math.abs(y) * 1.2) % 6 + 6) % 6) < 0.9 ? leafL : leaf;
  });
  S.ypr(5.8, 8.6, [[-18, 6], [19, 6], [23, 10], [-19, 9.5]], leaf, (x, y, z) => z > 8.6 ? leafL : Math.abs(z - 7.4) < 0.6 ? vein : leaf);
  S.ypr(-8.6, -5.8, [[-18, 6], [19, 6], [23, 10], [-19, 9.5]], leafD);
  // とがった先と茎
  S.chain([[18, 0, 6], [25, 0, 12], [28, 0, 21]], 3.2, 0.6, leafL);
  S.chain([[-18, 0, 6], [-24, 0, 7], [-28, 0, 11]], 1.8, 0.8, stem);
  // 折り返した両端の輪
  for (const s of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const a = i / 12 * Math.PI;
      pts.push([s * (13 + 6 * Math.cos(a)), 7 + 10.5 * Math.sin(a)]);
    }
    for (let i = 0; i < 12; i++) {
      const p = pts[i], q = pts[i + 1];
      const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1;
      const nx = -dz / l * 1.2, nz = dx / l * 1.2;
      S.group(200 + s);
      S.ypr(-6.5, 6.5, [[p[0] - nx, p[1] - nz], [q[0] - nx, q[1] - nz], [q[0] + nx, q[1] + nz], [p[0] + nx, p[1] + nz]], leaf,
        (x, y) => Math.abs(y) > 5.3 ? leafL : Math.abs(y) < 0.8 || Math.abs(Math.abs(y) - 3) < 0.5 ? vein : leaf);
      S.group();
    }
  }
  S.xf();
  // 水際の泡ときらめき
  for (let x = -18; x <= 19; x += 2) {
    const z = 1 + Math.sin(x * 0.7 + ph * 4) * 0.8;
    S.glow(x, 7.5 + Math.sin(x * 1.3 + ph * 2), z - 0.5, (x + f) % 6 < 3 ? WHITE : foam, true);
  }
  if (f % 24 < 12) S.spark(16, 14, 1, f % 24 < 4 || f % 24 > 8 ? 1 : 2, ripple, WHITE);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bamboo_leaf_boat_iso;
},
function(){
const ice_maker_machine_iso = (() => {
  // 卓上製氷機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let side; // A<0（広がりの急な円すい）では「内側」が二つの根の外側になる
      if (A > 0) {
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; side = null; }
        else { if (sb < lo) return false; side = sb; }
      } else {
        if (zb >= sb) side = null;
        else if (za <= sa) side = zb <= sa ? null : sa;
        else return false;
      }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 48;
OX = 40; OY = 59; K = 0.855; EDGE = 4;
const silver = R("#aab3c8"), silverHi = R("#dfe4f2"), dark = R("#3b3f55"), inner = R("#1c2a66"), innerS = R("#2b4fa8"),
  ice = R("#bfe8ff", 0.34), rod = R("#939bb4"), basket = R("#eef2fa");
const HX = 19, HY = 13;

function build(f, S) {
  const t = f % 24;
  for (const x of [-15, 15]) S.bx(x - 3, x + 3, 6, 12, -2.5, 0, dark);
  // 下の台（操作部は手前左面）
  S.bx(-HX, HX, -HY, HY, 0, 12, silver, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return inner;
    if (ny > 0.5) {
      if (z > 2.5 && z < 9.5 && x > -16 && x < 16) {
        for (let k = 0; k < 3; k++) {
          if (Math.hypot(x + 11 - k * 6, z - 6) < 2.1) return Math.floor(f / 8) % 3 === k ? F(["#bdea78", "#64b5f0", "#ffcb3d"][k]) : F("#8b90a8");
        }
        const k = Math.floor((x - 4) / 2.2);
        if (x > 4 && x < 15 && z > 4 && z < 8) return k <= Math.floor(f / 10) && (x - 4) % 2.2 < 1.5 ? F("#9aeedd") : F("#12565e");
        return dark;
      }
    }
    return silver;
  });
  // 奥の壁と左右の柱、上の蓋
  S.bx(-HX, HX, -HY, -HY + 3, 12, 37, inner, (x, y, z, nx, ny) => ny > 0.5 ? (z > 30 ? innerS : (Math.round(x + z) % 13 === 0 ? innerS : inner)) : silver);
  S.bx(-HX, -HX + 3, -HY + 3, HY, 12, 37, silver, (x, y, z, nx) => nx > 0.5 ? innerS : silver);
  S.bx(HX - 3, HX, -HY + 3, HY, 12, 37, silver, (x, y, z, nx, ny) => nx > 0.5 ? (z > 16 && z < 33 && y > -6 && y < 8 && (z % 4) < 1.4 ? dark : silver) : silver);
  S.bx(-HX, HX, -HY, HY, 37, 45, silver, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.abs(x) < 13 && Math.abs(y) < 8 ? (Math.abs(x) < 11.5 && Math.abs(y) < 6.5 ? silver : rod) : silverHi;
    return z < 39 ? rod : silver;
  });
  // 製氷の棒と弾丸形の氷
  S.bx(-15, 15, 5, 11, 34, 37, rod);
  [-10, 0, 10].forEach((x, k) => {
    S.cyl(x, 8, 28, 37, 1.6, 1.6, silverHi);
    const tt = (f + k * 16) % 48;
    if (tt < 26) {
      const h = Math.min(9, 2 + Math.floor(tt / 3));
      const low = 31 - h;
      if (h > 3) S.cyl(x, 8, low + 3, 31, 3.2, 3.2, ice);
      S.ell(x, 8, low + 3, 3.2, 3.2, 3, ice);
      S.glow(x - 1, 11.5, 29, WHITE, true);
    } else if (tt < 34) {
      const d = tt - 26, z = 23 - Math.min(9, d * d * 0.3 + d * 0.6);
      S.cyl(x + (k - 1) * d * 0.3, 8, z, z + 4, 2.8, 2.8, ice);
      S.ell(x + (k - 1) * d * 0.3, 8, z, 2.8, 2.8, 2.6, ice);
    }
  });
  // かごと氷の山
  [[-10, -3, 0.3], [-2, -5, -0.5], [7, -3, 0.9], [-7, 4, -1], [2, 3, 0.2], [11, 4, -0.4], [-1, -1, 1.2]].forEach((q, k) => {
    const j = (f + k * 8) % 48 < 3 ? 1 : 0, z = (k === 6 ? 17.5 : 14.5) + j;
    const a = q[2];
    S.chain([[q[0] - 2 * Math.cos(a), q[1] + 4 - 2 * Math.sin(a), z], [q[0] + 2 * Math.cos(a), q[1] + 4 + 2 * Math.sin(a), z]], 2.8, 2.3, ice, null, 1);
  });
  for (let x = -16; x <= 16; x += 8) S.line([x, 12, 12], [x, 12, 15], basket[2], 1);
  S.line([-16, 12, 15], [16, 12, 15], basket[4], 1);
  // 手前の透明な蓋のつや
  const sh = (f * 2) % 96;
  for (let z = 20; z < 36; z++) {
    const x = -22 + sh * 0.7 + (z - 20) * 0.5;
    if (x > -15 && x < 15 && z % 4 < 2) S.glow(x, HY, z, C("#bfe8ff"), true);
  }
  S.gline([-16, HY, 36], [16, HY, 36], C("#eef2fa"), true);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ice_maker_machine_iso;
},
function(){
const box_stairs_iso = (() => {
  // 箱階段　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function circ(a, b, r, n) { const p = []; for (let i = 0; i < n; i++) { const q = i * TAU / n; p.push([a + r * Math.cos(q), b + r * Math.sin(q)]); } return p; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let OX = 40, OY = 56, K = 1, EDGE = 7;
  let prims = [], solids = [], overs = [], after = null, curM = null, curT = null, curG = 0;
  function SX(x, y) { return OX + K * (x - y); }
  function SY(x, y, z) { return OY + K * ((x + y) * 0.5 - z); }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o, verts, c, r) { // 画面上の外接四角形を先に求めておく
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    if (verts) {
      for (const v of verts) {
        const w = world(v), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
        if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y;
      }
    } else {
      const w = world(c), x = SX(w[0], w[1]), y = SY(w[0], w[1], w[2]);
      a = x - K * r * 1.415; d = x + K * r * 1.415; b = y - K * r * 1.23; e = y + K * r * 1.23;
    }
    o.xa = Math.max(2, Math.floor(a)); o.xb = Math.min(size - 3, Math.ceil(d));
    o.ya = Math.max(2, Math.floor(b)); o.yb = Math.min(size - 3, Math.ceil(e));
    o.M = curM; o.t = curT; o.id = curG || prims.length + 1;
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 伸ばす軸(0=x,1=y,2=z)。ptsは残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0]; n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(n[0], n[1], n[2], n[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; verts.push(w); }
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[ax] = 1; lo[ax] = -1;
    add({ k: 0, pl: pl.concat(hi, lo), mat, pat }, verts);
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    group(g) { curG = g || 0; },
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const verts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) verts.push([x, y, z]);
      add({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat }, verts);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(pl, r, mat, pat) { add({ k: 0, pl, mat, pat }, null, [0, 0, 0], r); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, [cx, cy, (z0 + z1) / 2], Math.hypot(rm, (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, null, [cx, cy, cz], Math.max(rx, ry, rz)); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（腕・ひも・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7)))), old = curG;
      curG = old || prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
      }
      curG = old;
    },
    pt(x, y, z, c, id) { const w = world([x, y, z]); solids.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), w[0] + w[1] + w[2], c, id || 999]); },
    line(a, b, c, bias, id) { // 立体の線（輪郭あり・前後判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        solids.push([SX(x, y), SY(x, y, z), x + y + z + (bias === undefined ? 1.5 : bias), c, id || 998]);
      }
    },
    glow(x, y, z, c, test) { const w = world([x, y, z]); overs.push([SX(w[0], w[1]), SY(w[0], w[1], w[2]), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]); },
    gline(a, b, c, test) {
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, z = p[2] + (q[2] - p[2]) * i / n;
        overs.push([SX(x, y), SY(x, y, z), c, test ? x + y + z + 1.5 : 1e9]);
      }
    },
    dot2(x, y, c, behind) { overs.push([x, y, c, behind ? -1e8 : 1e9]); }, // 画面座標の点（behindは空白のみ）
    spark2(x, y, r, c, core, behind) {
      x = Math.floor(x); y = Math.floor(y);
      S.dot2(x, y, core || WHITE, behind);
      for (let k = 1; k <= r; k++) { S.dot2(x - k, y, c, behind); S.dot2(x + k, y, c, behind); S.dot2(x, y - k, c, behind); S.dot2(x, y + k, c, behind); }
    },
    spark(x, y, z, r, c, core) { const w = world([x, y, z]); S.spark2(SX(w[0], w[1]), SY(w[0], w[1], w[2]), r, c, core); },
    after(fn) { after = fn; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cq;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let side; // A<0（広がりの急な円すい）では「内側」が二つの根の外側になる
      if (A > 0) {
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; side = null; }
        else { if (sb < lo) return false; side = sb; }
      } else {
        if (zb >= sb) side = null;
        else if (za <= sa) side = zb <= sa ? null : sa;
        else return false;
      }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; solids = []; overs = []; after = null; curM = null; curT = null; curG = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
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
    for (const q of solids) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = q[4];
    }
    // 部品の境目（手前の縁）に濃い線を入れ、外周には輪郭を付ける
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    if (after) after();
    for (const q of overs) {
      const x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] === -1e8 ? px[i] : q[3] < dep[i]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const N = 48;
OX = 42; OY = 55; K = 0.82; EDGE = 3;
const wood = R("#8a4526", 0.55), woodTop = R("#a85a30", 0.5), frame = R("#5a2a1c", 0.55), inside = F("#2a1218"), gold = R("#ffc028"),
  red = R("#d02432"), blue = R("#3b7fd8"), cloth = R("#fff0de"), green = R("#35a253");
const Y0 = -9, Y1 = 9;

function build(f, S) {
  const cols = [[-26, -13, 40], [-13, 0, 31], [0, 13, 22], [13, 26, 13]];
  const cells = [[0, 2, 14], [0, 14, 26], [1, 2, 16], [0, 26, 38], [1, 16, 29], [3, 2, 11], [2, 11, 20], [2, 2, 11]];
  const order = [0, 2, 1, 4, 3, 7, 6, 5];
  const open = cells.map((c, k) => {
    const t = (f - order.indexOf(k) * 6 + N) % N;
    return t < 4 ? t : t < 8 ? 4 : t < 12 ? 11 - t : 0;
  });
  S.bx(-27, 27, Y0 - 1, Y1 + 1, -3, 0, frame);
  cols.forEach((q, i) => {
    const [x0, x1, h] = q;
    S.bx(x0, x1, Y0, Y1, 0, h, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return x < x0 + 1.4 || x > x1 - 1.4 || y > Y1 - 1.6 || y < Y0 + 1.6 ? woodTop : (Math.floor(y / 3 + Math.sin(x * 0.4)) % 3 === 0 ? wood : woodTop);
      if (ny > 0.5) {
        for (let k = 0; k < cells.length; k++) {
          const c = cells[k];
          if (c[0] !== i || z < c[1] || z > c[2]) continue;
          if (x < x0 + 1.2 || x > x1 - 1.2 || z < c[1] + 1 || z > c[2] - 1) return frame;
          if (open[k] > 0) return inside;
          const mz = (c[1] + c[2]) / 2, mx = (x0 + x1) / 2;
          if (Math.abs(x - mx) < 2.6 && Math.abs(z - mz) < 1.5) return Math.abs(x - mx) < 0.7 && Math.abs(z - mz) < 0.8 ? inside : gold;
          if ((x < x0 + 2.8 || x > x1 - 2.8) && (z < c[1] + 2.6 || z > c[2] - 2.6)) return gold;
          return wood;
        }
        return frame;
      }
      return (Math.floor(z / 4 + Math.sin(y * 0.3)) % 4 === 0) ? frame : wood;
    });
    S.bx(x0 - 0.6, x1 + 0.6, Y0 - 0.6, Y1 + 0.6, h, h + 2, woodTop);
  });
  // 引き出し
  cells.forEach((c, k) => {
    if (!open[k]) return;
    const q = cols[c[0]], x0 = q[0] + 1.4, x1 = q[1] - 1.4, z0 = c[1] + 1, z1 = c[2] - 1, out = open[k] * 2.4, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    S.bx(x0, x1, Y1, Y1 + out, z0, z0 + 2, frame);
    S.bx(x0, x0 + 1.4, Y1, Y1 + out, z0, z1 - 3, woodTop);
    S.bx(x1 - 1.4, x1, Y1, Y1 + out, z0, z1 - 3, woodTop);
    if (out > 4) {
      const m = [cloth, red, blue, green][k % 4];
      S.ell(mx - 2, Y1 + out * 0.5, z0 + 3.5, 2.8, 2.6, 2.4, m);
      S.ell(mx + 2.4, Y1 + out * 0.5, z0 + 3, 2.4, 2.4, 2, cloth);
    }
    S.bx(x0 - 0.6, x1 + 0.6, Y1 + out, Y1 + out + 1.8, z0 - 0.4, z1, wood, (x, y, z, nx, ny) => {
      if (ny > 0.5 && Math.abs(x - mx) < 2.6 && Math.abs(z - mz) < 1.5) return gold;
      return ny > 0.5 && (x < x0 + 1 || x > x1 - 1) && (z < z0 + 1.6 || z > z1 - 1.6) ? gold : wood;
    });
  });
  const t = f % 24;
  if (t < 10) S.spark(16, 0, 34, t < 3 || t > 6 ? 1 : 2, C("#fff09a"), WHITE);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return box_stairs_iso;
}
]);
