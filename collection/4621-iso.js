window.pixelBatch("4621-iso",[
function(){
const tamahagane_iso = (() => {
  // 玉鋼　12fps・48コマ（アイソメトリック立体）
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
OX = 39; OY = 51; K = 0.817; EDGE = 4;
const steels = [R("#8f9ab8", 0.6), R("#6c7494", 0.6), R("#aab3c8", 0.55), R("#7c86a8", 0.6)];
const tints = [R("#8050b0"), R("#3b7fd8"), R("#c8823f"), R("#3fc2b4"), R("#d060a0"), R("#cf9a30")];
const grain = R("#c3cbdc", 0.4), glows = ["#6e0f1e", "#a3162a", "#d02432", "#ff6a28", "#ff9a2e", "#ffcb3d", "#fff09a"].map(F);

// ごつごつした塊は、ばらばらの向きの平面で切り出した多面体
function lump(cx, cy, cz, r, n, seed) {
  const pl = [];
  for (let i = 0; i < n; i++) {
    const z = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + seed, q = Math.sqrt(1 - z * z);
    const nx = q * Math.cos(a), ny = q * Math.sin(a), d = r * (0.72 + 0.4 * Math.abs(Math.sin(i * 7.3 + seed * 3)));
    pl.push(nx, ny, z, nx * cx + ny * cy + z * cz + d);
  }
  pl.push(0, 0, -1, 0);
  return pl;
}
const bodies = [[0, 0, 14, 20, 26, 1], [13, -10, 9, 12, 16, 4], [-13, 8, 8, 11, 16, 7]].map(q => ({ pl: lump(q[0], q[1], q[2], q[3], q[4], q[5]), r: q[3] * 1.5, c: q }));
const vein = [];
{
  const paths = [[[-16, 6, 27], [-6, 6, 18], [-2, 14, 14], [6, 16, 6], [8, 20, 1]], [[-2, 14, 14], [-12, 16, 9], [-19, 16, 7]], [[-6, 6, 18], [4, 2, 27], [12, -2, 26]], [[6, 16, 6], [16, 8, 13], [20, 1, 12], [23, -5, 5]]];
  for (const p of paths) for (let i = 0; i < p.length - 1; i++) vein.push([p[i], p[i + 1], vein.length]);
}

function build(f, S) {
  const ph = f * TAU / N;
  const heat = 0.5 + 0.5 * Math.sin(ph * 2);
  bodies.forEach((b, bi) => {
    const P = b.pl;
    S.hull(P, b.r + 14, steels[bi], (x, y, z, nx, ny, nz) => {
      // 割れ目の赤熱（視線方向に投影して描く）
      const sx = x - y, sy = (x + y) * 0.5 - z;
      for (const v of vein) {
        const a = v[0], c = v[1];
        const ax = a[0] - a[1], ay = (a[0] + a[1]) * 0.5 - a[2], bx = c[0] - c[1] - ax, by = (c[0] + c[1]) * 0.5 - c[2] - ay;
        let t = ((sx - ax) * bx + (sy - ay) * by) / (bx * bx + by * by || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const d = Math.hypot(sx - ax - bx * t, sy - ay - by * t);
        if (d < 1.9) {
          const hot = heat + 0.25 * Math.sin(ph * 4 + v[2]);
          return glows[Math.max(0, Math.min(6, Math.floor(hot * 4) + (d < 0.8 ? 3 : 0)))];
        }
      }
      // 折れた断面
      if (bi === 0 && nx > 0.55 && nz > -0.2) { const h = Math.abs(Math.sin(Math.floor(y / 1.6) * 12.9 + Math.floor(z / 1.6) * 78.2) * 437.5) % 1; return h < 0.18 ? steels[1] : h > 0.9 ? tints[2] : grain; }
      // 焼け色の帯
      const w = Math.sin(x * 0.19 + z * 0.23) + Math.sin(y * 0.24 - z * 0.13 + 2);
      if (w > 0.95) return tints[((Math.floor((x + y * 0.6 + z * 1.4) / 4.5) % 6) + 6) % 6];
      return ((Math.round(x) * 7 + Math.round(y) * 13 + Math.round(z) * 5) % 37 + 37) % 37 === 0 ? grain : steels[(bi + (nx > 0.3 ? 1 : ny > 0.3 ? 2 : 0)) % 4];
    });
  });
  [[-10, 2, 36, 0], [10, 10, 24, 16], [20, -14, 24, 32]].forEach(q => {
    const t = (f + q[3]) % 48;
    if (t < 12) S.spark(q[0], q[1], q[2], t < 3 || t > 8 ? 1 : 3, C("#bfe8ff"), WHITE);
  });
  if (heat > 0.5) for (let k = 0; k < 6; k++) {
    const t = (f + k * 9) % 24, x = 19 + k * 8 + Math.round(Math.sin(t * 0.5));
    S.dot2(x, 17 - t * 0.5 + (k % 2) * 3, C(t < 12 ? "#ff9a2e" : "#e06a1c"));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tamahagane_iso;
},
function(){
const glass_shatter_iso = (() => {
  // ガラス割れの衝撃　12fps・48コマ（アイソメトリック立体）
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
OX = 43; OY = 62; K = 0.86; EDGE = 3;
const glassA = [R("#bfe8ff", 0.34), R("#a8d8f8", 0.36), R("#d8f0ff", 0.3)], edge = R("#64b5f0", 0.4), shine = F("#ffffff"), mid = F("#e8f8ff"),
  stand = R("#646a84");
const ANG = [0, 0.55, 1.35, 1.95, 2.7, 3.45, 4.0, 4.85, 5.45, TAU];
const RAD = [30, 27, 31, 26, 30, 28, 31, 27, 29, 30];

function build(f, S) {
  const t = f / N;
  let d = 0;
  if (t > 0.1 && t <= 0.5) d = 1 - Math.pow(1 - (t - 0.1) / 0.4, 3);
  else if (t > 0.5 && t <= 0.65) d = 1;
  else if (t > 0.65 && t < 0.95) d = (1 + Math.cos((t - 0.65) / 0.3 * Math.PI)) / 2;
  const cz = 33;
  const P = (k, r) => [Math.cos(ANG[k]) * r, cz + Math.sin(ANG[k]) * r];
  for (let k = 0; k < 9; k++) {
    const m = (ANG[k] + ANG[k + 1]) / 2, m0 = 12 + (k * 5) % 6, m1 = 12 + ((k + 1) % 9 * 5) % 6;
    const pieces = [
      [[[0, cz], P(k, m0), P(k + 1, m1)], m0 * 0.6, 1],
      [[P(k, m0), P(k, RAD[k]), [Math.cos(m) * (RAD[k] + 1.5), cz + Math.sin(m) * (RAD[k] + 1.5)], P(k + 1, RAD[(k + 1) % 9]), P(k + 1, m1)], 21, -1]
    ];
    pieces.forEach((q, j) => {
      const gx = Math.cos(m) * q[1], gz = cz + Math.sin(m) * q[1];
      const shrink = 1 - d * (j ? 0.3 : 0.18);
      const pts = q[0].map(p => [gx + (p[0] - gx) * shrink, gz + (p[1] - gz) * shrink]);
      const dist = d * (j ? 3 + (k % 3) : 5 + (k % 2) * 3);
      const out = d * (j ? 2 + (k * 7) % 11 : 8 + (k * 5) % 10);
      const spin = d * q[2] * (0.45 + (k % 3) * 0.3);
      // 手前へ飛び出しながら回転する
      S.xf(mul2(Ry(spin), Rz(spin * 0.7 * (k % 2 ? 1 : -1))), [gx, 0, gz], [Math.cos(m) * dist, out, Math.sin(m) * dist]);
      const ramp = glassA[(k + j) % 3];
      const glint = (k + j + Math.floor(f / 3)) % 4 === 0;
      S.ypr(-1.6, 1.6, pts, ramp, (x, y, z, nx, ny) => {
        if (ny < 0.5) return edge;
        const u = (x - gx) + (z - gz);
        if (glint && Math.abs(u) < 1.2) return shine;
        if (Math.abs(u - 5) < 0.7) return mid;
        return ramp;
      });
      S.xf();
    });
  }
  // 放射状のひび
  if (d < 0.5) for (let k = 0; k < 9; k++) {
    const r = RAD[k] * (1 - d * 1.2), a = P(k, r * 0.55), b = P(k, r);
    const x = a[0] + Math.sin(ANG[k]) * 2, z = a[1] - Math.cos(ANG[k]) * 2;
    S.gline([0, 2 + d * 14, cz], [x, 2 + d * 8, z], WHITE);
    S.gline([x, 2 + d * 8, z], [b[0], 2, b[1]], WHITE);
  }
  S.ball(0, 2 + d * 14, cz, 3, F("#ffffff"));
  S.spark(0, 6 + d * 14, cz, d < 0.3 ? 7 : f % 24 < 12 ? 4 : 3, C("#e8f8ff"), WHITE);
  if (d > 0.3) for (let k = 0; k < 12; k++) {
    const a = k * TAU / 12 + 0.3, r = 6 + d * (8 + (k * 7) % 19);
    const x = Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if ((k + f) % 5 === 0) S.spark(x, 10, z, 1, C("#64b5f0"), WHITE);
    else S.glow(x, 10, z, C("#3b7fd8"));
  }
}
function mul2(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return glass_shatter_iso;
},
function(){
const vintage_classic_car_iso = (() => {
  // 丸目のクラシックカー　12fps・48コマ（アイソメトリック立体）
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
OX = 42; OY = 48; K = 0.83; EDGE = 3;
const green = R("#1f7a4c", 0.55), greenD = R("#155a3a", 0.55), tan = R("#c8823f"), tanD = R("#8a5230"), chrome = R("#c3cbdc"),
  black = R("#3b3f55", 0.55), tire = R("#2e2839", 0.5), gold = R("#ffc028"), lampW = R("#fff09a", 0.3), seat = R("#9a3a2a"),
  smoke = R("#d8deea", 0.3), glassR = R("#8ccff5", 0.4);

function build(f, S) {
  const j = f % 4 < 2 ? 0 : 0.8;
  const spin = -f * TAU / N * 4;
  // 排気
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 8) % 24;
    const x = -27 - t * 0.35, z = 6 + t * 0.6, r = 1.6 + t / 9;
    if (t < 20) { S.group(800 + k); S.ball(x, 4, z, r, smoke); S.group(); }
    else S.glow(x, 4, z, C("#c3cbdc"));
  }
  // 車輪（右奥と手前）
  for (const y of [-11, 11]) for (const x of [-15, 15]) {
    S.ypr(y - 2.6, y + 2.6, circ(x, 7.5, 7.5, 18), tire, (px, py, pz, nx, ny) => {
      if (ny < 0.5) return tire;
      const d = Math.hypot(px - x, pz - 7.5);
      if (d > 5) return tire;
      if (d < 1.6) return gold;
      return d > 4 || Math.cos((Math.atan2(pz - 7.5, px - x) + spin) * 6) > 0.6 ? chrome : black;
    });
  }
  // シャーシと踏み板
  S.bx(-21, 21, -8, 8, 6 + j, 10 + j, black);
  S.bx(-7, 7, 8, 13.5, 5 + j, 7 + j, black, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.floor(x / 2) % 2 ? tire : black);
  // 後部の胴
  S.bx(-22, 6, -9, 9, 9 + j, 17 + j, green, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return x > -16 && x < 4 && Math.abs(y) < 7 ? tanD : green;
    if (z > 15.4 + j && z < 16.6 + j) return gold;
    if (ny > 0.5 && (Math.abs(x + 7) < 0.5 || Math.abs(x - 3) < 0.5) && z < 15 + j) return greenD;
    if (ny > 0.5 && Math.abs(x + 1) < 1.4 && Math.abs(z - 14 - j) < 0.7) return chrome;
    return green;
  });
  // ボンネット
  S.xpr(6, 20, [[-7, 9 + j], [7, 9 + j], [7, 15 + j], [4, 19 + j], [-4, 19 + j], [-7, 15 + j]], green, (x, y, z, nx, ny, nz) => {
    if (Math.abs(y) < 0.7 && nz > 0.5) return chrome;
    return ny > 0.5 && x > 9 && x < 17 && z > 11 + j && z < 14.5 + j && Math.floor(x) % 2 === 0 ? greenD : green;
  });
  // ラジエーター格子
  S.xpr(20, 23, [[-6, 8 + j], [6, 8 + j], [6, 17 + j], [3, 20 + j], [-3, 20 + j], [-6, 17 + j]], chrome, (x, y, z, nx) => nx > 0.5 && Math.abs(y) < 4.6 && z < 18 + j && Math.floor(y + 20) % 2 === 0 ? black : chrome);
  S.ball(21.5, 0, 21 + j, 1.4, gold);
  // 丸い前照灯
  for (const y of [-9, 9]) {
    S.chain([[19, y * 0.6, 13 + j], [21.5, y, 14 + j]], 1, 1, chrome);
    S.ball(22, y, 15.5 + j, 3.6, gold);
    S.ball(24, y + 0.6, 15.8 + j, 2.7, lampW);
    S.glow(26, y, 17 + j, WHITE);
    if (f % 24 < 12) for (const k of [5, 7]) S.glow(22 + k, y, 15.5 + j, C("#ffcb3d"));
  }
  // 曲線の泥除け
  for (const y of [-11.5, 11.5]) for (const x of [-15, 15]) {
    for (let i = 0; i < 9; i++) {
      const a = 0.05 + i * (Math.PI - 0.1) / 9, b = 0.05 + (i + 1) * (Math.PI - 0.1) / 9;
      const p = (q, r) => [x + Math.cos(q) * r, 7.5 + j + Math.sin(q) * r];
      S.group(810 + x + (y > 0 ? 1 : 0));
      S.ypr(y - 3, y + 3, [p(a, 8.4), p(b, 8.4), p(b, 10.6), p(a, 10.6)], greenD, (px, py, pz, nx, ny) => ny > 0.5 ? green : greenD);
      S.group();
    }
  }
  // 座席・風防・幌
  S.bx(-13, -8, -7, 7, 17 + j, 24 + j, seat);
  for (const y of [-8, 8]) S.bx(4, 5.6, y - 0.8, y + 0.8, 17 + j, 30 + j, gold);
  S.bx(4, 5.6, -8, 8, 29 + j, 30.6 + j, gold);
  S.gline([5.6, -5, 20 + j], [5.6, 1, 28 + j], C("#bfe8ff"), true);
  S.gline([5.6, -1, 20 + j], [5.6, 3, 25 + j], C("#8ccff5"), true);
  S.line([-20, 8.4, 17 + j], [-16, 8.4, 31 + j], C("#8a5230"), 1);
  S.line([-20, -8.4, 17 + j], [-16, -8.4, 31 + j], C("#8a5230"), 1);
  S.line([-4, 8.4, 17 + j], [-6, 8.4, 31 + j], C("#8a5230"), 1);
  S.xpr(-19, -3, [[-9.4, 30 + j], [9.4, 30 + j], [8, 33 + j], [4, 34.6 + j], [-4, 34.6 + j], [-8, 33 + j]], tan, (x) => ((x + 40) % 5.4) < 1 ? tanD : tan);
  S.ypr(-8.6, 8.6, [[-23, 20 + j], [-19, 19 + j], [-15, 31 + j], [-19, 33 + j]], tan, (x, y, z) => Math.floor(z / 3) % 2 ? tan : tanD);
  const t = f % 48;
  if (t < 9) S.spark(-14 + t * 3.6, 9, 16 + j, t < 3 || t > 5 ? 1 : 2, C("#bdea78"), WHITE);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return vintage_classic_car_iso;
},
function(){
const evolution_button_iso = (() => {
  // 進化の光ボタン　12fps・48コマ（アイソメトリック立体）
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
OX = 40; OY = 50; K = 0.82; EDGE = 3;
const names = ["#d02432", "#ff9a2e", "#ffcb3d", "#6cca55", "#3fc2b4", "#64b5f0", "#3b7fd8", "#8050b0", "#ee6fa0"];
const rain = names.map(h => R(h, 0.45)), gold = R("#ffc028"), dome = R("#55307f", 0.45), domeD = R("#3a2064", 0.45),
  base = R("#4a4e6a", 0.5), baseHi = R("#8b90a8"), swirl = [F("#bfe8ff"), F("#b484da"), F("#ee6fa0")], core = F("#ffd6e4"),
  lit = R("#fff09a", 0.3), dim = R("#ffcb3d", 0.4);

function build(f, S) {
  const ph = f * TAU / N;
  const pulse = Math.sin(ph * 4);
  const up = Math.max(0, pulse) * 1.6;
  // 台座
  S.cyl(0, 0, -6, 0, 28, 27, base, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.hypot(x, y) > 25 ? baseHi : base) : base);
  // 虹色の輪（回る）
  S.cyl(0, 0, 0, 6, 24, 23, rain[0], (x, y) => rain[((Math.floor((Math.atan2(y, x) / TAU + 1 - f / N * 2) * 9) % 9) + 9) % 9]);
  S.cyl(0, 0, 6, 8 + up, 19.5, 19, gold);
  // 紋を刻んだボタン面
  const top = 11 + up;
  S.cyl(0, 0, 8 + up, top, 17, 16.4, dome, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return domeD;
    const r = Math.hypot(x, y), a = Math.atan2(y, x);
    if (pulse > 0 && r < 3 + pulse * 3) return r < 2 + pulse ? F("#ffffff") : core;
    if (r > 15) return rain[8];
    const s = ((a + ph * 2 - r * 0.32) / (TAU / 3) % 1 + 1) % 1;
    if (r > 3 && s < 0.2) return swirl[r > 11 ? 2 : r > 7 ? 1 : 0];
    return dome;
  });
  // 上向き三重矢印（ボタンから浮かぶ）
  const lift = f % 12;
  [0, 1, 2].forEach(k => {
    const z = top + 7 + k * 10 + (lift < 6 ? lift * 0.5 : (12 - lift) * 0.5);
    const w = 11.5 - k * 1.5;
    const m = Math.floor(f / 4) % 3 === k ? lit : dim;
    // 画面に対して左右へ開く山形（厚みを持たせて斜めに置く）
    S.xf(Rz(-Math.PI / 4));
    S.group(900 + k);
    for (const s of [-1, 1]) S.ypr(-1, 1, [[0, z + 5], [s * w, z - 2], [s * w, z + 2], [0, z + 9]], m);
    S.group();
    S.xf();
  });
  // 弾ける光
  for (let k = 0; k < 8; k++) {
    const t = ((f + k * 5) % 16) / 16;
    const a = k * TAU / 8 + 0.4, q = 26 + t * 7;
    const x = Math.cos(a) * q, y = Math.sin(a) * q;
    S.spark(x, y, 4 + t * 10, t < 0.5 ? 2 : 0, C(names[k]), WHITE);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return evolution_button_iso;
},
function(){
const white_mausoleum_iso = (() => {
  // 白亜のドーム霊廟　12fps・48コマ（アイソメトリック立体）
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
OX = 40; OY = 46; K = 0.75; EDGE = 3;
const marble = R("#e4e8f4", 0.42), marbleD = R("#c3cbdc", 0.45), dark = F("#3b3f55"), inner = F("#1c2a66"), gold = R("#ffc028"),
  grass = R("#4cb04a"), water = R("#3b7fd8", 0.4), stone = R("#c3cbdc", 0.4);
let waterMark = 0;

function arch(u, z, cu, z0, w, h) {
  const du = Math.abs(u - cu), top = z0 + h;
  if (du > w || z < z0 || z > top) return 0;
  const lim = top - (du * du) / w * 0.8;
  if (z > lim) return 0;
  return du > w - 1 || z > lim - 1.1 ? 1 : 2;
}

function build(f, S) {
  const ph = f * TAU / N;
  // 庭と水路
  S.bx(-22, 25, -22, 25, -5, 0, grass, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return z < -1.6 ? marbleD : marble;
    const canal = (y > 13.5 && y < 21.5 && x < 21.5 && x > -20) || (x > 13.5 && x < 21.5 && y > -20 && y < 21.5);
    if (canal) return water;
    const rim = (y > 12 && y < 23 && x < 23 && x > -21.5) || (x > 12 && x < 23 && y > -21.5 && y < 23);
    return rim ? marble : ((Math.round(x) * 5 + Math.round(y) * 11) % 17 + 17) % 17 === 0 ? R("#2f8a42") : grass;
  });
  // 基壇
  S.bx(-19, 10, -19, 10, 0, 5, marble, (x, y, z, nx, ny, nz) => nz < 0.5 && z > 1.2 && z < 3.4 && Math.floor((ny > 0.5 ? x : y) + 40) % 5 < 2 ? marbleD : marble);
  // 本堂とアーチ
  S.bx(-14, 5, -14, 5, 5, 21, marble, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return marble;
    if (z > 19.6) return gold;
    const u = ny > 0.5 ? x : y;
    let q = arch(u, z, -4.5, 5, 4.6, 13);
    if (q) return q === 1 ? marbleD : z < 11 && Math.abs(u + 4.5) < 1.4 ? gold : inner;
    for (const cu of [-11.3, 2.3]) for (const z0 of [6, 13]) {
      q = arch(u, z, cu, z0, 1.9, 5.6);
      if (q) return q === 1 ? marbleD : inner;
    }
    return marble;
  });
  // 四隅の小丸屋根
  for (const q of [[-11.5, -11.5], [2.5, -11.5], [-11.5, 2.5], [2.5, 2.5]]) {
    S.cyl(q[0], q[1], 21, 24.5, 2.4, 2.4, marbleD, (x, y, z) => Math.floor(Math.atan2(y - q[1], x - q[0]) * 2.6) % 2 ? dark : marble);
    S.ell(q[0], q[1], 25, 3.4, 3.4, 3, marble);
    S.cyl(q[0], q[1], 27.5, 30, 0.7, 0.4, gold);
  }
  // 玉ねぎ形の大丸屋根
  S.cyl(-4.5, -4.5, 21, 26, 7.4, 7.4, marble, (x, y, z) => z > 24.8 ? gold : marble);
  S.group(950);
  S.cyl(-4.5, -4.5, 26, 29, 7.4, 9.4, marble);
  S.ell(-4.5, -4.5, 31, 10, 10, 7.6, marble);
  S.cyl(-4.5, -4.5, 36, 42, 6, 0.6, marble);
  S.group();
  S.cyl(-4.5, -4.5, 41.5, 46, 0.8, 0.8, gold);
  S.ball(-4.5, -4.5, 44, 1.6, gold);
  // 四本の細い塔
  for (const q of [[-18, -18], [9, -18], [-18, 9], [9, 9]]) {
    const h = q[0] > 0 && q[1] > 0 ? 17 : 29;
    S.cyl(q[0], q[1], 5, h, 1.6, 1.2, marble);
    for (const z of [h - 17, h - 8]) if (z > 6) S.cyl(q[0], q[1], z, z + 1.6, 2.3, 2.3, marbleD);
    S.cyl(q[0], q[1], h, h + 1.4, 2.5, 2.5, marbleD);
    S.ell(q[0], q[1], h + 3, 2.2, 2.2, 2.4, marble);
    S.cyl(q[0], q[1], h + 5, h + 7.5, 0.6, 0.6, gold);
  }
  // 水面に揺れる映り込み：建物の輪郭を下へ折り返す
  const wc = new Set(water.slice());
  S.after(() => {
    const src = px.slice();
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!wc.has(src[i])) continue;
        let e = y;
        while (e > 1 && wc.has(src[e * size + x])) e--;
        const off = Math.round(Math.sin(y * 0.9 + ph * 3) * 1.2);
        const sy = e - (y - e) * 3;
        const c = sy > 1 ? src[sy * size + x + off] : 0;
        if ((y + Math.floor(f / 4)) % 5 === 0) px[i] = C("#64b5f0");
        else if (c && !wc.has(c) && c !== OUT) {
          const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
          px[i] = pack([r * 0.45 + 20, g * 0.5 + 55, b * 0.45 + 120]);
        }
        if ((x * 3 + y * 7 + f) % 48 === 0) px[i] = C("#dff2ff");
      }
    }
  });
  [[20, 11, 0], [62, 9, 24]].forEach(q => {
    const t = (f + q[2]) % 48;
    if (t < 12) S.spark2(q[0], q[1], t < 3 || t > 8 ? 1 : 2, C("#fff09a"), WHITE);
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return white_mausoleum_iso;
},
function(){
const peony_botan_iso = (() => {
  // 牡丹の大輪　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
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
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 39, OY = 50, EDGE = 1.6;
  const P1 = ramp("#e8558c"), P2 = ramp("#ff86ad"), P3 = ramp("#d6346f"), tip = ramp("#ffc4d6"), deep = ramp("#8c1c52");
  const leaf = ramp("#2f9448"), leaf2 = ramp("#5cbc55"), gold = ramp("#ffd23c"), purple = ramp("#6a4aa8"), ink = hex("#2a1c4e"), vein = hex("#b6e878");
  function petals(n, off, dist, len2, wid, tilt, z, mat) {
    for (let i = 0; i < n; i++) {
      const a = off + i * TAU / n;
      S.xf(mul(Rz(a), Ry(-tilt)), null, [0, 0, z]);
      S.ell(dist, 0, 0, len2, wid, 2.2, mat, (x, y) => x > dist + len2 * 0.52 + Math.abs(Math.sin(y * 1.3)) * 1.6 ? tip : x < dist - len2 * 0.45 ? deep : null || mat);
    }
    S.xf(null);
  }
  function leafAt(a, r) {
    S.xf(mul(Rz(a), Ry(0.12)), null, [0, 0, 5]);
    const pat = (x, y) => Math.abs(y) < 0.8 || Math.abs(((x - Math.abs(y) * 1.1) % 6 + 6) % 6) < 0.9 ? leaf2 : null || leaf;
    S.vpr(-1, 1, [[8, -4], [r - 11, -8], [r, 0], [r - 11, 8], [8, 4]], leaf, pat);
    S.vpr(-1, 1, [[r - 16, 4], [r - 9, 6], [r - 7, 13]], leaf, pat);
    S.vpr(-1, 1, [[r - 16, -4], [r - 7, -13], [r - 9, -6]], leaf, pat);
    S.xf(null);
  }
  function build(t, ph) {
    const open = 0.5 - 0.5 * Math.cos(ph);
    leafAt(0.15, 28); leafAt(1.75, 28); leafAt(3.55, 25);
    S.cyl(0, 0, 0, 10, 4, 7, leaf);
    petals(8, 0.2, 13 + open * 1.5, 8.5, 7.4, 0.14 + (1 - open) * 0.22, 11, P1);
    petals(7, 0.62, 9.5 + open, 7.2, 6.2, 0.52 + (1 - open) * 0.25, 13, P2);
    petals(6, 0.1, 6.4 + open, 5.6, 4.8, 0.92 + (1 - open) * 0.2, 15, P3);
    petals(5, 0.7, 3.4 + open, 4.2, 3.4, 1.15 + (1 - open) * 0.15, 17, P2);
    S.ell(0, 0, 18, 4.6, 4.6, 3, gold);
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7 + 0.3, r = 3 + open * 1.8;
      const p = [r * Math.cos(a), r * Math.sin(a), 23 + open * 2 + (i % 2)];
      S.line([0, 0, 19], p, gold[1], 1, 8);
      S.dot(p, gold[4], 2, 2, 10);
    }
    // 蝶が近づいては離れる
    const near = 0.5 - 0.5 * Math.cos(ph), bx = -1 + near * 4, by = -21 + near * 5, bz = 27 - near * 3 + Math.sin(ph * 4);
    const flap = 0.25 + 0.75 * Math.abs(Math.sin(ph * 6));
    for (const s of [-1, 1]) {
      S.xf(Rx(s * flap), null, [bx, by, bz]);
      S.ell(1, s * 4.4, 0, 3.8, 4.4, 0.9, purple);
      S.ell(-2.6, s * 3, 0, 2.6, 3, 0.9, purple);
      S.dot([1.5, s * 5, 1], hex("#d8c4ff"), 2, 1, 4);
      S.xf(null);
    }
    S.line([bx - 3, by, bz], [bx + 4, by, bz], ink, 2, 4);
    if (t % 16 < 6) S.spark([14, -4, 27], t % 16 < 3 ? 2 : 1, hex("#fff29a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return peony_botan_iso;
},
function(){
const katar_dagger_iso = (() => {
  // 握り刃ジャマダハル　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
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
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 35, OY = 47, EDGE = 1.5;
  const steel = ramp("#b9c6e0"), steel2 = ramp("#e4edff"), steelD = ramp("#8592b4"), gold = ramp("#f2ae2c"), red = ramp("#c8202e"), dk = ramp("#5c6484");
  const inlay = hex("#ffd548"), inlayD = hex("#c07e1c");
  function build(t, ph) {
    const u = t % 24;
    const thrust = u < 4 ? u : u < 12 ? 4 : u < 20 ? 4 * (1 - (u - 12) / 8) : 0;
    const M = Rx(-0.2), T = [0, -thrust, 10 + thrust * 0.2];
    S.xf(M, null, T);
    // 左右の支え棒と握り
    for (const s of [-1, 1]) {
      S.box(s * 8.5, 7, 0, 2.2, 10.5, 2.2, steel);
      S.box(s * 8.5, 17.5, 0, 3.2, 2.4, 3.2, gold);
      S.box(s * 8.5, 8, 2.6, 1, 8, 0.6, gold);
    }
    for (const gy of [6, 13]) {
      S.box(0, gy, 0, 7, 2.3, 2.3, red, (x, y) => (Math.floor(x + 20) % 4 === 0 ? gold : null || red));
    }
    // 根元の金板
    S.box(0, -3, 0, 12.5, 3.4, 3.4, gold, (x, y, z) => (Math.floor(x + 30) % 5 === 0 && z > 3.2 ? ramp("#fff29a") : null || gold));
    S.ell(0, -3, 3.5, 2.6, 2.6, 1.8, red);
    // 幅広の三角刃（中央の稜で左右の明るさを変える）
    S.vpr(-1.6, 1.6, [[-10.5, -6], [0, -29], [0, -6]], steel2);
    S.vpr(-1.6, 1.6, [[0, -6], [0, -29], [10.5, -6]], steelD);
    S.line([0, -9, 2.2], [0, -26, 2.2], steel[4], 1, 3);
    // 金象嵌
    S.line([-6, -9, 2], [-1.6, -18, 2], inlay, 2, 3);
    S.line([-1.6, -18, 2], [3.6, -12, 2], inlayD, 2, 3);
    S.dot([0, -13, 2], inlay, 3, 2, 5);
    if (u >= 3 && u < 13) {
      S.spark([0, -30, 1], u < 5 ? 3 : u < 8 ? 5 : u < 11 ? 4 : 2, hex("#fff29a"));
      if (u < 10) { const q = S.proj(0, -30, 1); for (const [a, b] of [[-4, -4], [4, 4], [-4, 4]]) S.px(q[0] + a, q[1] + b, hex("#b4ecff"), 1, 1); }
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return katar_dagger_iso;
},
function(){
const tomi_winnower_iso = (() => {
  // 唐箕　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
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
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 37, OY = 54, EDGE = 3;
  const wood = ramp("#a8662e"), woodL = ramp("#d09550"), woodD = ramp("#6b3a20"), red = ramp("#d8302e"), rice = ramp("#ffe08a"), white = ramp("#fff6dc"), hole = flat("#2e1418");
  function frustum(cx, cy, z0, z1, a0, a1, mat, pat) { // 上に開く四角すい台
    const h = z1 - z0, k = (a1 - a0) / h, l = Math.hypot(1, k);
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pl.push(nx / l, ny / l, -k / l, (nx * cx + ny * cy + a0 - k * z0) / l);
    S.poly(pl, [cx, cy, (z0 + z1) / 2], Math.hypot(a1 * 1.415, h / 2), mat, pat);
  }
  function build(t, ph) {
    // 脚
    for (const x of [-12, 13]) for (const y of [-7, 7]) S.box(x, y, 7, 2.2, 2.2, 7, woodD);
    S.box(0, 7, 6, 13, 1.2, 1.6, woodD);
    // 胴の箱（右）と丸い風胴（左）
    S.box(7, 0, 22, 10, 9, 10, wood, (x, y, z) => (z > 30 || z < 14 || x > 15.5 ? woodL : Math.floor(x) % 5 === 0 ? woodD : null || wood));
    S.box(17.2, 0, 22, 0.6, 6, 6.5, hole);
    S.xf(Rx(-Math.PI / 2), null, [-7, 0, 26]);
    S.cyl(0, 0, -11, 11, 14, 14, wood, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z > 10.5) return r > 11 ? ramp("#f0bc70") : r < 3.5 ? woodD : (Math.floor((Math.atan2(y, x) + 3.2) * 2.55) % 2 ? wood : woodD);
      return Math.abs(z) < 1.5 || Math.abs(z) > 7 ? woodL : wood;
    });
    S.xf(null);
    // 回る取っ手
    const a = ph * 2, hx = -7 + 8 * Math.cos(a), hz = 26 + 8 * Math.sin(a);
    S.line([-7, 13, 26], [hx, 13, hz], hex("#bcc8e4"), 2, 3);
    S.ell(-7, 13, 26, 2.4, 2, 2.4, ramp("#bcc8e4"));
    S.ell(hx, 15, hz, 2.8, 4, 2.8, red);
    // 漏斗
    frustum(7, 0, 32, 43, 5, 10, woodL, (x, y, z) => (z > 40.5 ? woodD : Math.floor(x + y + 40) % 6 === 0 ? wood : null || woodL));
    S.box(7, 0, 43.2, 8, 8, 0.6, hole, (x, y) => (Math.abs(x - 7) < 6.5 && Math.abs(y) < 6.5 ? rice : null || woodD));
    S.ell(7, 0, 43.5, 5, 5, 2.4, rice);
    // 落ち口と米の山
    S.vpr(11, 14, [[3, 8], [11, 8], [11, 14], [3, 14]], woodD);
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 3) % 12) / 12;
      S.dot([7 + (i % 2), 15 + u * 2, 12 - u * 9], rice[3], 2, 2, 6);
    }
    S.cyl(8, 17, 0, 6, 8, 1, rice);
    // 横へ吹き飛ぶ籾殻
    for (let i = 0; i < 9; i++) {
      const u = ((t * 2 + i * 16 / 3) % 24) / 24;
      const d = u * 11, spread = (i % 3 - 1) * 3 * u;
      S.dot([18 + d * 0.65 + spread, -d * 0.65 + spread, 23 + (i * 5) % 7 + Math.sin(u * 3) * 5 - u * u * 12], i % 2 ? hex("#e8a01c") : hex("#f2c448"), 2, i % 3 ? 2 : 1, 30);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tomi_winnower_iso;
},
function(){
const seat_selection_map_iso = (() => {
  // 座席を選ぶ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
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
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 41, OY = 40, EDGE = 1.5;
  const frame = ramp("#8893b6"), panel = ramp("#e2ecfa"), seat = ramp("#55b4f0"), taken = ramp("#7a82a4"), green = ramp("#46c04a"), stage = ramp("#7250b4"), skin = ramp("#f6c09a"), cuff = ramp("#2447a0");
  function build(t, ph) {
    S.box(0, 0, 3, 17, 18, 3, frame);
    S.box(0, 0, 6.4, 15.4, 16.4, 0.6, panel);
    // 弓形の舞台線（奥側）
    for (let i = -6; i <= 6; i++) {
      const x = i * 2.1, y = -14.6 + (i * i) / 14;
      S.ell(x, y, 12, 1.8, 1.8, 2.6, stage);
      S.box(x, y, 8.5, 1.2, 1.2, 2, frame);
    }
    const u = t % 24;
    const picked = u >= 8;
    const hop = u >= 8 && u < 18 ? Math.sin((u - 8) / 10 * Math.PI) * 6 : 0;
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        const x = -11.2 + c * 7.4, y = -5.4 + r * 6.2;
        const sel = c === 2 && r === 2;
        const m = sel && picked ? green : (c * 3 + r * 5) % 7 === 0 ? taken : seat;
        const z = sel ? hop : 0;
        S.box(x, y + 0.6, 8.6 + z, 2.6, 2.1, 1.6, m);
        S.box(x, y - 1.6, 10.2 + z, 2.6, 0.9, 3.2, m);
        if (sel && picked) {
          const q = S.proj(x, y, 16 + z);
          S.px(q[0] - 4, q[1] - 5, hex("#2a1c4e"), 9, 7);
          S.px(q[0] - 3, q[1] - 4, green[2], 7, 5);
          for (const [a, b] of [[-2, -2], [-1, -1], [0, -2], [1, -3], [2, -4]]) S.px(q[0] + a, q[1] + b + 1, WHITE, 1, 1);
        }
      }
    }
    // 指先（右側から差し出す）
    const press = u < 8 ? Math.sin(u / 8 * Math.PI / 2) : u < 12 ? 1 : u < 20 ? 1 - (u - 12) / 8 : 0;
    const tx = 5.6 + (1 - press) * 5, ty = 7, tz = 13 + (1 - press) * 5;
    S.chain([[tx, ty, tz], [tx + 8, ty - 2, tz + 6]], 1.7, 2.1, skin, null, 0.8);
    S.ell(tx + 11, ty - 2.6, tz + 7, 4.4, 4.4, 3.6, skin);
    for (let i = 0; i < 2; i++) S.ell(tx + 9 + i * 2, ty + 0.6, tz + 4 + i * 1.2, 1.9, 1.9, 1.9, skin);
    S.chain([[tx + 8, ty - 5, tz + 5], [tx + 4.6, ty - 4.6, tz + 4]], 1.5, 1.4, skin, null, 0.8);
    S.chain([[tx + 14.5, ty - 3.6, tz + 9], [tx + 17, ty - 4.4, tz + 11]], 3.4, 3.6, cuff, null, 1);
    if (u >= 8 && u < 14) S.spark([-4, 0, 20], 3, hex("#fff29a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return seat_selection_map_iso;
},
function(){
const jijimi_iso = (() => {
  // 海鮮チヂミ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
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
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 40, OY = 52, EDGE = 2.5;
  const dough = ramp("#f2a92c"), crust = ramp("#c4601a"), green = ramp("#2f9448"), green2 = ramp("#72cc50"), red = ramp("#e0302e"), shrimp = ramp("#ff8a70"), shrimpL = ramp("#ffd0b8"), plate = ramp("#bcc8e4"), crisp = ramp("#ffd548");
  const chives = [[-13, -5, -3, -10], [2, -15, 8, -5], [-10, 8, -1, 3], [5, 4, 16, 1], [-3, 12, 6, 16], [-18, 3, -10, 0], [9, -12, 15, -8], [-6, -4, 3, -1], [8, 9, 14, 13]];
  const peppers = [[-5, -12], [12, -2], [-13, 2], [2, 9], [10, 13], [-2, -5]];
  const prawns = [[-9, -5], [8, -8], [-4, 9], [11, 5], [0, -2]];
  function segd(x, y, a) {
    const dx = a[2] - a[0], dy = a[3] - a[1];
    const k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(a[0] + k * dx - x, a[1] + k * dy - y);
  }
  function top(x, y, z) {
    if (z < 8.4) return z > 6 ? dough : crust;
    if (Math.hypot(x, y) > 17) return crust;
    for (const c of chives) if (segd(x, y, c) < 1.15) return c[0] % 2 ? green : green2;
    for (const p of peppers) if (Math.hypot(x - p[0], y - p[1]) < 1.7) return red;
    for (const p of prawns) {
      const d = Math.hypot(x - p[0], y - p[1]);
      if (d < 4 && !(d < 1.4 || (x - p[0] > 0.8 && y - p[1] > 0.8))) return Math.floor(d * 1.2 + x) % 3 === 0 ? shrimpL : shrimp;
    }
    return (Math.floor(x * 0.7) * 7 + Math.floor(y * 0.7) * 13 + 400) % 11 === 0 ? crust : (Math.floor(x / 3) + Math.floor(y / 3) * 3 + 90) % 5 === 0 ? crisp : dough;
  }
  function slice(i) {
    const a = i * TAU / 8 - 0.4, b = a + TAU / 8, m = (a + b) / 2, R = 19.5;
    S.vpr(4, 9, [[0, 0], [R * Math.cos(a), R * Math.sin(a)], [R * 1.02 * Math.cos(m), R * 1.02 * Math.sin(m)], [R * Math.cos(b), R * Math.sin(b)]], dough, top);
  }
  function build(t, ph) {
    const lift = (0.5 - 0.5 * Math.cos(ph + 2)) * 13;
    S.cyl(0, 0, 0, 3, 20, 23.5, plate);
    S.cyl(0, 0, 3, 3.8, 22, 22, ramp("#eef4ff"));
    const pick = 6; // 奥右の一切れが持ち上がる
    for (let i = 0; i < 8; i++) {
      if (i === pick) continue;
      slice(i);
      const a = i * TAU / 8 - 0.4;
      S.line([0, 0, 9.5], [18.5 * Math.cos(a), 18.5 * Math.sin(a), 9.5], crust[1], 1, 0.6);
    }
    const m = pick * TAU / 8 - 0.4 + TAU / 16;
    S.move(Math.cos(m) * lift * 0.45, Math.sin(m) * lift * 0.45, lift);
    slice(pick);
    S.xf(null);
    if (lift > 6) {
      for (let k = 0; k < 3; k++) {
        const x = -3 + k * 6, z = 14 + lift + (t + k * 5) % 7;
        S.line([x, -13, z], [x + 1.5, -14.5, z + 2], WHITE, 1, 40);
        S.line([x + 1.5, -14.5, z + 2], [x, -13, z + 4], hex("#bcc8e4"), 1, 40);
      }
    }
    if (t % 24 < 8) S.spark([-12, 8, 13], t % 24 < 4 ? 2 : 1, hex("#fff29a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jijimi_iso;
}
]);
