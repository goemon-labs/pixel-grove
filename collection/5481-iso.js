window.pixelBatch("5481-iso",[
function(){
const thatcher_iso = (() => {
  // 茅葺き屋根の職人　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 52, K = 0.95;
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

  function raster(from) {
    for (let n = from; n < prims.length; n++) {
      const p = prims[n];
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
  }

  let base = null; // 動かない家と屋根は初回だけ描いて使い回す
  function render(t) {
    posts = []; curM = null; curT = null;
    if (!base) {
      prims = [];
      house(S);
      col.fill(0); dep.fill(-1e9); oid.fill(0);
      raster(0);
      base = { prims: prims.slice(), col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice() };
    }
    prims = base.prims.slice();
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    build(t, S);
    raster(base.prims.length);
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

  const straw = ramp("#e8b23a", 0.5), strawL = ramp("#ffdc70", 0.45), strawD = ramp("#b47a1c", 0.5), eave = ramp("#99582c"), wall = ramp("#d9b98a"), ridge = ramp("#6b3a22");
  const skin = ramp("#f5b88a", 0.4), coat = ramp("#2c4fa8"), pants = ramp("#3a4a7a"), towel = ramp("#e2e8f4"), stripe = ramp("#3b82d6"), board = ramp("#c07f3e"), shoe = ramp("#6b3a22");

  function house(S) {
    // 土壁と茅葺き屋根（棟は左右方向）
    S.box(0, 0, -5, 17, 12, 5, wall, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x % 11) < 1 ? ridge : wall));
    const D = 16, H = 20, L = Math.hypot(D, H);
    const pl = [0, H / L, D / L, H * D / L, 0, -H / L, D / L, H * D / L, 1, 0, 0, 20, -1, 0, 0, 20, 0, 0, -1, 0];
    S.vpr(0, 0.1, [[-20, -16], [20, -16], [20, 16], [-20, 16]], eave);
    S.roof(pl, [0, 0, 10], 27.5, straw, (x, y, z, nx) => {
      if (nx > 0.5 || nx < -0.5) return (Math.floor(y * 0.9) + Math.floor(z * 0.4)) % 3 ? strawD : straw;
      const tier = (z + 0.01) % 5.2;
      if (tier < 1) return eave;
      if (tier < 2) return strawD;
      const s = ((Math.floor(x * 1.1) * 7 + Math.floor(z / 5.2) * 3) % 5 + 5) % 5;
      return s < 1 ? strawD : s < 3 ? straw : strawL;
    });
    S.chain([[-20, 0, 20], [20, 0, 20]], 2.2, 2.2, ridge);
    for (let x = -14; x <= 14; x += 9) S.box(x, 0, 21.5, 1.1, 3.4, 1.4, eave);
  }

  function build(t, S) {
    const ph = t * TAU / N;
    const k = t % 16;
    const up = k < 9 ? Math.sin(k / 9 * Math.PI / 2) : k < 11 ? 1 - (k - 8) / 3 : 0;
    const strike = k >= 11 && k < 14;
    // 差し込む茅束
    const sway = Math.sin(ph * 2);
    for (let i = -2; i <= 2; i++) S.chain([[-13 + i * 0.7, 9, 9], [-14 + i * 2 + sway, 8 + Math.abs(i) * 0.5, 28 - Math.abs(i) * 1.5]], 1.5, 0.9, i % 2 ? strawL : straw);
    S.cyl(-13.3, 8.7, 13, 16, 3.2, 3.2, ridge);
    // 職人（屋根の斜面に腰をおろす）
    S.chain([[0, 6, 18], [-4, 11, 17], [-5, 14, 8]], 2.8, 2.2, pants);
    S.chain([[3, 6, 18], [6, 11, 17], [7, 13.5, 9]], 2.8, 2.2, pants);
    S.ell(-5, 15, 7, 2.6, 3.2, 2, shoe);
    S.ell(7, 14.5, 8, 2.6, 3.2, 2, shoe);
    S.cyl(1, 5, 18, 30, 5.6, 4.8, coat, (x, y, z) => (z < 21 ? towel : Math.abs(x - 1 - (z - 25) * 0.35) < 0.9 && y > 5 ? towel : coat));
    S.head(1, 5.5, 36, 6.8, 1.15, skin, coat, { shut: strike, brow: 0.75 });
    S.ell(1, 5, 39.5, 7.4, 7.4, 4.6, towel, (x, y, z) => (Math.abs(((x + 20) % 4) - 2) < 0.7 ? stripe : towel), [0, 0, -1, 0]);
    S.ell(-2, -1, 39, 2.4, 2.4, 2.4, towel);
    S.chain([[-3, 6, 28], [-9, 9, 23], [-11.5, 10.5, 18]], 2.3, 1.9, coat);
    S.ell(-11.8, 10.8, 17, 2.2, 2.2, 2.2, skin);
    // たたき板
    const bx = 14, by = 9, bz = 21 + up * 18;
    S.chain([[5.5, 5, 28], [11, 5, 24 + up * 6], [bx - 1, by - 2, bz + 2]], 2.3, 1.9, coat);
    S.xf(Ry(-up * 0.6), [bx, by, bz]);
    S.box(bx + 1, by, bz, 6, 4.2, 1.5, board, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs((x - bx + 20) % 3) < 0.8 ? eave : board));
    S.xf(null);
    S.ell(bx - 1, by - 1, bz + 2.6, 2.3, 2.3, 2.1, skin);
    if (strike) {
      const q = S.proj(bx + 1, by, 20), c = hex("#ffdc70"), j = k - 10;
      for (const [dx, dy] of [[-10, -3], [-7, -7], [9, -6], [11, 0], [-9, 3]]) S.px(q[0] + dx + Math.sign(dx) * j, q[1] + dy - j, c, 2, 1);
    }
    const s = S.proj(17, 12, 7);
    S.spark(s[0], s[1], t % 24 < 8 ? 2 : 1, hex("#fff09a"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return thatcher_iso;
},
function(){
const scheduled_send_iso = (() => {
  // 予約送信　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.97;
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

  const paper = ramp("#dff2ff", 0.42), paperB = ramp("#8fc8ee"), keel = ramp("#3b82d6"), rim = ramp("#ffcb3d"), face = ramp("#fff8e6", 0.3), navy = ramp("#1d2b66"), hand = ramp("#d02432"), trail = ramp("#66b8f0"), base = ramp("#cbd3e8", 0.45);

  function build(t, S) {
    const ph = t * TAU / N;
    const fly = t < 28 ? 0 : t < 40 ? (t - 27) / 12 : 0;
    const sc = fly ? 1 - fly * 0.55 : t >= 40 && t < 46 ? (t - 39) / 7 : 1;
    const bob = fly ? 0 : Math.round(Math.sin(ph * 4));
    S.box(0, 0, -2, 18, 15, 2, base);
    // 紙飛行機（右上へ機首）
    const cx = 2, cy = -5 - fly * 13, cz = 30 + bob + fly * 5;
    const P = (x, y, z) => [cx + x * sc, cy + y * sc, cz + z * sc];
    const tri = (pts, z0, z1, m) => S.vpr(cz + z0 * sc, cz + z1 * sc, pts.map(p => [cx + p[0] * sc, cy + p[1] * sc]), m);
    tri([[0, -18], [16, 9], [1.6, 6]], 0, 1.6, paper);
    tri([[0, -18], [-1.6, 6], [-16, 9]], 0, 1.6, paper);
    S.spr(cx - 1.2 * sc, cx + 1.2 * sc, [[cy - 17 * sc, cz], [cy + 7 * sc, cz], [cy + 8 * sc, cz - 9 * sc]], keel);
    S.chain([P(0, -17, 1.8), P(0, 6, 1.8)], 0.9, 0.9, paperB);
    if (fly) {
      for (let k = 0; k < 4; k++) {
        const q = fly * k / 4;
        S.box(2, 9 - q * 16, 29 + q * 5, 1.2, 1.8, 1, trail);
      }
    } else {
      for (let k = 0; k < 3; k++) S.box(2, 7 + k * 6 - (t % 4), 28 - k, 1.1, 1.8, 0.9, k % 2 ? trail : keel);
    }
    // 立てた時計盤
    const kx = -7, ky = 8, kz = 14;
    S.box(kx, ky, 1.5, 7, 4, 1.5, navy);
    S.xf(Rx(-Math.PI / 2), [kx, ky, kz]);
    const h = (t < 28 ? t / 28 : 0) * TAU - TAU / 4;
    S.cyl(kx, ky, kz - 3, kz + 2.6, 12.6, 12.6, rim);
    S.cyl(kx, ky, kz + 2.4, kz + 3.4, 10.4, 10.4, face, (x, y, z, nx, ny, nz) => {
      const u = x - kx, v = y - ky;
      if (nz < 0.5) return rim;
      if (Math.hypot(u, v) < 2) return navy;
      if (dseg(u, v, 0, 0, Math.cos(h) * 8.4, Math.sin(h) * 8.4) < 0.95) return hand;
      if (dseg(u, v, 0, 0, 6, 0) < 1.1) return navy;
      for (let k = 0; k < 12; k += 3) if (Math.hypot(u - Math.cos(k * TAU / 12) * 8.4, v - Math.sin(k * TAU / 12) * 8.4) < 1.2) return navy;
      return face;
    });
    S.xf(null);
    S.cyl(kx, ky, 26.4, 28.6, 2.2, 2.2, navy);
    if (t >= 27 && t < 32) {
      const a = S.proj(kx, ky, 33), b = S.proj(10, 8, 6);
      S.spark(a[0], a[1], 3, hex("#ffcb3d"), WHITE);
      S.spark(b[0], b[1], 2, hex("#ffcb3d"), WHITE);
    }
    if (fly > 0.5) {
      const a = S.proj(cx + 6, cy - 10, cz + 6);
      S.spark(a[0], a[1], 2, hex("#3b82d6"), WHITE);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return scheduled_send_iso;
},
function(){
const device_handoff_iso = (() => {
  // 端末間の引き継ぎ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 52, K = 1;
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

  const body = ramp("#4a4668"), bezel = ramp("#62647f"), stand = ramp("#bcc3d6"), gold = ramp("#ffcb3d"), goldL = ramp("#fff09a"), base = ramp("#cbd3e8", 0.45);
  const blue = flat("#2c4fa8"), blue2 = flat("#3b82d6"), sky = flat("#66b8f0"), pale = flat("#bdeaff"), white = flat("#ffffff");

  function build(t0, S) {
    const t = (t0 + 22) % N;
    const q = t < 14 ? 0 : t < 32 ? (t - 14) / 18 : 1;
    const got = t >= 32 && t < 44;
    const flash = t >= 32 && t < 36;
    const sending = t >= 6 && t < 18;
    S.box(0, 0, -2, 21, 14, 2, base);
    // 大きな画面
    S.box(6, -8, 1, 7, 5, 1, stand);
    S.box(6, -9, 8, 2.6, 1.6, 6, stand);
    S.box(6, -8, 25, 15, 2, 12.5, got ? gold : body, (x, y, z, nx, ny) => {
      if (ny < 0.5) return got ? gold : body;
      const u = x - 6, v = z - 25;
      if (Math.abs(u) > 13 || Math.abs(v) > 10.5) return got ? gold : bezel;
      if (flash) return pale;
      if (v > 5 && v < 7.5 && u > -10 && u < 0) return got ? blue : sky;
      if (v > 1 && v < 3 && u > -10 && u < -3) return got ? blue : blue2;
      if (v < -3 && v > -5 && Math.abs(u) < 10) return got ? blue : blue2;
      if (v < -7 && v > -8.5 && u > -10 && u < 4) return got ? blue : blue2;
      return u + v * 1.2 < -8 ? (got ? pale : blue2) : got ? sky : blue;
    });
    // 電話
    S.box(-11, 9, 12, 7.4, 2, 12, body, (x, y, z, nx, ny) => {
      if (ny < 0.5) return body;
      const u = x + 11, v = z - 12;
      if (v > 9.4 && Math.abs(u) < 3) return flat("#1c1c30");
      if (Math.abs(u) > 5.8 || Math.abs(v) > 9) return body;
      if (v > 4 && v < 6.5 && u < 1) return pale;
      if (v < -4 && v > -6.5 && Math.abs(u) < 4) return sky;
      return u - v < -6 ? sky : sending ? blue2 : blue;
    });
    // 弧を描いて移る四角
    const at = p => [-11 + p * 17, 14 - p * 17, 29 - p * 4 + Math.sin(p * Math.PI) * 17];
    if (t < 44) {
      const r = t >= 36 ? 3 + Math.min(1.5, (t - 36) * 0.5) : t < 14 ? 3.4 + (t % 4 < 2 ? 0.6 : 0) : 4;
      const c = at(q);
      S.box(c[0], c[1], c[2], r, 1.8, r, gold, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x - c[0]) < r - 1.6 && Math.abs(z - c[2]) < r - 1.6 ? goldL : gold));
      S.decal(c[0], c[1] + 2, c[2], ["..W..", ".WWW.", "W.W.W", "..W.."], { W: WHITE }, 5);
      const s = S.proj(c[0] + r + 2, c[1], c[2] + r + 2);
      S.spark(s[0], s[1], t % 6 < 3 ? 2 : 1, hex("#ffcb3d"), WHITE);
    }
    if (t >= 14 && t < 32) {
      for (let k = 1; k <= 4; k++) {
        const c = at(Math.max(0, q - k * 0.09));
        S.dot(c[0], c[1], c[2], hex(k < 3 ? "#ffcb3d" : "#cf8d1e"), 2, 2);
      }
    }
    if (got) {
      const a = S.proj(-8, -8, 39), b = S.proj(23, -8, 40);
      S.spark(a[0], a[1], 2, hex("#ffcb3d"), hex("#fff09a"));
      S.spark(b[0], b[1], 3, hex("#ffcb3d"), hex("#fff09a"));
    }
    for (let k = 0; k < 4; k++) if (((t0 >> 2) + k) % 4 < 2) S.box(-1 + k * 4.4, 8, 0.6, 1.2, 1.2, 0.8, ramp("#3b82d6"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return device_handoff_iso;
},
function(){
const tethering_share_iso = (() => {
  // 回線の共有接続　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 53, K = 0.97;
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

  const body = ramp("#4a4668"), lap = ramp("#bcc3d6"), key = ramp("#62647f"), base = ramp("#cbd3e8", 0.45);
  const onW = ramp("#3b82d6", 0.45), leadW = ramp("#bdeaff", 0.3), offW = ramp("#bcc3d6", 0.35), green = ramp("#33994a");
  const blue = flat("#2c4fa8"), blue2 = flat("#3b82d6"), sky = flat("#66b8f0"), pale = flat("#bdeaff"), white = flat("#ffffff"), black = flat("#2a2844");

  function build(t0, S) {
    const t = (t0 + 24) % N;
    const step = t < 6 ? 0 : t < 12 ? 1 : t < 18 ? 2 : 3;
    const linked = t >= 20;
    S.box(0, 0, -2, 20, 15, 2, base);
    // 携帯端末
    const px0 = -10, py0 = 6;
    S.box(px0, py0, 12.5, 7.6, 2, 12.5, body, (x, y, z, nx, ny) => {
      if (ny < 0.5) return body;
      const u = x - px0, v = z - 12.5;
      if (v > 10 && Math.abs(u) < 3) return black;
      if (Math.abs(u) > 6 || Math.abs(v) > 9.5) return body;
      const d = Math.hypot(u, v + 2);
      if (Math.abs(v + 2) < 6 && d < 5) {
        if (d < 1.4) return blue;
        if (v + 2 > 0 && Math.abs(u) < v + 3 && (Math.abs(d - 3.4) < 0.7)) return blue;
        return white;
      }
      return u - v < -7 ? blue2 : blue;
    });
    // 扇形の電波
    [6, 11.5, 17].forEach((r, k) => {
      const on = linked || step > k, lead = step === k + 1 && !linked;
      const pts = [];
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.22 + 0.56 * i / 8); pts.push([px0 + Math.cos(a) * r * 1.15, py0, 26 + Math.sin(a) * r]); }
      S.chain(pts, on ? 1.7 : 1.1, on ? 1.7 : 1.1, lead ? leadW : on ? onW : offW);
    });
    // ノート型
    const lx = 8, ly = -5;
    S.box(lx, ly + 3, 1.3, 11, 8, 1.3, lap, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const u = x - lx, v = y - ly - 3;
        if (v > 3 && Math.abs(u) < 3.5) return offW;
        if (v <= 3 && v > -6 && Math.abs(u) < 9 && ((x + 40) % 3) > 0.8 && ((y + 40) % 3) > 0.8) return key;
      }
      return lap;
    });
    S.box(lx, ly - 5, 11.5, 11, 1.2, 9, lap, (x, y, z, nx, ny) => {
      if (ny < 0.5) return lap;
      const u = x - lx, v = z - 11.5;
      if (Math.abs(u) > 9.4 || Math.abs(v) > 7.4) return lap;
      if (!linked) return Math.abs(v) < 1 && Math.abs(Math.abs(u) - 4 * (u > -2 && u < 2 ? 0 : 1)) < 1 ? ((t >> 2) % 3 === (u < -2 ? 0 : u < 2 ? 1 : 2) ? white : key) : black;
      if (v > 2 && v < 4.5 && u > -7 && u < 1) return pale;
      if (v < -1 && v > -3 && u > -7 && u < 6) return white;
      return u - v < -8 ? sky : blue2;
    });
    if (linked) {
      const r = t < 23 ? 7 : 6;
      const gx = 16, gy = -5, gz = 27;
      S.xf(Rx(-Math.PI / 2), [gx, gy, gz]);
      S.cyl(gx, gy, gz - 1.5, gz + 1.8, r, r, green, (x, y, z, nx, ny, nz) => {
        const u = x - gx, v = y - gy;
        if (nz > 0.5 && (dseg(u, v, -3.2, 0, -1, 2.4) < 1 || dseg(u, v, -1, 2.4, 3.4, -2.4) < 1)) return white;
        return green;
      });
      S.xf(null);
      if (t < 30) {
        const a = S.proj(4, -5, 31), b = S.proj(8, -5, 40);
        S.spark(a[0], a[1], 2, hex("#62c454"), hex("#b4ec7a"));
        S.spark(b[0], b[1], 1, hex("#62c454"), hex("#b4ec7a"));
      }
      for (let k = 0; k < 3; k++) S.box(-1 + ((t0 + k * 2) % 6), 5 - k * 1.5, 7 + k * 3, 0.9, 0.9, 0.9, green);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tethering_share_iso;
},
function(){
const woolly_rhino_iso = (() => {
  // 毛長のサイ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 54, K = 1;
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
      // 回転しない楕円体は画面上の外接枠を正確に取り、空振りの交点計算を減らす
      const e = p.k === 2 && !p.M ? p.e : null;
      const rx = K * (e ? Math.hypot(e[0], e[1]) : p.r * 1.4143) + 1;
      const ry = K * (e ? Math.hypot(e[0] / 2, e[1] / 2, e[2]) : p.r * 1.2248) + 1;
      // この楕円体が届く最も手前の奥行き。既にそれより手前が描かれた画素は計算しない
      const front = e ? p.c[0] + p.c[1] + p.c[2] + Math.hypot(e[0], e[1], e[2]) : 1e9;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] > front || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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

  const fur = ramp("#99582c"), furD = ramp("#6b3a22"), furL = ramp("#c07f3e"), horn = ramp("#fff0de", 0.34), hornD = ramp("#c9a98f"), muzzle = ramp("#c08a48"), hoof = ramp("#8e93ac"), snow = ramp("#e8eefc", 0.3), breath = ramp("#bcc3d6", 0.25), pink = ramp("#ff9a8a");
  const hairs = m => (x, y, z) => {
    const h = ((Math.floor(x * 0.75 + Math.floor(z / 3) * 1.7) % 4) + 4) % 4;
    const b = ((z + Math.floor(x + y) % 3) % 5 + 5) % 5;
    return b < 1.3 && h === 0 ? furD : h === 2 && b > 3 ? furL : m;
  };

  function build(t, S) {
    const ph = t * TAU / N;
    const breathe = Math.sin(ph * 2) * 0.5;
    const paw = t % 24 < 16 ? Math.sin(t % 24 / 16 * TAU) : 0;
    const nod = Math.round(Math.sin(ph * 2 + 1));
    S.box(1, 0, -2, 22, 13, 2, snow);
    for (const [x, y] of [[-17, 9], [-7, 11], [20, 8], [21, -7], [-18, -8]]) S.ell(x, y, 0, 4.5, 3.5, 2.4, snow);
    // 脚
    const leg = (x, y, f, lift) => {
      S.chain([[x, y, 15], [x + f, y, 3 + lift]], 4.6, 3.8, furD, hairs(furD));
      S.ell(x + f + 0.6, y, 1.8 + lift, 4, 3.8, 2, hoof);
    };
    leg(-12, -6, 0, 0); leg(5, -6, 0, 0); leg(-12, 6, 0, 0);
    leg(6, 7, paw * 4, Math.max(0, paw) * 3.5);
    // 体と肩のこぶ
    S.ell(-6, 0, 19 + breathe * 0.5, 15, 10.5, 10.5 + breathe * 0.5, fur, hairs(fur));
    S.ell(3, 0, 23, 9.5, 9.5, 11, fur, hairs(fur));
    for (let i = 0; i < 9; i++) {
      const x = -17 + i * 3.2;
      S.chain([[x, 8.6, 17], [x - 0.6, 10.2, 8 + (i % 2) * 2.4]], 2, 0.8, i % 3 ? fur : furD);
    }
    S.chain([[-20, 0, 22], [-23, 0, 14]], 2, 1.2, furD);
    // 頭
    const hz = 18 + nod;
    S.ell(12.6, 0, hz + 1, 8.6, 7.6, 8.2, furL, hairs(furL));
    S.ell(19, 0, hz - 3, 6.5, 5.8, 5.6, ramp("#d8a066"));
    S.ell(22.6, 0, hz - 4.5, 3, 4.2, 3.2, muzzle);
    for (const s of [-1, 1]) {
      S.chain([[8, s * 5.4, hz + 7], [7, s * 7, hz + 13]], 2.4, 0.9, fur);
      S.decal(8.4, s * 6.4, hz + 10, ["P", "P"], { P: pink[2] }, 4);
      S.eye(17.6, s * 5.6, hz + 1.5, t % 48 === 40 || t % 48 === 41, 4);
      S.decal(25.2, s * 2, hz - 4, ["K"], { K: OUT }, 4);
    }
    for (const s of [-1, 1]) S.chain([[13, s * 5, hz - 4], [12.6, s * 5.4, hz - 11]], 1.8, 0.7, furD);
    // 角（平たく大きい角と小さい角）
    S.fpr(-1.5, 1.5, [[19.5, hz - 2], [26, hz - 3], [29.5, hz + 8], [28.5, hz + 21], [23, hz + 32], [23.5, hz + 18], [21.5, hz + 7]], horn, (x, y, z) => (dseg(x, z, 23.5, hz + 1, 26, hz + 15) < 0.7 ? hornD : horn));
    S.chain([[16, 0, hz + 6], [18, 0, hz + 15]], 2.8, 0.6, horn);
    // 鼻息
    const b = t % 24;
    if (b < 14) {
      const r = 1.6 + b * 0.18;
      S.ell(27 + Math.min(3, b * 0.4), 3, hz - 7 - b * 0.3, r, r, r * 0.8, breath);
      if (b > 4) S.ell(31, 6, hz - 9 - b * 0.3, r - 1.2, r - 1.2, r - 1.4, breath);
    }
    // 雪かき
    if (paw > 0.2 || paw < -0.2) {
      const c = hex("#ffffff");
      for (let k = 0; k < 6; k++) {
        const q = S.proj(1 - k * 1.6 - (t % 4), 12, 2 + (k % 3) * 2.4);
        S.px(q[0], q[1] - (t % 3), c, 2, 1);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return woolly_rhino_iso;
},
function(){
const opabinia_iso = (() => {
  // 五つ目のオパビニア　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 52, K = 1;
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

  const seg = ramp("#ff9c32"), segD = ramp("#e4701a"), head = ramp("#ffa94a"), fin = ramp("#ff72aa"), finB = ramp("#b56ad8"), tail = ramp("#c23a78");
  const eyew = ramp("#f4f6ff", 0.3), stalk = ramp("#e4701a"), claw = ramp("#d02432"), sand = ramp("#3a8fae", 0.5), rock = ramp("#62647f");

  function build(t, S) {
    const ph = t * TAU / N;
    const bob = Math.round(2 * Math.sin(ph));
    const wav = i => 3 * Math.sin(ph * 3 - i * 0.9);
    const z0 = 19 + bob;
    // 海底
    S.cyl(0, 0, -3, 0, 16, 16, sand);
    S.ell(-9, -8, 0, 4, 3.6, 3, rock);
    // ひれ（両側）
    for (let i = 0; i < 5; i++) {
      const x = 4 - i * 5, w = wav(i);
      for (const s of [-1, 1]) {
        const m = s > 0 ? fin : finB, R = 16 - i * 1.3;
        S.xf(Rx(s * w * 0.11), [x, s * 4, z0]);
        S.vpr(z0 - 0.8, z0 + 0.8, [[x + 2.4, s * 4], [x - 2, s * 4], [x - 6, s * R], [x - 1.5, s * (R + 1)]], m);
        S.xf(null);
      }
    }
    // 尾びれ
    const tw = wav(7);
    for (const s of [-1, 1]) S.fpr(s * 2 - 0.9, s * 2 + 0.9, [[-20, z0], [-24, z0 + 11 + tw], [-28, z0 + 10 + tw], [-24, z0 - 1]], tail);
    // 胴の節
    for (let i = 5; i >= 0; i--) {
      const x = 6 - i * 4.8;
      S.ell(x, 0, z0 + wav(i) * 0.3, 3.9, 8 - i * 0.9, 7.4 - i * 0.75, i % 2 ? segD : seg);
    }
    S.ell(12, 0, z0, 7.6, 7.6, 6.6, head);
    // 長い吻とはさみ
    const sw = Math.sin(ph * 2) * 3;
    const tip = [27, sw, z0 - 11];
    S.chain([[17, 0, z0 - 2], [24, 0, z0 - 4], [28, sw * 0.4, z0 - 8], tip], 2.7, 1.8, seg, (x, y, z) => (Math.floor((x + z) * 0.5) % 2 ? seg : segD));
    const open = t % 16 < 8 ? 3.6 : 1.2;
    S.chain([tip, [tip[0] + 1, sw + open + 1, tip[2] - 3], [tip[0] - 1, sw + open * 0.4, tip[2] - 7]], 1.7, 0.7, claw);
    S.chain([tip, [tip[0] + 1, sw - open - 1, tip[2] - 3], [tip[0] - 1, sw - open * 0.4, tip[2] - 7]], 1.7, 0.7, claw);
    // 五つの目
    const eyes = [[10, -7, 11, 3], [9, 0, 15, 3.4], [10, 7, 11, 3], [16, -4.5, 10, 2.8], [16, 4.5, 10, 2.8]];
    const blink = t % 48 >= 36 && t % 48 < 38;
    eyes.forEach(([x, y, z, r], i) => {
      const dz = Math.sin(ph * 2 + i * 1.3);
      S.chain([[x * 0.4 + 6, y * 0.4, z0 + 3], [x, y, z0 + z + dz]], 1.2, 1.2, stalk);
      S.ell(x, y, z0 + z + dz, r, r, r, eyew);
      S.decal(x + r * 0.62, y + r * 0.62, z0 + z + dz, blink ? ["...", "KKK"] : ["WK.", "KKK", "KK."], { K: OUT, W: WHITE }, 3);
    });
    const c = hex("#66b8f0");
    for (let k = 0; k < 4; k++) {
      const y = 62 - ((t + k * 12) % 48), x = 50 + k * 7 + Math.round(Math.sin(ph * 2 + k));
      S.px(x, y - 1, c); S.px(x - 1, y, c); S.px(x + 1, y, c); S.px(x, y + 1, c);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return opabinia_iso;
},
function(){
const hallucigenia_iso = (() => {
  // 棘の古生物ハルキゲニア　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 54, K = 1;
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

  const skin = ramp("#d02432"), skinL = ramp("#ec3d3c"), dark = ramp("#a3162a"), legB = ramp("#8a5412"), legF = ramp("#ffb744"), spineF = ramp("#e8e0d0", 0.4), spineB = ramp("#8e93ac"), knob = ramp("#ff9c32"), sand = ramp("#3a8fae", 0.5), rock = ramp("#62647f"), tent = ramp("#ff6a58");

  function build(t, S) {
    const ph = t * TAU / N;
    const shake = 2 * Math.sin(ph * 2);
    const bob = Math.round(Math.sin(ph * 4));
    const by = x => 17 + bob + 2.2 * Math.sin((x + 16) / 34 * Math.PI * 1.6);
    S.box(0, 0, -2, 22, 10, 2, sand);
    S.ell(-18, -6, 0, 4, 3, 3, rock);
    const legs = [-13, -7, -1, 5, 11];
    const leg = (x, i, side, m) => {
      const a = ph * 4 + i * 1.3 + (side < 0 ? Math.PI : 0);
      const fx = x + Math.cos(a) * 2.6, lift = Math.max(0, Math.sin(a)) * 3.5;
      S.chain([[x, side * 3, by(x) - 2], [x - 1 + Math.cos(a), side * 7.5, 9 + bob], [fx, side * 8, 1 + lift]], 1.6, 1.1, m);
    };
    legs.forEach((x, i) => leg(x + 3, i, -1, legB));
    [-11, -4, 3, 10].forEach((x, i) => S.chain([[x, -2, by(x) + 2], [x + 2 + i - 1, -9, by(x) + 20 + (i % 2) * 2]], 1.8, 0.5, spineB));
    // 胴
    const path = [];
    for (let x = -17; x <= 13; x += 3) path.push([x, 0, by(x)]);
    path.push([17, 0, by(14) + 1 + shake * 0.5]);
    S.chain(path, 4.6, 5, skin, (x, y, z) => (((x + 40) % 5) < 1.1 ? dark : z > by(x) + 3.2 && ((x + 40) % 5) > 3.6 ? skinL : skin), 1.6);
    [-13, -7, -1, 5, 11].forEach((x, i) => {
      S.chain([[x, 2, by(x) + 3], [x - 3 + i * 1.3, 8, by(x) + 21 - Math.abs(i - 2) * 2]], 1.9, 0.5, spineF);
      S.ell(x, 2, by(x) + 3.6, 2.4, 2.4, 1.8, knob);
    });
    legs.forEach((x, i) => leg(x, i, 1, legF));
    // 頭
    const hy = shake, hz = by(14) + 2 + shake;
    S.ell(21, hy, hz, 6.4, 6, 6, skinL);
    for (const s of [-1, 1]) S.eye(26.4, hy + s * 2.8, hz + 1, t % 48 > 43, 4);
    S.decal(27, hy, hz - 2.6, ["KKK"], { K: OUT }, 4);
    for (let k = 0; k < 3; k++) {
      const w = Math.sin(ph * 4 + k) * 1.5;
      S.chain([[24, hy + (k - 1) * 3, hz - 4], [27 + w, hy + (k - 1) * 5, hz - 11 + k * 0.6]], 1, 0.7, tent);
    }
    S.chain([[21, hy, hz + 5], [25, hy - shake, hz + 12]], 0.9, 0.8, tent);
    S.ell(25, hy - shake, hz + 13, 1.9, 1.9, 1.9, knob);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hallucigenia_iso;
},
function(){
const megalodon_iso = (() => {
  // 巨大ザメメガロドン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 57, K = 1;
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

  const top = ramp("#62647f"), mid = ramp("#8e93ac"), belly = ramp("#e8ecf8", 0.4), fin = ramp("#72759a"), mouth = ramp("#6e0f1e", 0.3), tongue = ramp("#d02432", 0.35), tooth = ramp("#ffffff", 0.25), gill = flat("#3c3b55");

  function build(t, S) {
    const ph = t * TAU / N;
    const k = t % 24;
    const open = k < 10 ? k / 10 : k < 15 ? 1 : k < 17 ? 1 - (k - 14) / 3 : 0;
    const tail = 3.4 * Math.sin(ph * 4);
    const z = 25 + Math.round(Math.sin(ph * 2));
    // 尾びれと尾
    S.chain([[-10, 0, z], [-20, tail, z]], 7, 2.4, mid, (x, y, zz) => (zz > z + 1 ? top : mid));
    S.fpr(tail - 1.3, tail + 1.3, [[-18, z + 1], [-27, z + 17], [-30, z + 17], [-24, z], [-27, z - 12], [-24, z - 12]], fin);
    // 胴
    S.ell(-1, 0, z + 1, 17, 11, 11.5, mid, (x, y, zz) => (zz < z - 4 ? belly : zz > z + 5 ? top : (Math.abs(x + 3) < 0.6 || Math.abs(x) < 0.6 || Math.abs(x - 3) < 0.6) && zz < z + 3 && zz > z - 3 ? gill : mid));
    S.fpr(-1.3, 1.3, [[-8, z + 10], [5, z + 10], [-7, z + 24]], fin);
    // 上あご
    S.ell(11, 0, z + 2, 14, 10.4, 9.6, mid, (x, y, zz) => (zz < z + 1.6 ? mouth : zz < z + 3 ? belly : zz > z + 7 ? top : mid), [0, 0, -1, -0.5]);
    // 下あご（開閉）
    const a = 0.08 + open * 0.5;
    S.ell(3, 0, z - 1, 8, 8.4, 7, mouth);
    S.xf(Ry(a), [3, 0, z]);
    S.ell(11, 0, z - 0.5, 11.6, 9.4, 7.4, belly, (x, y, zz, nx, ny, nz) => (nz > 0.5 && zz > z - 1.5 ? (Math.hypot((x - 13) / 7, y / 4) < 1 ? tongue : mouth) : belly), [0, 0, 1, 0]);
    for (let i = -4; i <= 4; i++) {
      const th = i * 0.33;
      S.cyl(11 + 10.2 * Math.cos(th), 8.2 * Math.sin(th), z - 1, z + 2.8, 1.5, 0.2, tooth);
    }
    S.xf(null);
    for (let i = -4; i <= 4; i++) {
      const th = i * 0.34;
      S.cyl(11 + 12.6 * Math.cos(th), 9.2 * Math.sin(th), z - 2.6, z + 2, 0.2, 1.7, tooth);
    }
    // 目
    for (const s of [-1, 1]) {
      S.ell(16, s * 8.2, z + 6, 2.4, 1.8, 2.4, belly);
      S.eye(16.6, s * 10, z + 6, false, 4);
    }
    S.decal(23.6, 2.6, z + 4.4, ["K"], { K: OUT }, 4);
    // 胸びれ
    const w = 2.4 * Math.sin(ph * 4 + 1);
    S.xf(Rx(0.75), [1, 8, z - 5]);
    S.vpr(z - 6, z - 4, [[5, 8], [-4, 8], [-9, 20 + w]], fin);
    S.xf(null);
    // 泡
    const c = hex("#3b82d6"), c2 = hex("#bdeaff");
    for (let i = 0; i < 6; i++) {
      const q = (t + i * 8) % 48;
      const x = 7 + (i * 23) % 64 + Math.round(Math.sin(q * 0.4)), y = 70 - Math.floor(q * 1.25);
      const r = i % 3 ? 1 : 2;
      if (y > 5) { S.px(x, y - r, c); S.px(x - r, y, c); S.px(x + r, y, c); S.px(x, y + r, c); if (r === 2) { S.px(x - 1, y - 1, c2); S.px(x + 1, y + 1, c); } }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return megalodon_iso;
},
function(){
const carnotaurus_iso = (() => {
  // 角のあるカルノタウルス　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38, OY = 57, K = 0.93;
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

  const skin = ramp("#c23a30"), skinD = ramp("#8a1f26"), bel = ramp("#ffc36a"), horn = ramp("#ecd2b8", 0.5), mouth = ramp("#6e0f1e", 0.3), tongue = ramp("#ff6a58", 0.35), tooth = flat("#ffffff"), ground = ramp("#b89060"), grass = ramp("#62a84c"), eyec = ramp("#ffcb3d", 0.3);

  function build(t, S) {
    const ph = t * TAU / N;
    const k = (t + 14) % 24;
    const roar = k >= 8 && k < 20;
    const sh = roar ? (k % 4 < 2 ? 0.8 : -0.8) : 0;
    const open = roar ? 0.52 : 0.07;
    const tw = 3.5 * Math.sin(ph * 2);
    const stripes = (x, y, z) => (z > 25 && ((x + 60) % 5) < 1.4 ? skinD : skin);
    S.box(0, 0, -2, 18, 11, 2, ground);
    for (const [x, y] of [[-14, 8], [13, -8], [15, 7]]) S.ell(x, y, 0, 3, 3, 2.6, grass);
    // 脚
    for (const [s, f] of [[-1, 5], [1, -3]]) {
      const m = s > 0 ? skin : skinD;
      S.ell(-4 + f * 0.4, s * 6, 19, 6.4, 4.2, 8, m);
      S.chain([[-2 + f * 0.5, s * 6.4, 16], [-6 + f, s * 6.4, 9], [-3 + f, s * 6.4, 2]], 3, 2.2, m);
      S.ell(-1 + f, s * 6.4, 1.5, 4.6, 3, 1.8, m);
      for (let i = -1; i <= 1; i++) S.dot(2.8 + f, s * 6.4 + i * 2, 1.2, hex("#fff0de"));
    }
    // 尾
    S.chain([[-9, 0, 23], [-18, tw * 0.4, 24], [-27, tw, 32]], 6.4, 1.2, skin, stripes);
    // 胴と首
    S.ell(-3, 0, 23, 11, 8, 8.6, skin, (x, y, z) => (z < 19 && x > -5 ? bel : stripes(x, y, z)));
    S.chain([[3, 0, 25], [9, 0, 33 + sh]], 6.6, 5.4, skin, (x, y, z) => (x > 8 && z < 30 ? bel : stripes(x, y, z)));
    for (let i = 0; i < 6; i++) S.ell(-12 + i * 3.6, 0, 30.4 + (i > 3 ? (i - 3) * 2.4 : 0), 1.2, 1.2, 1.6, skinD);
    // 小さな前脚
    const w = roar && k % 4 < 2 ? 1.4 : 0;
    for (const s of [-1, 1]) {
      S.chain([[5, s * 7, 21], [9.5, s * 8, 18 + w], [11, s * 8, 19 + w]], 1.7, 1.1, skin);
      S.dot(12.4, s * 8, 18.6 + w, hex("#fff0de"), 1, 2);
    }
    // 頭
    const hz = 37 + sh;
    const hx = 12 + sh * 0.5;
    S.ell(hx - 1, 0, hz - 3, 4.6, 5.4, 4, mouth);
    S.xf(Ry(open), [hx - 2, 0, hz - 2]);
    S.ell(hx + 6, 0, hz - 3, 9, 5, 3.4, skin, (x, y, z, nx, ny, nz) => (nz > 0.5 && z > hz - 3.5 ? (Math.abs(y) < 2 ? tongue : mouth) : z < hz - 4 ? bel : skin), [0, 0, 1, 0]);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) S.cyl(hx + 7 + i * 3, s * (3.8 - i * 0.6), hz - 3.4, hz - 0.8, 1, 0.2, tooth);
    S.xf(null);
    S.ell(hx + 1, 0, hz + 2, 8, 6.8, 6.4, skin);
    S.ell(hx + 8, 0, hz + 1, 7, 5.2, 4.6, skin, (x, y, z) => (z < hz - 1.4 ? mouth : skin), [0, 0, -1, -1]);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) S.cyl(hx + 7 + i * 3, s * (4.4 - i * 0.6), hz - 2.8, hz + 0.6, 0.2, 1.1, tooth);
    for (const s of [-1, 1]) {
      S.ell(hx + 4, s * 5.4, hz + 4, 2.6, 1.8, 2.4, eyec);
      S.decal(hx + 4.8, s * 7, hz + 4, ["K", "K"], { K: OUT }, 4);
      S.chain([[hx + 3, s * 4.6, hz + 6.6], [hx + 2, s * 8, hz + 13]], 2.2, 0.5, horn);
      S.decal(hx + 14.6, s * 2, hz + 2.4, ["K"], { K: OUT }, 4);
    }
    if (roar) {
      const c = hex("#cf8d1e"), j = k % 4 > 1 ? 1 : 0;
      for (const [dy, dz] of [[-4, 0], [0, -6], [4, -11]]) {
        const q = S.proj(hx + 21, dy, hz + dz - 2);
        S.px(q[0] + j, q[1], c, 2, 1); S.px(q[0] + 2 + j, q[1] + 1, c);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return carnotaurus_iso;
},
function(){
const treehopper_iso = (() => {
  // 奇妙な角のツノゼミ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 61, K = 1;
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

  const stem = ramp("#33994a"), leaf = ramp("#62c454"), vein = ramp("#1f6b3c"), body = ramp("#62c454"), thor = ramp("#99582c"), ball = ramp("#c07f3e"), spike = ramp("#43231c"), wing = ramp("#bdeaff", 0.35), wingV = ramp("#3b82d6"), legc = ramp("#99582c"), eyec = ramp("#d02432"), pot = ramp("#62647f");

  function build(t, S) {
    const ph = t * TAU / N;
    const sw = 1.6 * Math.sin(ph * 2);
    const vib = t % 4 < 2 ? 0 : 0.14;
    // 茎と葉
    S.chain([[-21, 0, 6], [0, 0, 10], [21, 0, 8]], 3.2, 2.8, stem);
    S.chain([[-12, 0, 8], [-15, 8, 3]], 1.4, 0.8, stem);
    S.vpr(6.4, 8, [[10, 2], [15, 8], [21, 13], [23, 7], [17, 2]], leaf, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs((x - 10) * 0.75 - (y - 2)) < 0.8 ? vein : leaf));
    // 脚
    for (const s of [-1, 1]) for (const [x, dx] of [[-6, -3], [1, 0], [8, 4]]) {
      S.chain([[x, s * 4, 17], [x + dx, s * 8.6, 16], [x + dx + 1, s * 3, 11]], 1.2, 0.9, legc);
    }
    // 胴と頭
    S.ell(-3, 0, 18, 11.5, 6.4, 6, body, (x, y, z) => ((x + 40) % 5 < 1 && x < 2 ? vein : body));
    S.ell(8, 0, 20, 7, 6.6, 7, thor, (x, y, z) => (x > 11 && z < 21 ? body : thor));
    for (const s of [-1, 1]) {
      S.ell(12, s * 4.4, 20, 2.8, 2.4, 2.8, eyec);
      S.decal(13, s * 6, 21, ["W"], { W: WHITE }, 4);
      S.chain([[13, s * 2, 24], [20, s * 5, 26 + sw]], 0.8, 0.7, spike);
    }
    // 翅
    for (const s of [-1, 1]) {
      S.xf(Rx(s * vib), [4, s * 3, 23]);
      S.vpr(22.4, 23.4, [[6, s * 3], [-4, s * 11], [-17, s * 12], [-20, s * 7], [-6, s * 2.4]], wing, (x, y) => (Math.abs(s * y - 3 - (6 - x) * 0.33) < 0.7 ? wingV : wing));
      S.xf(null);
    }
    // 背の飾り
    const hub = [6 + sw * 0.5, 0, 36];
    S.chain([[7, 0, 25], hub], 2, 1.6, thor);
    const balls = [[14, -4, 43, 3.8], [8, 8, 46, 3.6], [-1, -8, 45, 3.6], [-6, 4, 39, 3.2]];
    balls.forEach(([x, y, z, r], i) => {
      const bx = x + sw, bz = z + Math.sin(ph * 2 + i * 1.5);
      S.chain([hub, [bx, y, bz]], 1.1, 1, thor);
      for (let j = 0; j < 5; j++) {
        const a = j * TAU / 5 + i;
        S.chain([[bx, y, bz], [bx + Math.cos(a) * (r + 2.6), y - Math.cos(a) * (r + 2.6) * 0.6, bz + Math.sin(a) * (r + 2.6)]], 0.8, 0.6, spike);
      }
      S.ell(bx, y, bz, r, r, r, ball);
      S.decal(bx - 1.2, y + 2, bz + 2, ["W"], { W: WHITE }, 5);
    });
    S.ell(hub[0], 0, hub[2], 3, 3, 3, ball);
    S.chain([hub, [-4 + sw, 0, 31], [-18 + sw, 0, 30]], 1.6, 0.6, thor);
    if (t % 4 < 2) for (const [x, y, z] of [[-22, 9, 25], [-23, 11, 23]]) S.dot(x, y, z, hex("#3b82d6"), 2, 1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return treehopper_iso;
}
]);
