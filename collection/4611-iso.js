window.pixelBatch("4611-iso",[
function(){
const pina_colada_iso = (() => {
  // ピニャコラーダ　12fps・48コマ（アイソメトリック立体）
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
OX = 38; OY = 64; K = 0.86; EDGE = 4;
const glass = R("#c3cbdc", 0.4), glassHi = R("#eef2fa", 0.3), milk = R("#ffe9a0", 0.34), foam = R("#fffaf2", 0.3),
  pine = R("#ffcb3d"), rind = R("#a8751a"), leaf = R("#35a253"), cherry = R("#d02432"), straw = R("#ec3d3c"),
  stick = R("#c8823f"), um = [R("#ee6fa0"), R("#ffcb3d"), R("#3fc2b4")];

function build(f, S) {
  const ph = f * TAU / N;
  // 台座と脚
  S.cyl(0, 0, 0, 2.4, 12, 11, glass);
  S.cyl(0, 0, 2.4, 4, 9, 3, glassHi);
  S.cyl(0, 0, 4, 12, 2.4, 2.4, glass, (x, y) => x - y < -1.6 ? glassHi : glass);
  // くびれた杯
  const prof = [[11, 3], [14, 9.4], [18, 11.4], [22, 10], [25, 8.4], [29, 9.6], [34, 12.6], [38, 13.8], [40, 13.8]];
  const wave = (x, y) => 0.8 * Math.sin(x * 0.55 + y * 0.3 + ph * 2);
  S.group(300);
  for (let i = 0; i < prof.length - 1; i++) {
    const [z0, r0] = prof[i], [z1, r1] = prof[i + 1];
    S.cyl(0, 0, z0, z1, r0, r1, milk, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x);
      if (z > 39.6 && nz > 0.9) {
        const r = Math.hypot(x, y);
        return r > 12.6 ? glassHi : r > 11.4 ? glass : Math.sin(x * 0.8 + ph * 2) * Math.cos(y * 0.7) > 0.45 ? foam : milk;
      }
      if (a > 1.85 && a < 2.2 && z % 17 < 12) return WHITE_R;
      if (z > 36.5 + wave(x, y)) return glassHi;
      if (z > 34 + wave(x, y)) return foam;
      return milk;
    });
  }
  S.group();
  // ストロー
  S.chain([[-2, -2, 36], [-9, -9, 58]], 1.7, 1.7, straw, (x, y, z) => Math.floor(z / 3.5) % 2 ? foam : straw, 0.7);
  // パインの三角切り（左の縁）
  S.ypr(5.5, 9, [[-19, 49], [-7, 38], [-3, 52]], pine, (x, y, z) => {
    const d = (-(x + 19) * 3 + (z - 49) * 16) / 16.3;
    if (d > -2.4) return rind;
    return (Math.round(x * 0.9) + Math.round(z * 0.7)) % 5 === 0 ? R("#e59a14") : pine;
  });
  S.chain([[-16, 7, 50], [-19, 7, 56]], 1.6, 0.6, leaf);
  S.chain([[-16, 7, 50], [-14, 7, 57]], 1.6, 0.6, leaf);
  // さくらんぼ
  S.ball(0, 10, 42.5, 4, cherry);
  S.glow(-2, 13, 45, WHITE);
  S.line([0, 10, 46], [2, 9, 52], C("#35a253"), 4);
  S.line([2, 9, 52], [5, 8, 53], C("#35a253"), 4);
  // 回る傘
  S.line([6, -4, 37], [14, -10, 52], C("#eab369"), 1);
  const cx = 14.5, cy = -10.5;
  for (let i = 0; i < 1; i++) {
    S.cyl(cx, cy, 49, 55, 12, 0.6, um[0], (x, y) => um[((Math.floor((Math.atan2(y - cy, x - cx) + ph * 2) / (TAU / 12)) % 3) + 3) % 3]);
  }
  S.ball(cx, cy, 56, 1.6, cherry);
}
const WHITE_R = F("#ffffff");

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pina_colada_iso;
},
function(){
const pedestrian_overpass_iso = (() => {
  // 歩道橋　12fps・48コマ（アイソメトリック立体）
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
OX = 40; OY = 48; K = 0.67; EDGE = 4;
const road = R("#565b72", 0.45), curb = R("#aab3c8"), teal = R("#4fb8c8"), tealD = R("#2a7d96"), hi = R("#bfe8ff"),
  pier = R("#8a9cb4"), red = R("#d02432"), yel = R("#ffc028"), glass = R("#1c2a66"), black = F("#1b1622"), lamp = R("#ffd850");

function build(f, S) {
  // 道路（橋の下を奥から手前へ）
  S.bx(-13, 13, -30, 30, -4, 0, road, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return road;
    if (Math.abs(x) > 11.4) return curb;
    return Math.abs(x) < 0.8 && ((Math.round(y) + f) % 12 + 12) % 12 < 6 ? F("#eef2fa") : road;
  });
  // 橋脚
  for (const x of [-16, 16]) {
    S.bx(x - 3, x + 3, -6, 6, -4, -1, curb);
    S.bx(x - 2.2, x + 2.2, -4, 4, -1, 20, pier);
  }
  // 橋げた
  S.bx(-19, 19, -6, 6, 20, 25, teal, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return curb;
    if (z > 23.6) return hi;
    return ny > 0.5 && ((x + 40) % 7) < 1.2 ? tealD : teal;
  });
  // 手すり
  for (const y of [-5.4, 5.4]) {
    for (let x = -18; x <= 18; x += 6) S.bx(x - 0.7, x + 0.7, y - 0.6, y + 0.6, 25, 31, teal);
    S.bx(-19, 19, y - 0.7, y + 0.7, 30.6, 32.4, hi);
  }
  S.bx(-6, 6, 6, 6.8, 20.8, 24, tealD, (x, y, z) => Math.abs(z - 22.4) < 0.6 && x > -4 && x < 3 ? WHITE_R : tealD);
  // 両側の階段（左右で向きを変えて下る）
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -26 : 19, x1 = s < 0 ? -19 : 26;
    S.bx(x0, x1, -6, 6, 21, 25, teal, (x, y, z, nx, ny, nz) => nz > 0.5 ? curb : teal);
    for (let k = 0; k < 8; k++) {
      const a = 6 + k * 2.3, top = 22.6 - k * 2.8;
      const y0 = s < 0 ? a : -a - 2.3, y1 = y0 + 2.3;
      S.group(400 + s);
      S.bx(x0, x1, y0, y1, Math.max(-1, top - 5), top, teal, (x, y, z, nx, ny, nz) => nz > 0.5 ? (((s < 0 ? y - y0 : y1 - y) > 1.5) ? tealD : hi) : teal);
      S.group();
    }
    const xr = s < 0 ? x0 + 0.5 : x1 - 0.5;
    S.line([xr, s * -6, 31], [xr, s * -24, 9], C("#bfe8ff"), 1);
    S.line([xr, s * -6, 31.8], [xr, s * -24, 9.8], C("#8ccff5"), 1);
    for (let k = 0; k <= 4; k++) {
      const a = 6 + k * 4.5, z = 31 - k * 5.5;
      S.line([xr, -s * a, z - 8], [xr, -s * a, z], C("#4fb8c8"), 1);
    }
  }
  // 街灯
  for (const x of [-25, 25]) {
    const y = x < 0 ? -5 : 5;
    S.bx(x - 0.7, x + 0.7, y - 0.7, y + 0.7, 25, 38, pier);
    S.ball(x, y, 39.5, 2.6, lamp);
    if (f % 24 < 12) { S.spark(x, y, 39.5, 3, C("#fff09a"), WHITE); }
  }
  // 車と光の尾
  const a = -34 + ((f * 2) % 96), b = 34 - ((f * 2 + 40) % 96);
  [[-6, a, 1, red, "#ff9a2e", "#ffcb3d"], [6, b, -1, yel, "#ff6a58", "#ffa6c4"]].forEach(q => {
    const [x, y, dir, m, c1, c2] = q;
    if (y > -25 && y < 25) {
      S.bx(x - 4, x + 4, y - 5.5, y + 5.5, 1.4, 5.4, m);
      S.bx(x - 3.4, x + 3.4, y - 3, y + 2.4, 5.4, 8.6, m, (px, py, pz, nx, ny, nz) => nz > 0.5 ? m : glass);
      for (const w of [-3.4, 3.4]) S.ell(x + 3.6, y + w, 1.6, 1.4, 1.8, 1.6, black);
      S.glow(x, y + dir * 5.8, 3.4, WHITE);
    }
    for (let k = 0; k < 18; k++) {
      const yy = y - dir * (7 + k);
      if (yy > -29 && yy < 29) {
        if (k < 12) S.glow(x - 2, yy, 2.6, C(k < 5 ? c1 : c2), true);
        if (k % 2 === 0) S.glow(x + 2, yy, 2.6, C(c2), true);
      }
    }
  });
}
const WHITE_R = F("#eef2fa");

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pedestrian_overpass_iso;
},
function(){
const hawaiian_lei_iso = (() => {
  // 花のレイ　12fps・48コマ（アイソメトリック立体）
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
OX = 40; OY = 45; K = 0.75; EDGE = 2;
const white = R("#fffaf2", 0.34), yellow = R("#ffcb3d"), core = R("#f08428"), leaf = R("#35a253"), leafD = R("#21704a"),
  pinkP = R("#ffd6e4", 0.34), cord = R("#8fbf58");

function build(f, S) {
  const ph = f * TAU / N;
  const sway = Math.sin(ph);
  const RAD = 21;
  // 輪は奥が高くなるように少し傾け、ゆるく揺らす
  const at = (a, r) => {
    const x = (r || RAD) * Math.cos(a) * (1 + 0.04 * Math.sin(ph * 2)), y = (r || RAD) * Math.sin(a);
    return [x + sway * 1.4, y - sway * 1.4, 8 - (x + y) * 0.22 + Math.sin(ph * 2 + a * 2) * 0.8 + sway * (x - y) * 0.05];
  };
  const loop = [];
  for (let i = 0; i <= 48; i++) loop.push(at(i / 48 * TAU));
  S.chain(loop, 1.4, 1.4, cord);
  for (let k = 0; k < 13; k++) {
    const a = k * TAU / 13 + 0.1;
    // 葉
    const am = a + TAU / 26;
    for (const s of [-1, 1]) {
      const p = at(am), q = at(am + s * 0.08, RAD + s * 9);
      S.chain([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2]], [q[0], q[1], p[2] - 1]], 2.6, 0.9, s > 0 ? leaf : leafD);
    }
    // 花
    const c = at(a), yl = k % 2 === 1, spin = a + k + sway * 0.25;
    for (let j = 0; j < 5; j++) {
      const b = spin + j * TAU / 5;
      S.ell(c[0] + 3.5 * Math.cos(b), c[1] + 3.5 * Math.sin(b), c[2] + 2 + 0.6 * Math.cos(b - 0.8), 3.1, 3.1, 2, yl ? yellow : white,
        (x, y) => Math.hypot(x - c[0], y - c[1]) < 3.4 ? (yl ? core : yellow) : yl ? yellow : white);
    }
    S.ball(c[0], c[1], c[2] + 3.4, 1.7, yl ? R("#d02432") : core);
  }
  // こぼれる花びら
  [[-6, 14, 0, white], [14, -2, 17, yellow], [8, 12, 32, pinkP]].forEach(q => {
    const t = (f + q[2]) % 48;
    if (t > 40) return;
    const x = q[0] + 3 * Math.sin(t * 0.25), y = q[1] + t * 0.12, z = 16 - t * 0.6;
    const flat = t % 12 < 6;
    S.ell(x, y, z, flat ? 3 : 1.6, flat ? 1.8 : 2.6, 1.1, q[3]);
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hawaiian_lei_iso;
},
function(){
const learning_clock_iso = (() => {
  // 学習用の時計模型　12fps・48コマ（アイソメトリック立体）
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
OX = 36; OY = 58; K = 0.9; EDGE = 3;
const yel = R("#ffc028"), face = F("#fffaf2"), day = F("#bfe8ff"), night = F("#2b4fa8"), ring = F("#ecd2b8"), red = R("#d02432"),
  blue = R("#2f6fd0"), foot = R("#3b7fd8"), gray = R("#939bb4"), knob = R("#ec3d3c");
const CZ = 29, RR = 25;

function build(f, S) {
  const ph = f * TAU / N;
  const isDay = f < 24;
  for (const x of [-16, 16]) S.bx(x - 4.5, x + 4.5, -7, 8, 1, 12, foot);
  // 手前左を向いた丸い文字盤
  const ticks = ["#d02432", "#e06a1c", "#cf8d1e", "#35a253", "#1f8a8a", "#3b7fd8", "#2b4fa8", "#8050b0", "#b8407a"];
  S.ypr(-5, 3, circ(0, CZ, RR, 28), yel, (x, y, z, nx, ny) => {
    if (ny < 0.5) return yel;
    const u = x, w = z - CZ, d = Math.hypot(u, w);
    if (d > RR - 4.5) return d > RR - 1.4 ? R("#cf8d1e") : u < -8 && w > 8 && d < RR - 2.4 ? R("#fff09a") : yel;
    if (d > RR - 5.6) return ring;
    // 時刻の目盛り
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12, s = k % 3 === 0 ? 1.5 : 1;
      if (Math.abs(u - Math.sin(a) * 15.6) < s && Math.abs(w - Math.cos(a) * 15.6) < s) return F(ticks[k % 9]);
    }
    if (d > 13) return isDay ? day : night;
    // 太陽と月
    const du = u, dw = w + 7.5, q = Math.hypot(du, dw);
    if (isDay) {
      if (q < 3.6) return F(q < 2 ? "#fff09a" : "#ffcb3d");
      if (q < 6.2 && Math.cos(Math.atan2(dw, du) * 8 - ph * 8) > 0.55) return F("#e06a1c");
    } else {
      if (q < 5.4) return Math.hypot(du - 2.2, dw - 1.6) < 4 ? night : F("#fff09a");
      if (d < 13 && ((Math.round(u) * 7 + Math.round(w) * 13 + 100) % 41 === 0) && w < 0 && (f % 8) < 6) return F("#fff09a");
    }
    return face;
  });
  // 針
  const hand = (a, len, r, m, y) => S.chain([[0, y, CZ], [Math.sin(a) * len, y, CZ + Math.cos(a) * len]], r, r * 0.6, m);
  hand(ph + 5.3, 10, 2.1, red, 4.4);
  hand(ph * 2 + 1.1, 16.5, 1.6, blue, 6);
  S.ball(0, 7, CZ, 2.6, yel);
  S.glow(-1, 10, CZ + 1, WHITE);
  // 横のつまみ
  S.xpr(RR - 1, RR + 4, circ(-1, CZ, 2.6, 8), gray);
  const ka = ph * 4;
  S.xpr(RR + 3, RR + 7, circ(-1, CZ, 7, 16), knob, (x, y, z, nx) => {
    const a = Math.atan2(z - CZ, y + 1);
    return Math.cos((a + ka) * 6) > 0.5 && Math.hypot(y + 1, z - CZ) > 3.5 ? R("#a3162a") : knob;
  });
  [[-20, 4, 52, 0], [22, 2, 8, 12]].forEach(q => {
    const t = (f + q[3]) % 24;
    if (t < 9) S.spark(q[0], q[1], q[2], t < 3 || t > 5 ? 1 : 2, C("#fff09a"), WHITE);
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return learning_clock_iso;
},
function(){
const moon_earthrise_iso = (() => {
  // 月面から昇る地球　12fps・48コマ（アイソメトリック立体）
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
OX = 40; OY = 52; K = 0.84; EDGE = 4;
const rock = R("#939bb4", 0.5), rockHi = R("#c3cbdc", 0.4), rockD = R("#646a84"), sky = F("#141436"), skyL = F("#1c2450"), skyD = F("#0e0e28"),
  sea = R("#2b6fd0"), land = R("#35a253"), cloud = R("#eef2fa", 0.3), atmo = F("#8ccff5");
const H = 19;

function build(f, S) {
  const ph = f * TAU / N;
  const star = (u, v, k) => {
    const cu = Math.floor(u / 6), cv = Math.floor(v / 6);
    const n = ((cu * 37 + cv * 91 + k) % 7 + 7) % 7;
    const t = (f + (cu * 7 + cv * 11 + 200)) % 24;
    if (n > 3 || t < 5) return false;
    const du = Math.floor(u - cu * 6) - (1 + n), dv = Math.floor(v - cv * 6) - 2;
    return (du === 0 && dv === 0) || (n === 0 && t > 10 && t < 18 && Math.abs(du) + Math.abs(dv) === 1);
  };
  // 星空の背景（二面の壁）
  S.bx(-H - 2, -H, -H, H, 0, 37, sky, (x, y, z, nx) => nx > 0.5 ? (star(y + 40, z, 1) ? F("#eef2fa") : z > 24 ? skyD : sky) : skyL);
  S.bx(-H - 2, H, -H - 2, -H, 0, 37, skyL, (x, y, z, nx, ny) => ny > 0.5 ? (star(x + 40, z, 4) ? F("#fff09a") : z > 24 ? sky : skyL) : skyD);
  // 月の地面
  const craters = [[8, 9, 5.5], [-7, 12, 3], [12, -5, 3.6], [-9, -2, 4], [1, -10, 2.6], [15, 15, 2.2]];
  S.bx(-H - 2, H, -H - 2, H, -8, 0, rock, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return z > -1.6 ? rockHi : (Math.round(x * 1.3 + y) * 7 + Math.round(z) * 13) % 17 === 0 ? rock : rockD;
    for (const c of craters) {
      const d = Math.hypot(x - c[0], y - c[1]);
      if (d < c[2]) return (x - c[0]) + (y - c[1]) < -c[2] * 0.3 ? F("#484158") : rockD;
      if (d < c[2] + 1.2) return rockHi;
    }
    return ((Math.round(x) * 7 + Math.round(y) * 13) % 19 + 19) % 19 === 0 ? rockHi : rock;
  });
  // 起伏の地平線
  [[-15, -14, 7, 4.5], [-4, -16, 8, 3], [8, -16, 6, 4], [-16, 0, 5.5, 3.5], [-16, 12, 6, 2.5]].forEach(q => S.ell(q[0], q[1], 0, q[2], q[2], q[3], rock));
  // 昇る地球
  const cx = -2, cy = -2, cz = 21 + Math.sin(ph) * 1.2, er = 12.5;
  S.ball(cx, cy, cz, er + 0.9, atmo, (x, y, z, nx, ny, nz) => (nx + ny + nz) / 1.732 < 0.42 ? atmo : null);
  S.ball(cx, cy, cz, er, sea, (x, y, z, nx, ny, nz) => {
    const lon = Math.atan2(ny, nx), lat = Math.asin(Math.max(-1, Math.min(1, nz)));
    const q = lon + ph;
    const cl = Math.sin(q * 2 + lat * 7) + Math.sin(q * 5 - lat * 11) * 0.6 + Math.sin(q * 3 + lat * 3) * 0.3;
    if (cl > 0.95) return cloud;
    return Math.sin(lon * 3.1 + 1) * Math.sin(lat * 4.2 + lon) + 0.5 * Math.sin(lon * 6 + lat * 7) > 0.4 ? land : sea;
  });
  // 流れ星
  const t = f % 48;
  if (t < 10) for (let k = 0; k < 6; k++) {
    S.dot2(17 + t * 2.4 - k * 1.5, 20 + t * 1.1 - k * 0.7, C(k === 0 ? "#ffffff" : k < 3 ? "#bfe8ff" : "#3b7fd8"));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return moon_earthrise_iso;
},
function(){
const diving_board_iso = (() => {
  // 飛び込み台　12fps・48コマ（アイソメトリック立体）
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
OX = 40; OY = 52; K = 0.8; EDGE = 4;
const tile = R("#bfe8ff", 0.45), water = R("#3b9fe0", 0.4), waterD = R("#2b6fc0"), white = R("#eef2fa"), steel = R("#aab3c8"),
  board = R("#ff9a2e"), skin = R("#f4b88e"), suit = R("#d02432"), capR = R("#2b4fa8"), K0 = F("#1b1622");

function build(f, S) {
  const ph = f * TAU / N;
  // プール（手前に水面、縁はタイル）
  S.bx(-29, 29, -15, 15, -9, 0, tile, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return Math.abs(z + 4.5) < 0.6 || (Math.round(ny > 0.5 ? x : y) + 60) % 8 === 0 ? steel : tile;
    if (Math.abs(x) > 26 || Math.abs(y) > 12) return white;
    const w = Math.sin(x * 0.5 + ph * 3) + Math.sin(y * 0.8 - ph * 2);
    if (x < -24.6 || y < -10.6) return waterD;
    return w > 1.45 ? F("#bfe8ff") : w < -1.5 ? waterD : water;
  });
  // 白い台
  S.bx(-28, -18, -6, 6, 0, 2.4, steel);
  for (const y of [-4, 4]) S.bx(-25.5, -22.5, y - 1.4, y + 1.4, 2, 22, white);
  for (let z = 7; z < 21; z += 5) S.bx(-25, -23, -4, 4, z, z + 1.4, steel);
  S.bx(-28, -15, -6, 6, 21, 25, white);
  for (const y of [-5.4, 5.4]) {
    S.bx(-27.6, -26.4, y - 0.6, y + 0.6, 25, 33, steel);
    S.bx(-19.6, -18.4, y - 0.6, y + 0.6, 25, 33, steel);
    S.bx(-27.6, -18.4, y - 0.7, y + 0.7, 32, 33.6, F("#64b5f0"));
  }
  let bend = 0;
  if (f < 12) bend = [0, 1, 2, 3, 1, -1, -2, 0, 2, 4, 2, -1][f];
  else if (f < 20) bend = Math.round(2 * Math.cos((f - 12) * 1.6) * (20 - f) / 8);
  for (let i = 0; i < 8; i++) {
    const x = -16 + i * 2.8, z = 24 - bend * Math.pow((i + 1) / 8, 2) * 1.3;
    S.group(500);
    S.bx(x, x + 3, -3.6, 3.6, z - 1.6, z, board, (px, py, pz, nx, ny, nz) => nz > 0.5 && Math.abs(py) > 2.6 ? white : board);
    S.group();
  }
  // 選手
  const diver = (x, z, a, tuck, up) => {
    S.xf(Ry(a), [x, 0, z]);
    const l = 1 - tuck * 0.5;
    S.chain([[x, 0, z - 2], [x, 0, z + 4]], 3, 3.2, suit);
    for (const s of [-1.8, 1.8]) S.chain([[x, s, z - 2], [x + tuck * 6, s, z - 2 - 4 * l], [x + tuck * 2, s, z - 2 - 8 * l]], 1.6, 1.3, skin);
    for (const s of [-3.6, 3.6]) S.chain(up ? [[x, s, z + 3], [x + tuck * 4, s, z + 8 - tuck * 5], [x + tuck * 5, s * 0.6, z + 12 - tuck * 12]] : [[x, s, z + 3], [x, s * 1.5, z - 2]], 1.3, 1.1, skin);
    S.ball(x, 0, z + 8, 3.6, skin, (px, py, pz) => pz > z + 9 ? capR : skin);
    S.ball(x + 3, 1.6, z + 8, 0.8, K0);
    S.ball(x + 1.4, 3.4, z + 8, 0.8, K0);
    S.xf();
  };
  if (f < 12) {
    diver(1, 37 - Math.max(0, bend), bend > 1 ? 0.25 : 0, 0, f >= 7);
  } else if (f < 32) {
    const t = (f - 12) / 20;
    const x = 1 + 17 * Math.min(1, t * 1.6), z = 37 + 34 * t - 78 * t * t;
    const tuck = t > 0.18 && t < 0.72 ? 1 : t > 0.1 && t < 0.82 ? 0.5 : 0;
    diver(x, Math.max(2, z), t * Math.PI * 3, tuck, true);
  } else if (f >= 40) {
    const rise = Math.min(5, f - 39);
    S.ball(18, 0, rise - 1, 4, skin, (px, py, pz) => pz < 0 ? null : pz > rise + 0.6 ? capR : skin);
    for (const q of [[21.6, 0.6], [19, 3.6]]) S.ball(q[0], q[1], rise, 0.9, K0);
    for (let a = 0; a < TAU; a += 0.12) S.glow(18 + 6 * Math.cos(a), 6 * Math.sin(a), 0.4, C("#eef2fa"), true);
  }
  if (f >= 31 && f < 44) {
    const t = f - 31;
    if (t < 6) S.ell(18, 0, 0, 6 - t * 0.5, 6 - t * 0.5, 6 - t * 0.9, F("#eef2fa"), (px, py, pz) => pz < 0 ? null : F(pz > 2 ? "#ffffff" : "#bfe8ff"));
    for (let k = 0; k < 14; k++) {
      const a = k * TAU / 14, sp = 0.7 + (k * 5 % 7) * 0.12;
      const x = 18 + Math.cos(a) * (3 + t * sp), y = Math.sin(a) * (3 + t * sp), z = t * (2.6 + (k % 3) * 0.5) - 0.24 * t * t;
      if (z > 0) { S.glow(x, y, z, k % 2 ? WHITE : C("#bfe8ff")); S.glow(x, y, z - 1, C("#64b5f0")); }
    }
    const r = 7 + t * 0.6;
    for (let a = 0; a < TAU; a += 0.08) S.glow(18 + r * Math.cos(a), r * Math.sin(a), 0.4, t < 8 ? WHITE : C("#bfe8ff"), true);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return diving_board_iso;
},
function(){
const monolith_rock_iso = (() => {
  // 赤い一枚岩　12fps・48コマ（アイソメトリック立体）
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
OX = 39; OY = 51; K = 0.741; EDGE = 3;
const rockC = [R("#8a2a22"), R("#b8482a"), R("#d8602c"), R("#ee8038")], sand = R("#c87838", 0.5), sandD = R("#8a4a26"),
  shadow = F("#7a3a22"), grass = R("#cfb83a"), cloud = R("#eef2fa", 0.3), pebble = R("#eab369");

function build(f, S) {
  const ph = f * TAU / N;
  const sun = Math.cos(ph);
  const sx = sun * 0.85, sy = Math.sin(ph) * 0.25 + 0.25;
  // 荒野の台地
  S.vpr(-6, 0, circ(0, 0, 30, 10), sand, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return z < -3 ? sandD : R("#a85a2c");
    const u = (x + sun * 9) / 22, v = (y - 3) / 13;
    if (u * u + v * v < 1) return shadow;
    return ((Math.round(x) * 5 + Math.round(y) * 11) % 29 + 29) % 29 === 0 ? pebble : sand;
  });
  // 影が移る一枚岩
  const skinRock = (x, y, z, nx, ny, nz) => {
    const l = nx * sx + ny * sy + nz * 0.55;
    let i = l > 0.72 ? 3 : l > 0.3 ? 2 : l > -0.15 ? 1 : 0;
    const g = Math.sin(x * 0.85 + Math.sin(z * 0.2) * 2.2 + Math.sin(x * 0.23 + y * 0.4) * 3);
    if (g > 0.8 && nz < 0.85) i = Math.max(0, i - 1);
    for (const q of [[-12, 14, 3.6], [4, 9, 3], [13, 13, 4]]) {
      const d = Math.hypot(x - q[0], (z - q[1]) * 1.6);
      if (ny > 0.3 && d < q[2]) return F(z > q[1] ? "#4a1420" : "#8a2a22");
    }
    const c = rockC[i][2];
    return [c, c, c, c, c];
  };
  S.group(600);
  S.ell(-6, 0, 2, 19, 12, 25, rockC[2], skinRock);
  S.ell(7, -1, 1, 18, 11.5, 23, rockC[2], skinRock);
  S.ell(0, 0, 0, 25, 12.5, 17, rockC[2], skinRock);
  S.group();
  // 低い草
  [[-20, 14], [-9, 19], [2, 16], [13, 19], [22, 9], [24, -7], [-25, 3], [7, 23]].forEach((q, k) => {
    const w = Math.sin(ph * 3 + k * 1.3);
    for (const d of [[-2.6, 3.4], [0, 5.4], [2.6, 3.4]]) S.chain([[q[0], q[1], 0.6], [q[0] + d[0] * 0.7 + w * 0.6, q[1] - d[0] * 0.7, d[1]]], 1, 0.6, grass, null, 0.8);
  });
  // 流れる小さな雲
  [[-10, -24, 35, 0], [2, -30, 29, 3]].forEach((c, k) => {
    const d = 3 * Math.sin(ph + c[3]);
    const x = c[0] + d * 0.7 + (k ? 6 : -4), y = c[1] - d * 0.7 + (k ? 6 : 4);
    for (const q of [[0, 0, 4.4], [4, -4, 3], [-3.6, 3.6, 2.8]]) { S.group(610 + k); S.ball(x + q[0], y + q[1], c[2], q[2], cloud); S.group(); }
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return monolith_rock_iso;
},
function(){
const jaw_harp_iso = (() => {
  // 口琴　12fps・48コマ（アイソメトリック立体）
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
OX = 39; OY = 45; K = 0.82; EDGE = 3;
const silver = R("#aab3c8", 0.55), reed = R("#dfe4f2", 0.5), gold = R("#ffc028"), shadowC = R("#646a84");

function build(f, S) {
  const t = f % 24;
  const amp = t < 2 ? 5 : 5 * Math.max(0.3, 1 - t / 24);
  const vib = amp * (f % 2 ? 1 : -1) * (f % 4 < 2 ? 1 : 0.6);
  const Z = 8;
  // 鍵穴形の枠（太い銀の管）
  const pts = [[29, -4.6, Z], [8, -5, Z], [-4, -6, Z]];
  for (let i = 0; i <= 20; i++) {
    const a = -0.62 - i / 20 * (TAU - 1.24);
    pts.push([-16 + 13.5 * Math.cos(a), 13.5 * Math.sin(a), Z]);
  }
  pts.push([-4, 6, Z], [8, 5, Z], [29, 4.6, Z]);
  S.chain(pts, 3.1, 3.1, silver, null, 1.2);
  // 細い舌状の弁
  const tip = [31, vib, Z + 1 + vib * 0.5];
  S.chain([[-29, 0, Z + 1], [-6, 0, Z + 1], [12, vib * 0.4, Z + 1 + vib * 0.2], tip, [34, vib, Z + 5 + vib * 0.5], [34, vib, Z + 17 + vib * 0.5]], 1.6, 1.4, reed, null, 0.9);
  S.ball(34, vib, Z + 19 + vib * 0.5, 3.4, gold);
  S.ball(-29, 0, Z + 1, 2.8, gold);
  if (amp > 2.5) for (let x = 6; x < 30; x += 2) S.glow(x, -vib * (x + 6) / 36, Z + 3 - vib * (x + 6) / 70, C("#bfe8ff"));
  // 波状の音の線
  [0, 1, 2].forEach(k => {
    const d = ((f + k * 8) % 24) / 24;
    const c = C(d < 0.4 ? "#2b4fa8" : d < 0.75 ? "#3b7fd8" : "#64b5f0");
    for (const s of [-1, 1]) {
      for (let x = -4; x <= 22; x += 0.5) {
        const y = s * (10 + d * 12) + Math.sin(x * 0.45) * 1.1;
        S.glow(x + d * 3, y, Z, c, true);
        if (d < 0.5) S.glow(x + d * 3, y + 0.8, Z, C("#64b5f0"), true);
      }
    }
  });
  if (t < 12) S.spark(16, -16, 30, t < 4 ? 2 : 1, C("#ffcb3d"), WHITE);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jaw_harp_iso;
},
function(){
const baby_crib_mobile_iso = (() => {
  // ベビーメリー　12fps・48コマ（アイソメトリック立体）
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
OX = 42; OY = 59; K = 0.87; EDGE = 3;
const silverR = R("#c3cbdc"), wood = R("#c8823f"), woodD = R("#9a562b"), hubP = R("#ffa6c4"), hubT = R("#ffd6e4", 0.34), starY = R("#ffcb3d"),
  ele = R("#64b5f0"), eleP = R("#ffa6c4"), cloudW = R("#eef2fa", 0.34), moonY = R("#b484da"), str = C("#646a84"),
  dots = [R("#ffcb3d"), R("#3fc2b4")], K0 = F("#1b1622");

function build(f, S) {
  const ph = f * TAU / N;
  // 土台・支柱・吊り腕
  S.cyl(-23, 5, 0, 4, 8, 7, wood);
  S.chain([[-23, 5, 3], [-23, 5, 42], [-20, 4.4, 50], [-11, 2.4, 55], [0, 0, 51]], 2.3, 2, wood, null, 1);
  S.cyl(0, 0, 43, 51, 1.4, 1.4, silverR);
  // 回る円盤
  S.cyl(0, 0, 39, 44, 12.5, 12.5, hubP, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.hypot(x, y) > 10 ? hubP : hubT) : z > 42.6 ? hubT : hubP);
  S.cyl(0, 0, 44, 47, 5, 3.4, starY);
  for (let k = 0; k < 8; k++) {
    const a = ph + k * TAU / 8;
    S.ball(12.9 * Math.cos(a), 12.9 * Math.sin(a), 41, 1.6, dots[k % 2]);
  }
  // 吊り下がる四つの布飾り
  [0, 1, 2, 3].forEach(k => {
    const a = ph + k * TAU / 4;
    const x = 19 * Math.cos(a), y = 19 * Math.sin(a), z = 20 - (k % 2) * 4 + Math.sin(ph * 2 + k) * 0.8;
    S.line([11.4 * Math.cos(a), 11.4 * Math.sin(a), 39], [x, y, z + 5], str, 1);
    // 布飾りは手前左向き
    if (k === 0) {
      const pts = [];
      for (let i = 0; i < 5; i++) {
        const t = -Math.PI / 2 + i * TAU / 5;
        const p = [x + 8 * Math.cos(t), z - 8 * Math.sin(t)];
        const q = [x + 3.8 * Math.cos(t + TAU / 10), z - 3.8 * Math.sin(t + TAU / 10)];
        const o = [x + 3.8 * Math.cos(t - TAU / 10), z - 3.8 * Math.sin(t - TAU / 10)];
        S.group(700);
        S.ypr(y - 1.8, y + 1.8, [[x, z], o, p, q], starY);
        S.group();
      }
      S.ball(x - 1.6, y + 2.4, z + 0.6, 0.9, K0); S.ball(x + 1.8, y + 2.4, z + 0.6, 0.9, K0);
    } else if (k === 1) {
      S.ell(x - 1, y, z, 6, 4.4, 5, ele);
      S.ball(x + 4.5, y + 1, z + 1.5, 4, ele);
      S.ell(x + 2.4, y + 3.6, z + 2, 2.8, 1.4, 3.4, eleP);
      S.chain([[x + 7.5, y + 2, z + 1], [x + 9, y + 2.5, z - 3], [x + 11, y + 2.5, z - 2]], 1.7, 1.1, ele);
      S.ball(x + 6.4, y + 4.4, z + 2.8, 0.9, K0);
      for (const d of [-4, 1]) S.cyl(x + d, y + 1, z - 7, z - 3, 1.7, 1.7, ele);
    } else if (k === 2) {
      for (const q of [[0, 0, 5.2], [-5.4, -1, 3.6], [5.4, -1, 3.8], [1.5, 2.6, 3.8]]) { S.group(702); S.ell(x + q[0], y, z + q[1], q[2], 3, q[2] * 0.85, cloudW); S.group(); }
      S.ball(x - 2, y + 3.4, z, 0.8, K0); S.ball(x + 2, y + 3.4, z, 0.8, K0);
    } else {
      S.ypr(y - 2, y + 2, circ(x, z, 7, 18), moonY, (px, py, pz) => Math.hypot(px - x - 3.6, pz - z - 2.4) < 5.6 ? null : moonY);
      S.spark(x + 3, y, z + 3, 1, C("#ffcb3d"), WHITE);
    }
  });
  // こぼれる音符
  [[24, -6, 0, "#3b7fd8"], [4, 22, 16, "#d02432"], [-10, 14, 32, "#35a253"]].forEach(q => {
    const t = (f + q[2]) % 48;
    if (t > 44) return;
    const sx = OX + K * (q[0] - q[1]) + 2.5 * Math.sin(t * 0.3), sy = OY + K * ((q[0] + q[1]) * 0.5 - 14) + t * 0.2;
    const c = C(q[3]);
    for (let dx = -2; dx <= 0; dx++) for (let dy = 0; dy <= 1; dy++) S.dot2(sx + dx, sy + dy, c);
    for (let dy = -5; dy <= 0; dy++) S.dot2(sx, sy + dy, c);
    S.dot2(sx + 1, sy - 5, c); S.dot2(sx + 2, sy - 4, c);
  });
}


  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return baby_crib_mobile_iso;
},
function(){
const metal_detector_iso = (() => {
  // 金属探知機　12fps・48コマ（アイソメトリック立体）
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
OX = 41; OY = 53; K = 0.653; EDGE = 3;
const grass = R("#4cb04a"), grassD = R("#2f8a42"), soil = R("#8a5230"), soilD = R("#5a3420"), stone = R("#c8823f"),
  gold = R("#ffc028"), steel = R("#c3cbdc"), black = R("#3b3f55"), box = R("#e8a020"), screen = F("#0e3a40"), coil = R("#646a84");

function build(f, S) {
  const ph = f * TAU / N;
  const s = Math.sin(ph);
  const hx = s * 15, hy = 2;
  const hit = Math.abs(hx) < 8.5;
  // 断面の見える地面
  S.bx(-28, 28, -13, 13, -14, 0, soil, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) {
      if (hit) {
        const q = Math.hypot(x, (y - 2) * 1.2);
        for (let k = 0; k < 3; k++) {
          const d = ((f * 2 + k * 8) % 24) / 24;
          if (Math.abs(q - (10 + d * 15)) < 0.9) return F(d < 0.5 ? "#e02432" : "#ff8a70");
        }
      }
      return ((Math.round(x) * 5 + Math.round(y) * 11) % 13 + 13) % 13 === 0 ? grassD : grass;
    }
    if (z > -2.4 + Math.sin((x + y) * 1.4)) return grassD;
    if (ny > 0.5) {
      const d = Math.hypot(x, (z + 8) * 1.25);
      if (d < 5.2) return x + z + 8 < -2 ? F("#fff09a") : d > 3.9 || Math.abs(x) < 0.7 ? F("#a8751a") : F("#ffc028");
      if (d < 7) return soilD;
    }
    return ((Math.round(x + y) * 7 + Math.round(z) * 13) % 31 + 31) % 31 < 2 ? stone : z < -10 ? soilD : soil;
  });
  // 草の葉
  for (const q of [[-24, 8], [-15, -9], [-4, 11], [14, -8], [23, 9], [21, -2], [-23, -4]]) {
    S.chain([[q[0], q[1], 0], [q[0] - 1.6, q[1] + 1, 3.4]], 1, 0.6, grass);
    S.chain([[q[0], q[1], 0], [q[0] + 1.6, q[1] - 1, 3]], 1, 0.6, grass);
  }
  // 円盤
  S.cyl(hx, hy, 3.5, 6, 10, 10, coil, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return coil;
    const r = Math.hypot(x - hx, y - hy);
    return r > 8 ? steel : r > 5.6 ? F("#2e2839") : r > 3.6 ? gold : black;
  });
  // 長い柄とコード
  const gx = -8 + s * 6, gy = -5, gz = 38;
  S.bx(hx - 2, hx + 2, hy - 2, hy + 2, 6, 9, black);
  S.chain([[hx, hy, 8], [gx, gy, gz]], 1.6, 1.6, steel, null, 0.9);
  const at = k => [hx + (gx - hx) * k, hy + (gy - hy) * k, 8 + (gz - 8) * k];
  S.chain([at(0.4), at(0.62)], 2.6, 2.6, black, null, 1);
  S.line([hx - 2, hy, 9], [at(0.45)[0] - 4, at(0.45)[1], at(0.45)[2] - 2], C("#2e2839"), 1);
  S.line([at(0.45)[0] - 4, at(0.45)[1], at(0.45)[2] - 2], [gx - 3, gy, gz - 2], C("#2e2839"), 1);
  // 握りと肘当て
  S.chain([[gx, gy, gz], [gx - 3, gy - 1, gz + 7], [gx - 10, gy - 3, gz + 8]], 2.4, 2.4, black);
  S.bx(gx - 16, gx - 8, gy - 6, gy, gz + 8, gz + 12, box);
  // 表示箱
  const level = hit ? 5 - Math.floor(Math.abs(hx) / 3) : 1 + (f % 8 < 4 ? 1 : 0);
  S.bx(gx - 4, gx + 10, gy - 1, gy + 4, gz - 3, gz + 10, box, (x, y, z, nx, ny) => {
    if (ny < 0.5) return box;
    const u = x - gx + 2, w = z - gz;
    if (u > 0 && u < 10 && w > 1.5 && w < 8.5) {
      const k = Math.floor(u / 2);
      if (u % 2 < 1.3 && w < 2.5 + k * 1.3 && k < level) return F(hit ? "#ff4438" : "#9aeedd");
      return screen;
    }
    if (w < 0 && w > -2 && u > 0 && u < 10) return Math.floor(u / 2.6) % 2 ? (hit && f % 4 < 2 ? F("#ff4438") : F("#6e0f1e")) : black;
    return box;
  });
  if (hit && f % 4 < 2) {
    S.spark(gx + 13, gy + 2, gz + 12, 2, C("#ff4438"), C("#fff09a"));
    S.spark(0, 13, -6, 2, C("#fff09a"), WHITE);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return metal_detector_iso;
}
]);
