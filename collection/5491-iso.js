window.pixelBatch("5491-iso",[
function(){
const honeypot_ant_iso = (() => {
  // 蜜つぼアリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 58, K = 0.74;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const soil = ramp("#99582c"), soilD = ramp("#6b3a22"), pebble = ramp("#c07f3e"), ant = ramp("#8a4a28"), antB = ramp("#c06a34"), honey = ramp("#ffaa28", 0.45), honeyL = ramp("#ffd85c", 0.3), band = ramp("#8a4a12"), drop = ramp("#ffdc70", 0.25);
  const grain = m => (x, y, z) => { const h = ((Math.floor(x / 2) * 13 + Math.floor(y / 2) * 7 + Math.floor(z / 2) * 5) % 9 + 9) % 9; return h === 0 ? pebble : h < 3 ? soilD : m; };

  function build(t, S) {
    const ph = t * TAU / N;
    const sw = 1.3 * Math.sin(ph);
    const touch = (t + 12) % 24 < 14;
    const lean = touch ? 0 : 2;
    // 巣の天井と床、奥の支柱
    S.box(-8, -8, 50, 11, 11, 3, soil, grain(soil));
    for (const [x, y, r] of [[-16, 0, 3.4], [-8, 2, 2.8], [1, -6, 3], [0, -15, 3]]) S.ell(x, y, 47, r, r, r, soil, grain(soil));
    S.box(-3, 6, -3, 16, 15, 3, soil, grain(soil));
    // つかまる脚
    for (const [fx, fy] of [[-15, -2], [-11, -12], [-2, -15], [0, -4]]) S.chain([[2 + sw * 0.5, 0, 37], [fx, fy, 42], [fx * 1.1, fy * 1.1, 47]], 1.4, 1.1, ant);
    // 蜜の腹
    const bx = sw, by = -1;
    S.ell(bx, by, 27, 12.6, 12.6, 12.6, honey, (x, y, z) => {
      const d = z - 27;
      if (Math.abs(d - 4) < 0.6 || Math.abs(d + 3) < 0.6) return band;
      return d > 9.5 ? antB : (x - bx) - (y - by) < -2 && d > -5 ? honeyL : honey;
    });
    S.decal(bx - 1, by + 11, 33, [".WW", "WW.", "W.."], { W: hex("#fff6c8") }, 7);
    // 胸と頭
    S.chain([[bx + 6, 3, 36], [bx + 12, 6, 33]], 3.6, 3.2, ant);
    S.ell(15 + sw, 8, 31, 6, 6, 5.6, ant);
    S.eye(18 + sw, 12, 33, false, 5);
    S.eye(21 + sw, 7, 33, false, 5);
    for (const s of [-1, 1]) S.chain([[17 + sw, 8 + s * 3, 35], [23 + sw, 8 + s * 6, 37], [24 + sw, 8 + s * 5, 28 - lean]], 0.9, 0.8, antB);
    // 仲間の蟻
    const ox = -lean * 0.7, oy = lean * 0.7;
    const ax = -5 + ox, ay = 17 + oy;
    for (const s of [-1, 1]) for (const dx of [-5, 0, 5]) S.chain([[ax + dx * 0.3, ay, 7], [ax + dx, ay + s * 5, 7], [ax + dx * 1.3, ay + s * 6.4, 1]], 1, 0.9, ant);
    S.ell(ax - 7, ay + 1, 8, 5.6, 4.8, 5, antB);
    S.ell(ax - 1, ay, 8, 3.4, 3, 3, ant);
    S.ell(ax + 5, ay - 1, 11 + lean * 0.5, 5, 4.8, 4.8, antB);
    S.eye(ax + 8.4, ay + 2, 12 + lean * 0.5, t % 48 > 44, 5);
    S.eye(ax + 9.6, ay - 3, 12 + lean * 0.5, t % 48 > 44, 5);
    S.chain([[ax + 6, ay, 14], [ax + 8, ay - 3, 19 - lean], [ax + 7, ay - 9, 22 - lean * 2]], 0.9, 0.8, ant);
    S.chain([[ax + 5, ay + 2, 14], [ax + 4, ay + 7, 19], [ax + 7, ay + 8, 22]], 0.9, 0.8, ant);
    // 蜜の雫
    if (touch) {
      S.ell(-1, 14, 19, 2.4, 2.4, 2.8, drop);
      const q = S.proj(8, 9, 21);
      S.spark(q[0], q[1], t % 6 < 3 ? 3 : 2, hex("#ffcb3d"), WHITE);
    }
    const d = t % 24;
    if (d < 14) {
      const q = S.proj(sw + 6, 4, 15 - d);
      S.px(q[0], q[1], hex("#cf8d1e")); S.px(q[0], q[1] + 1, hex("#ffcb3d"), 2, 1); S.px(q[0], q[1] + 2, hex("#cf8d1e"), 2, 1);
    }
    const s = S.proj(11, -13, 30);
    S.spark(s[0], s[1], (t + 8) % 24 < 8 ? 2 : 1, hex("#fff09a"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return honeypot_ant_iso;
},
function(){
const silkie_chicken_iso = (() => {
  // ふわ毛の烏骨鶏　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 56, K = 1;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const fluff = ramp("#eceaf8", 0.34), fluff2 = ramp("#d8d8ee", 0.36), face = ramp("#3b4a8a"), cheek = ramp("#1f9a96"), beak = ramp("#c9a98f"), wattle = ramp("#7b3fa8"), foot = ramp("#62647f"), grass = ramp("#8cc860"), soil = ramp("#b89060");

  function build(t, S) {
    const ph = t * TAU / N;
    const step = Math.sin(ph * 4);
    const bob = Math.round(Math.abs(Math.cos(ph * 4)));
    const nod = 1.5 * Math.sin(ph * 4);
    const fl = 0.8 * Math.sin(ph * 8);
    const curl = (x, y, z) => ((Math.floor(x * 0.7) + Math.floor(z * 0.8 + y * 0.4)) % 5 === 0 ? fluff2 : fluff);
    const puff = (x, y, z, r) => S.ell(x, y, z, r, r, r, fluff, curl);
    S.box(0, 0, -2, 18, 14, 2, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > -1 ? grass : soil));
    // 足
    for (const [s, a] of [[-1, -step], [1, step]]) {
      const lift = Math.max(0, a) * 4, fx = a * 3;
      S.chain([[0, s * 5, 11], [fx, s * 5, 1.5 + lift]], 1.7, 1.5, foot);
      for (const [dx, dy] of [[5, 0], [3.6, 3], [3.6, -3]]) S.chain([[fx, s * 5, 1 + lift], [fx + dx, s * 5 + dy, 1 + lift]], 0.9, 0.7, foot);
      puff(fx * 0.6 + 0.6, s * 5.4, 7 + lift, 3.4);
    }
    // 体と尾
    S.ell(-2, 0, 19 + bob, 13, 10.5, 9.6, fluff, curl);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      puff(-2 + Math.cos(a) * 11.6, Math.sin(a) * 9.4, 17 + bob + (i % 2 ? fl : 0), 4.2);
    }
    puff(-15, 0, 25 + bob + fl, 6.6);
    puff(-18, 3, 20 + bob, 5);
    puff(-18, -4, 22 + bob - fl, 5);
    for (let i = -1; i <= 1; i++) S.chain([[-18, i * 3, 27 + bob], [-24, i * 5, 34 + bob + fl - Math.abs(i) * 3]], 2.6, 0.8, fluff);
    // 首と頭
    const hx = 10 + nod, hz = 34 + bob;
    S.chain([[5, 0, 22 + bob], [hx - 2, 0, hz - 3]], 7.6, 6.4, fluff, curl);
    puff(9, 4, 22 + bob, 4.6);
    puff(9, -4, 22 + bob, 4.6);
    puff(hx - 1, 0, hz, 8.4);
    // 青黒い顔
    S.ell(hx + 5.6, 0, hz - 0.4, 5.4, 7, 6.4, face);
    for (const s of [-1, 1]) {
      S.ell(hx + 6, s * 4.6, hz - 3, 2.2, 1.8, 2.2, cheek);
      S.decal(hx + 10, s * 3.8, hz + 1.4, ["WWK", "WKK", "KKK"], { K: OUT, W: WHITE }, 5);
    }
    S.chain([[hx + 9, 0, hz - 0.6], [hx + 14, 0, hz - 2.6]], 2, 0.6, beak);
    S.ell(hx + 8, 0, hz - 6, 2, 2.2, 2.8, wattle);
    // 冠毛
    puff(hx + 1, 0, hz + 9 + fl, 5.4);
    puff(hx - 2.6, 2.6, hz + 7.6, 3.6);
    puff(hx - 1, -3.4, hz + 7.6, 3.6);
    const c = hex("#eceaf8"), c2 = hex("#a9b0cc");
    for (let k = 0; k < 3; k++) {
      const q = (t + k * 16) % 48;
      const x = 7 + k * 4 + Math.round(2 * Math.sin(q * 0.3)), y = 8 + Math.floor(q * 0.45);
      S.px(x, y, c2); S.px(x + 1, y + 1, c, 2, 1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return silkie_chicken_iso;
},
function(){
const adobo_chicken_iso = (() => {
  // 鶏の酢じょうゆ煮アドボ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 48, K = 0.85;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const iron = ramp("#62647f", 0.66), ironD = ramp("#3c3b55"), sauce = ramp("#6b3a22"), sauceL = ramp("#99582c"), meat = ramp("#a0522d", 0.55), glaze = ramp("#e09a4c", 0.3), bone = ramp("#fff0de", 0.4);
  const white = ramp("#f4f2ea", 0.3), yolk = ramp("#ffaa28", 0.35), leaf = ramp("#33994a"), rice = ramp("#f6f4ee", 0.3), bowl = ramp("#2c4fa8"), mat = ramp("#c07f3e"), bub = ramp("#c07f3e", 0.3);

  function build(t, S) {
    const ph = t * TAU / N;
    S.box(0, 0, -2, 21, 18, 2, mat, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x + 60) % 6) < 1 ? sauceL : mat));
    // 鉄鍋
    const cx = -4, cy = -3;
    S.cyl(cx, cy, 0, 10, 12, 16, iron, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x - cx, y - cy);
        return d > 14.2 ? iron : d > 12.8 ? ironD : sauce;
      }
      return iron;
    });
    for (const s of [-1, 1]) {
      const hx = cx + s * 12, hy = cy - s * 12;
      S.chain([[hx - 3, hy - 3, 9], [hx + s * 2, hy - s * 2, 10], [hx + 3, hy + 3, 9]], 1.6, 1.6, iron);
    }
    // 鶏肉・卵・月桂葉
    const piece = (x, y, rx, ry, rz, k) => {
      const d = Math.round(Math.sin(ph * 2 + k) * 0.7);
      S.ell(x, y, 11.4 + d, rx, ry, rz, meat, (lx, ly, lz) => ((lx - x) - (ly - y) < -rx * 0.5 && lz > 11.4 + d + rz * 0.35 ? glaze : meat));
    };
    piece(-10, -8, 6.4, 5.6, 4.6, 0);
    piece(1, -10, 6, 5, 4.2, 2);
    S.chain([[2, -11, 14], [7, -14, 20]], 1.6, 1.4, bone);
    S.ell(7.6, -14.4, 20.6, 2.4, 2.4, 2.4, bone);
    piece(-11, 3, 4.8, 5.4, 3.8, 3);
    piece(3, 0, 5.4, 5, 4, 4);
    for (const [x, y, k] of [[-4, -1, 1], [-3, 7, 3]]) {
      const z = 11.6 + Math.round(Math.sin(ph * 2 + k) * 0.7);
      S.ell(x, y, z, 4.6, 3.8, 4, white, (lx, ly, lz, nx, ny, nz) => (nz > 0.7 && Math.hypot(lx - x, ly - y) < 2.3 ? yolk : white), [0, 0, 1, 0.8]);
    }
    S.vpr(14.6, 15.6, [[-12, -2], [-9, -5.6], [-4, -6], [-7, -2.4]], leaf);
    S.vpr(15, 16, [[0, -7], [1.6, -3], [6, -2], [4.4, -6.4]], leaf);
    // 泡
    [[-15, -1], [-8, 9], [8, -3], [-1, -14], [3, 7]].forEach(([x, y], i) => {
      const q = (t + i * 7) % 16;
      if (q < 6) S.ell(x, y, 10, 1.3, 1.3, 1.3, bub);
      else if (q < 10) { S.ell(x, y, 10.4, 2.2, 2.2, 2.2, bub); S.decal(x, y, 13, ["W"], { W: hex("#ffd9b0") }, 4); }
      else if (q < 12) { S.dot(x - 2, y + 2, 13, hex("#ffc36a")); S.dot(x + 2, y - 2, 13, hex("#ffc36a")); S.dot(x, y, 15, hex("#ffc36a")); }
    });
    // 白飯
    S.cyl(13, 12, 0, 6, 5.6, 8, bowl, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x - 13, y - 12) > 6.6 ? white : rice) : z > 3.4 && z < 4.6 ? white : bowl));
    S.ell(13, 12, 6, 6.8, 6.8, 5.4, rice, (x, y, z) => ((Math.floor(x * 1.3) * 3 + Math.floor(y * 1.1) + Math.floor(z)) % 7 === 0 ? white : rice), [0, 0, -1, 0]);
    S.steam(-12, -8, 18, 16, t, 3);
    S.steam(0, -12, 18, 14, t, 19);
    S.steam(13, 11, 14, 14, t, 37);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return adobo_chicken_iso;
},
function(){
const asado_grill_iso = (() => {
  // 炭火の大串焼きアサード　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.83;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const iron = ramp("#8e93ac", 0.66), meat = ramp("#a5482a", 0.55), meatL = ramp("#d97848", 0.45), meatD = ramp("#6b2a20"), bone = ramp("#fff0de", 0.4), fat = ramp("#ffd9b0", 0.4);
  const logc = ramp("#6b3a22"), logEnd = ramp("#e0a862"), ash = ramp("#62647f"), stone = ramp("#8e93ac"), red = flat("#d02432"), orange = flat("#ff9c32"), yellow = flat("#fff09a");

  function build(t, S) {
    const ph = t * TAU / N;
    const k = t % 24;
    const burst = k >= 6 && k < 16 ? Math.sin((k - 6) / 10 * Math.PI) : 0;
    S.box(0, 0, -2, 20, 17, 2, ash);
    for (const [x, y] of [[-18, 14], [-9, 16], [2, 16], [13, 15], [19, 7], [19, -5], [18, -14]]) S.ell(x, y, 0.5, 3.6, 3.6, 2.8, stone);
    // 鉄の十字串
    S.cyl(0, -4, 0, 55, 1.6, 1.6, iron);
    S.box(0, -4, 49, 17, 1.2, 1.2, iron);
    S.box(0, -4, 21, 15, 1.2, 1.2, iron);
    // 肉
    S.fpr(-3.6, -0.6, [[-16, 23], [-9, 18], [9, 19], [16, 24], [13, 34], [17, 45], [10, 50], [-4, 47], [-15, 50], [-17, 41], [-13, 33]], meat, (x, y, z, nx, ny) => {
      if (ny < 0.5) return meatD;
      const h = ((Math.floor(x / 3) * 11 + Math.floor(z / 3) * 7) % 13 + 13) % 13;
      if ((t + h * 5) % 24 < 5 && (Math.floor(x) + Math.floor(z)) % 6 === 0) return fat;
      return h < 3 ? meatD : h < 6 ? meatL : meat;
    });
    for (let i = 0; i < 3; i++) {
      const z = 28 + i * 7.5, x0 = i % 2 ? -2 : -10;
      S.chain([[x0, 0.1, z - 1], [x0 + 12, 0.1, z + 1]], 0.9, 0.9, fat);
      S.ell(i % 2 ? x0 + 12.6 : x0 - 0.6, 0.5, i % 2 ? z + 1 : z - 1, 2, 2, 2, bone);
    }
    for (const x of [-15, 15]) for (const z of [21, 49]) S.ell(x, -4, z, 2.1, 2.1, 2.1, iron);
    // 薪と熾火
    for (const [a, b] of [[[-17, 3, 2], [-2, 9, 3.4]], [[17, 3, 2], [2, 9, 3.4]]]) {
      S.chain([a, b], 2.8, 2.8, logc);
      S.ell(a[0], a[1], a[2], 2.9, 2.9, 2.9, logEnd);
    }
    for (let i = 0; i < 9; i++) {
      const x = -13 + i * 3.3, y = 5 + (i % 3) * 2.4;
      const hot = (Math.floor(t / 3) + i * 2) % 4;
      S.ell(x, y, 2, 2.6, 2.6, 2.2, hot === 0 ? orange : hot === 1 ? red : ramp("#8a1f26"));
    }
    // 炎
    const flame = (x, y, h, w, j) => {
      const sw = 1.8 * Math.sin(ph * 6 + j);
      const hh = h + 2 * Math.sin(ph * 4 + j * 2);
      S.cyl(x, y, 3, 3 + hh * 0.45, w, w * 0.55, red);
      S.chain([[x, y, 3 + hh * 0.45], [x + sw * 0.6, y, 3 + hh * 0.75], [x + sw, y, 3 + hh]], w * 0.55, 0.5, red);
      S.chain([[x + 0.6, y + w * 0.7, 4], [x + sw * 0.5, y + w * 0.5, 3 + hh * 0.66]], w * 0.56, 0.5, orange);
      S.chain([[x + 0.8, y + w * 1.1, 4], [x + sw * 0.3, y + w, 3 + hh * 0.4]], w * 0.36, 0.4, yellow);
    };
    flame(-10, 6, 8 + burst * 9, 3.2, 0);
    flame(1, 8, 6 + burst * 5, 3.4, 2);
    flame(11, 5, 8 + burst * 10, 3.2, 4);
    // 脂の滴り
    [[-8, 20], [6, 20], [-1, 19]].forEach(([x, z], i) => {
      const q = (t + i * 5) % 16;
      if (q < 11) {
        const p = S.proj(x, 0, z - q * q * 0.11);
        S.px(p[0], p[1], hex("#ffc36a")); S.px(p[0], p[1] + 1, hex("#ffcb3d"), 2, 1); S.px(p[0], p[1] + 2, hex("#cf8d1e"));
      }
    });
    for (let j = 0; j < 5; j++) {
      const q = (t + j * 10) % 24;
      S.px(12 + j * 13 + Math.round(Math.sin(q * 0.5) * 2), 56 - Math.floor(q * 1.5), hex(j % 2 ? "#ff9c32" : "#ec3d3c"));
    }
    if (burst > 0.7) { const p = S.proj(18, -4, 35); S.spark(p[0], p[1], 2, hex("#ff9c32"), hex("#fff09a")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return asado_grill_iso;
},
function(){
const shepherds_pie_iso = (() => {
  // 羊飼いのポテトパイ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 49, K = 0.87;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const dish = ramp("#d02432"), dishIn = ramp("#6e0f1e"), mash = ramp("#ffdc70", 0.42), crust = ramp("#e09a2c", 0.45), brown = ramp("#b06a24", 0.45), meat = ramp("#7a3c20"), carrot = ramp("#ff8a2c"), pea = ramp("#62c454");
  const spoon = ramp("#bcc3d6"), cloth = ramp("#f4ead8", 0.35), stripe = ramp("#3b82d6", 0.4);
  const oval = (rx, ry) => { const p = []; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; p.push([Math.cos(a) * rx, Math.sin(a) * ry]); } return p; };
  const filling = (x, y) => { const h = ((Math.floor(x / 2) * 7 + Math.floor(y / 2) * 11) % 9 + 9) % 9; return h === 0 ? carrot : h === 1 ? pea : meat; };

  function build(t, S) {
    const lift = t < 10 ? 0 : t < 22 ? (t - 10) / 12 : t < 36 ? 1 : 1 - (t - 36) / 12;
    const scooped = t >= 10 && t < 46;
    S.box(0, 0, -2, 21, 19, 2, cloth, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x + 15) < 1.4 || Math.abs(y - 13) < 1.4) ? stripe : cloth));
    // 持ち手と焼き皿
    for (const s of [-1, 1]) S.ell(s * 19.5, 0, 8.6, 4, 6, 1.6, dish);
    const hole = (x, y) => scooped && Math.hypot((x - 6) / 8.6, (y - 4) / 7.4) < 1;
    S.vpr(0, 10, oval(19, 14.5), dish, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x / 17, y / 12.6) > 1 ? dish : hole(x, y) ? filling(x, y) : dishIn;
      return z > 8.4 || (z > 2 && z < 3.2) ? mash : dish;
    });
    // 波模様のマッシュ芋
    const top = (x, y, z, nx, ny, nz) => {
      if (hole(x, y)) return null;
      const w = ((y + 2 * Math.sin(x * 0.55) + 60) % 5.6);
      return w < 1.1 ? brown : w < 2.2 ? crust : mash;
    };
    S.ell(0, 0, 9.6, 16.8, 12.6, 4, mash, top, [0, 0, -1, -0.2]);
    if (scooped) {
      S.ell(6, 4, 9.4, 7.6, 6.4, 1.6, meat, (x, y) => filling(x, y));
      for (const [x, y, m] of [[3, 2, carrot], [8, 6, pea], [9, 2, meat], [4, 7, meat]]) S.ell(x, y, 11, 1.7, 1.7, 1.5, m);
    }
    // 匙
    const sx = 7 + lift * 1, sy = 6 + lift * 1, sz = 14 + lift * 17;
    S.chain([[sx + 3, sy - 3, sz], [sx + 12, sy - 11, sz + 5 + (1 - lift) * 4]], 1.3, 1.7, spoon);
    S.ell(sx, sy, sz, 6.4, 5.4, 3.6, spoon, null, [0, 0, 1, 0]);
    if (scooped) {
      S.ell(sx, sy, sz + 0.4, 5.4, 4.6, 2.6, meat, (x, y) => filling(x, y));
      S.ell(sx - 0.4, sy, sz + 3, 4.6, 4, 2.6, mash, (x, y, z) => (z > sz + 4 && x - sx < 1 ? crust : mash));
      S.steam(6, 4, 14, 15, t, 7);
      if (lift > 0.5) S.steam(sx, sy, sz + 8, 8, t, 29);
    } else {
      const p = S.proj(-10, 3, 18);
      S.spark(p[0], p[1], 2, hex("#ffcb3d"), WHITE);
    }
    S.steam(-10, 0, 17, 16, t, 0);
    S.steam(-1, -6, 17, 17, t, 15);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return shepherds_pie_iso;
},
function(){
const spanakopita_iso = (() => {
  // 青菜の薄皮パイ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 46, K = 0.94;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const gold = ramp("#f0a830", 0.45), goldL = ramp("#ffd465", 0.4), goldD = ramp("#b06a20", 0.5), filo = ramp("#ffe09a", 0.35), green = ramp("#2f8a44"), greenD = ramp("#1f6b3c"), cheese = ramp("#f8f6ee", 0.3), plate = ramp("#dfe8fa", 0.38), rim = ramp("#3b82d6", 0.4);
  const side = (x, y, z) => {
    if (z < 3.6 || (z > 6 && z < 7.2) || z > 12.4) {
      const l = Math.floor(z * 1.1) % 2;
      return l ? filo : goldD;
    }
    const h = ((Math.floor((x - y) / 3) * 7 + Math.floor(z / 2) * 5) % 9 + 9) % 9;
    return h < 2 ? cheese : h < 6 ? green : greenD;
  };
  const crust = (x, y) => {
    const h = ((Math.floor(x / 2.4) * 13 + Math.floor(y / 2.4) * 7) % 11 + 11) % 11;
    if (((x + y * 0.4 + 60) % 7) < 0.9) return goldD;
    return h < 2 ? goldD : h < 6 ? goldL : gold;
  };
  const pie = (S, pts, z0, z1) => S.vpr(z0, z1, pts, gold, (x, y, z, nx, ny, nz) => (nz > 0.5 ? crust(x, y) : side(x, y, z - z0 + 2)));

  function build(t, S) {
    const ph = t * TAU / N;
    const br = Math.round(Math.sin(ph * 2) * 0.6);
    S.cyl(0, 0, -3, -1, 21.4, 23, plate, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.hypot(x, y) - 19.6) < 0.9 ? rim : plate));
    // 奥の一切れ
    pie(S, [[-9, -9], [-23, -5], [-5, -23]], 0, 8);
    // 手前の三角（角を手前に向けて二つの断面を見せる）
    pie(S, [[15, 15], [-17, 7], [7, -17]], 0, 12);
    // ふくらんだ表面
    S.vpr(12, 13.6 + br, [[9, 9], [-9, 4.5], [4.5, -9]], goldL, (x, y) => crust(x + 2, y));
    // 浮いた皮片
    S.vpr(16 + br, 17 + br, [[-3, 2], [2, -1], [3, 4]], goldL);
    S.vpr(14.6 - br, 15.6 - br, [[5, -5], [9, -8], [9, -3]], gold);
    // 落ちる皮片
    const c1 = hex("#f0a830"), c2 = hex("#ffd465"), c3 = hex("#b06a20");
    [[-12, 14, 0], [17, -12, 16], [8, 17, 32]].forEach(([x, y, off]) => {
      const q = (t + off) % 48;
      if (q < 30) {
        const p = S.proj(x, y, 19 - Math.min(18, q * 0.75));
        const xx = p[0] + Math.round(2 * Math.sin(q * 0.4)), flip = q % 8 < 4;
        S.px(xx, p[1], c1); S.px(xx + 1, p[1], flip ? c2 : c1); S.px(xx + (flip ? 2 : 0), p[1] + 1, c3); S.px(xx + 1, p[1] + 1, c3);
      }
    });
    S.steam(-10, -8, 13, 16, t, 0);
    S.steam(6, 3, 18, 14, t, 21);
    S.steam(12, -8, 17, 12, t, 35);
    if (t % 24 < 6) { const p = S.proj(5, 11, 13); S.spark(p[0], p[1], 2, hex("#fff09a"), WHITE); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return spanakopita_iso;
},
function(){
const oyaki_iso = (() => {
  // 信州のおやき　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 49, K = 0.88;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#e6b877", 0.45), toast = ramp("#b87030"), toastD = ramp("#99582c"), crumb = ramp("#fff0d0", 0.35), miso = ramp("#6b3a22"), eggplant = ramp("#7b3fa8"), flesh = ramp("#d8c470"), greens = ramp("#33994a"), greensL = ramp("#62c454");
  const board = ramp("#c07f3e"), grain = ramp("#99582c"), bits = [greens, eggplant, greensL, flesh, miso, eggplant];

  function build(t, S) {
    const ph = t * TAU / N;
    const gap = Math.round(Math.sin(ph)) * 0.8;
    S.box(0, 0, -2.5, 23, 17, 2.5, board, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((y + Math.floor(x / 9) + 60) % 6) < 0.9 ? grain : board));
    const spot = (cx, cy, z0) => (x, y, z) => {
      const d = Math.hypot(x - cx - 3, y - cy - 3);
      return z > z0 && d < 6.4 ? (d < 3.8 ? toastD : toast) : skin;
    };
    S.ell(-10, -10, 7, 10.5, 10.5, 8.5, skin, spot(-10, -10, 10));
    const half = s => {
      const cx = s * (11 + gap) + 3, cy = -s * (11 + gap) + 3;
      S.ell(cx, cy, 7.5, 10.4, 10.4, 8, skin, (x, y, z, nx, ny, nz) => {
        if (nz > 0.999) {
          const d = Math.hypot(x - cx, y - cy) / 10.4;
          return d > 0.74 ? crumb : miso;
        }
        const d = Math.hypot(x - cx - 7, y - cy - 7);
        return d < 6 && z > 2 ? (d < 4 ? toastD : toast) : skin;
      }, [0, 0, 1, 1]);
      const pts = [[-4, 1], [0, -3], [4, 0], [-1, 4], [3, 3], [-3, -3], [1, 0]];
      pts.forEach(([u, v], i) => S.ell(cx + u, cy + v, 8.8, 1.9, 1.9, 1.5, bits[(i + (s > 0 ? 2 : 0)) % 6]));
      S.decal(cx - 3, cy + 1, 11, ["WW", "W."], { W: hex("#d9a0ff") }, 5);
    };
    half(-1);
    half(1);
    // こぼれた具
    const d = (t % 24) / 24;
    if (d < 0.7) S.ell(5, 6, 10 - d * 13, 1.8, 1.8, 1.6, greensL);
    S.ell(5, 9, 0.6, 3, 2.6, 1.6, miso);
    S.ell(9, 8, 0.6, 1.8, 1.8, 1.4, eggplant);
    S.ell(3, 13, 0.4, 1.6, 1.6, 1.2, greens);
    S.steam(-12, 12, 17, 18, t, 0);
    S.steam(12, -12, 17, 18, t, 13);
    S.steam(-7, 9, 19, 15, t, 31);
    S.steam(15, -9, 19, 15, t, 7);
    if (t % 24 < 8) { const p = S.proj(-18, 14, 17); S.spark(p[0], p[1], 2, hex("#fff09a"), WHITE); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return oyaki_iso;
},
function(){
const tres_leches_iso = (() => {
  // 三種の乳のしみケーキ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 52, K = 0.93;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const plate = ramp("#3b82d6", 0.45), milk = ramp("#fffaf0", 0.26), sponge = ramp("#ffcb6a", 0.45), wet = ramp("#f6dfa8", 0.4), hole = ramp("#cf8d1e", 0.45), cream = ramp("#f8f6fa", 0.3), berry = ramp("#d02432"), leaf = ramp("#33994a"), jug = ramp("#66b8f0", 0.45);

  function build(t, S) {
    const pouring = t < 30;
    const soak = t < 30 ? t / 30 * 6 : t < 40 ? 6 : (48 - t) * 0.75;
    S.cyl(0, 0, -5, -1, 17, 22, plate);
    S.cyl(0, 0, -1, 0.4, 20, 20, milk, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.hypot(x, y) - (14 + (t % 16) * 0.3)) < 0.5 ? cream : milk));
    // 生地
    S.box(-1, 0, 7.5, 12, 10, 7.5, sponge, (x, y, z) => {
      const h = 2 + soak + Math.sin((x + y) * 0.9);
      if (z < h) return wet;
      return ((Math.floor(x * 1.2) * 5 + Math.floor(y * 1.2) * 3 + Math.floor(z) * 7) % 11 + 11) % 11 === 0 ? hole : sponge;
    });
    // 生クリーム
    S.box(-1, 0, 17, 12.4, 10.4, 2.4, cream);
    for (let x = -11; x <= 9; x += 5) S.ell(x, 10, 15.6, 2, 1.4, 2.8, cream);
    for (let y = -7; y <= 7; y += 5) S.ell(11, y, 15.6, 1.4, 2, 2.6, cream);
    for (const [x, y] of [[-9, -7], [-9, 6], [7, 7], [7, -7]]) { S.ell(x, y, 20, 3, 3, 2.2, cream); S.ell(x, y, 22, 1.5, 1.5, 1.5, cream); }
    // 苺
    S.cyl(0, 0, 19, 27, 2.6, 6, berry, (x, y, z) => (((Math.floor(x * 0.8) + Math.floor(z * 0.9) * 2 + Math.floor(y * 0.8)) % 5 + 5) % 5 === 0 ? milk : berry));
    S.ell(0, 0, 27, 6, 6, 3, berry, null, [0, 0, -1, 0]);
    for (const [x, y] of [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3]]) S.chain([[0, 0, 30], [x, y, 30.6]], 1.4, 0.7, leaf);
    S.decal(1, 5, 27, ["WW", "W."], { W: WHITE }, 5);
    // 乳差し
    const tip = pouring ? 0 : 3;
    const jx = 8, jy = -13, jz = 36 + tip;
    S.xf(Ry(pouring ? -0.55 : -0.1), [jx, jy, jz]);
    S.cyl(jx, jy, jz - 6, jz + 5, 5.6, 4.6, jug, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x - jx, y - jy) < 3.4 ? milk : cream) : z > jz + 3 ? cream : jug));
    S.chain([[jx + 4, jy - 1, jz + 3], [jx + 9, jy - 2, jz + 1], [jx + 5, jy - 1, jz - 4]], 1.2, 1.2, jug);
    S.xf(null);
    S.chain([[jx - 4, jy + 1, jz + 2], [jx - 7, jy + 2, jz + 3]], 2, 1.2, jug);
    if (pouring) {
      S.chain([[jx - 7, jy + 2.5, jz + 2], [-1, -8, jz - 5], [-4, -5, 20]], 1.3, 1.1, milk);
      S.ell(-4, -5, 19.6, 3.4 + (t % 4 < 2 ? 0.8 : 0), 3.4, 1.4, milk);
      if (t % 6 < 3) for (const [dx, dy, dz] of [[-9, -5, 23], [-5, -10, 24], [-1, -3, 24]]) S.dot(dx, dy, dz, hex("#66b8f0"));
    } else if (t < 40) {
      S.ell(-3, -6, jz - (t - 30) * 1.6, 1.4, 1.4, 2, milk);
    }
    if (t % 24 < 8) { const p = S.proj(-13, 11, 23); S.spark(p[0], p[1], 2, hex("#ffcb3d"), WHITE); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tres_leches_iso;
},
function(){
const wanko_soba_iso = (() => {
  // 積み重なるわんこそば　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 55, K = 0.9;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#c4202c"), inner = ramp("#6e0f1e"), gold = ramp("#ffcb3d"), soba = ramp("#c9a98f", 0.45), sobaL = ramp("#ecd2b8", 0.4), negi = ramp("#62c454"), skin = ramp("#f5b88a", 0.4), sleeve = ramp("#2c4fa8"), cuff = ramp("#e2e8f4"), dish = ramp("#e2e8f4", 0.4), orange = ramp("#ff9c32"), tray = ramp("#43231c"), trayTop = ramp("#99582c");

  function build(t, S) {
    const ph = t * TAU / N;
    const k = t % 24;
    const wob = Math.sin(ph * 4);
    S.box(0, 0, -2, 19, 17, 2, tray, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x) < 17 && Math.abs(y) < 15 ? trayTop : tray));
    const bowl = (x, y, z, open) => S.cyl(x, y, z, z + 6, 5.4, 9.4, red, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) { const d = Math.hypot(lx - x, ly - y); return d > 8 ? gold : open ? inner : red; }
      return lz > z + 4.8 ? gold : red;
    });
    let top = [0, 0, 0];
    for (let i = 0; i < 6; i++) {
      const o = wob * i * i * 0.1 + (i % 2) * 0.6;
      const x = -5 + o, y = 2 - o, z = i * 6.2;
      bowl(x, y, z, true);
      top = [x, y, z + 6];
    }
    const [tx, ty, tz] = top;
    S.ell(tx, ty, tz - 0.4, 7.4, 7.4, 3, soba, (x, y) => ((Math.floor(x + Math.sin(y * 0.9) * 1.5) % 3 + 3) % 3 === 0 ? sobaL : soba), [0, 0, -1, 0]);
    for (const [dx, dy] of [[-1, 0], [1, 2], [2, -2]]) S.ell(tx + dx, ty + dy, tz + 2.4, 1.2, 1.2, 0.9, negi);
    // 給仕の手と椀
    const sw = k < 8 ? k / 8 * 2 : k < 12 ? 2 - (k - 8) * 1.5 : -4 + (k - 12) / 3;
    const hx = 8 - sw * 0.6, hy = -13 + sw * 0.6, hz = 40 + sw;
    S.chain([[17, -19, 22], [hx + 5, hy - 3, hz - 6]], 4.6, 3, sleeve);
    S.cyl(hx + 4.6, hy - 2.6, hz - 9, hz - 6.6, 3.2, 3.2, cuff);
    S.chain([[hx + 4, hy - 2, hz - 6], [hx, hy, hz - 3]], 2.4, 2.4, skin);
    S.xf(Ry(k >= 8 && k < 15 ? -0.6 : -0.15), [hx, hy, hz]);
    bowl(hx, hy, hz - 2, true);
    if (k < 8) S.ell(hx, hy, hz + 3.6, 5.6, 5.6, 2.6, sobaL, null, [0, 0, -1, 0]);
    S.xf(null);
    // 投げ入れるそば
    const q = k < 8 ? -1 : (k - 8) / 12;
    if (q >= 0 && q <= 1) {
      const x = hx - 3 + (tx - hx + 3) * q, y = hy + 3 + (ty - hy - 3) * q, z = hz + 2 + (tz + 3 - hz - 2) * q + Math.sin(q * Math.PI) * 6;
      S.ell(x, y, z, 3.4, 3.4, 2.4, sobaL);
      for (const [dx, dy] of [[2, -2], [-2, 2], [3, 1]]) S.chain([[x, y, z], [x + dx * 1.4, y + dy * 1.4, z - 4]], 0.9, 0.7, soba);
    }
    if (k >= 20) for (const [dx, dy] of [[-11, -2], [-9, -6], [10, -6], [12, -2]]) { const p = S.proj(tx, ty, tz + 1); S.px(p[0] + dx, p[1] + dy, hex("#c9a98f")); }
    // 薬味の小皿
    S.cyl(10, 9, 0, 3, 6, 7.6, dish);
    S.ell(7.6, 10, 3.6, 2.8, 2.8, 1.8, negi);
    S.ell(12, 7, 3.6, 2.8, 2.8, 2, orange);
    S.ell(12, 12, 3.4, 2, 2, 1.6, cuff);
    if (Math.abs(wob) > 0.6) {
      const d = wob > 0 ? 1 : -1, p = S.proj(-5, 2, 22), c = hex("#8e93ac");
      for (const y of [0, 9]) { S.px(p[0] - d * 17, p[1] + y - 4, c); S.px(p[0] - d * 18, p[1] + y - 3, c, 1, 3); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return wanko_soba_iso;
},
function(){
const marron_glace_iso = (() => {
  // 艶やかなマロングラッセ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 51, K = 0.92;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const cup = ramp("#ffc02c", 0.5), cupD = ramp("#cf8d1e", 0.5), cupL = ramp("#ffe27a", 0.3), nut = ramp("#a85a20", 0.55), nutL = ramp("#d8892c", 0.45), nutD = ramp("#7a3a16"), base = ramp("#e8b878", 0.45), wrap = ramp("#dfe4fa", 0.4), wrapE = ramp("#8e93ac"), plate = ramp("#7b3fa8"), plateT = ramp("#b56ad8");

  function build(t, S) {
    const ph = t * TAU / N;
    const open = 0.5 - 0.5 * Math.cos(ph);
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    S.cyl(0, 0, -3, 0, 20, 20, plate, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 18 ? plateT : plate));
    // 開く包み紙（奥と左右）
    const a = 0.2 + open * 0.85;
    const flap = (M, pivot, pts, ax) => {
      S.xf(M, pivot);
      const pat = (x, y, z) => (z > 14 || Math.abs((ax ? y : x)) > 7.6 ? wrapE : wrap);
      if (ax) S.spr(pivot[0] - 0.6, pivot[0] + 0.6, pts, wrap, pat);
      else S.fpr(pivot[1] - 0.6, pivot[1] + 0.6, pts, wrap, pat);
      S.xf(null);
    };
    flap(Rx(a), [0, -13, 1], [[-9, 1], [9, 1], [7, 20], [0, 24], [-7, 20]], false);
    flap(Ry(-a), [-13, 0, 1], [[-9, 1], [9, 1], [7, 20], [0, 24], [-7, 20]], true);
    // 金の紙カップ
    S.cyl(0, 0, 0, 10, 10.6, 14.6, cup, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) > 12.4 ? cupL : cupD;
      const f = ((Math.atan2(y, x) * 24 / TAU) % 2 + 2) % 2;
      return f < 0.55 ? cupD : f < 1.35 ? cup : cupL;
    });
    for (let i = 0; i < 16; i++) { const g = i * TAU / 16; S.ell(Math.cos(g) * 13.6, Math.sin(g) * 13.6, 10, 1.7, 1.7, 1.5, i % 2 ? cup : cupL); }
    // 栗
    const z = 18 + bob;
    const pat = (x, y, zz) => {
      if (zz < z - 4.6) return ((Math.floor(x * 1.3) + Math.floor(y * 1.3)) % 3 === 0 ? nutD : base);
      const g = ((Math.atan2(y, x) * 14 / TAU) % 2 + 2) % 2;
      if (g < 0.22) return nutD;
      return zz > z + 2 && y - x > 2 ? nutL : nut;
    };
    S.ell(0, 0, z, 12, 12, 10, nut, pat);
    S.cyl(0, 0, z + 7, z + 13.6, 6.2, 0.4, nut, pat);
    S.ell(0, 0, z + 13.6, 1.3, 1.3, 1.6, cupL);
    // 糖衣の照り
    S.decal(-3, 9, z + 4, ["..WWW", ".WW..", "WW...", "W....", "....."], { W: hex("#fff6d8") }, 6);
    S.decal(2, 10.6, z - 1, ["W"], { W: WHITE }, 5);
    S.decal(8, 8, z + 1, [".p", "pp", "p."], { p: hex("#ffc36a") }, 5);
    const gx = (t % 24) * 2;
    if (gx < 22) { const p = S.proj(2, 13, 7); S.px(p[0] - 12 + gx, p[1], WHITE); S.px(p[0] - 11 + gx, p[1] - 1, WHITE); }
    // 星形のきらめき
    for (const [x, y, zz, off] of [[-6, 9, 24, 0], [10, -6, 26, 16], [-4, -4, 35, 32]]) {
      const q = (t + off) % 48;
      if (q < 16) {
        const r = q < 4 ? 2 : q < 10 ? 4 : q < 13 ? 3 : 1, p = S.proj(x, y, zz);
        S.spark(p[0], p[1], r, hex("#ffcb3d"), WHITE);
        if (r === 4) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) S.px(p[0] + dx, p[1] + dy, hex("#fff09a"));
      }
    }
    for (const [x, y, zz, off] of [[-14, 14, 26, 8], [14, -14, 24, 20]]) {
      const p = S.proj(x, y, zz);
      S.spark(p[0], p[1], (t + off) % 24 < 10 ? 2 : 1, hex("#ffcb3d"), hex("#fff09a"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return marron_glace_iso;
}
]);
