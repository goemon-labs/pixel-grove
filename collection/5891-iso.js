window.pixelBatch("5891-iso",[
function(){
const gogatsu_kabuto_iso = (() => {
  // 端午の兜飾り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 56;
const lacq = ramp("#2b2438", 0.55), lacqHi = ramp("#54486a", 0.5), iron = ramp("#463e58", 0.55), ironHi = ramp("#7a7496"), gold = ramp("#ffcb3d", 0.45), goldD = ramp("#cf8d1e");
const scar = ramp("#d02432"), leaf = ramp("#3f9c45"), leafD = ramp("#256e3a"), petal = ramp("#6a3a94"), petalHi = ramp("#9c62c4");

function build(t, S) {
  const f = t;
  // 黒塗りの台
  for (const x of [-11, 11]) for (const y of [-11, 11]) S.box(x, y, -1, 2.5, 2.5, 3, lacq);
  S.box(0, 0, 4, 15, 15, 2.4, lacq, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.6) return Math.abs(lx) > 13.5 || Math.abs(ly) > 13.5 ? goldD : lacqHi;
    return lz > 5.4 ? goldD : lacq;
  });
  // 脇の菖蒲
  const iris = (x, y, o) => {
    const sw = Math.sin(f * TAU / 24 + o) * 0.8;
    S.chain([[x, y, 6], [x + sw, y, 22]], 1, 0.9, leafD, null, 0.8);
    S.tri([x - 2, y + 2, 6], [x - 3 + sw, y + 3, 21], [x + 1, y - 1, 6], 1.2, leaf);
    S.tri([x + 2, y - 2, 6], [x + 3 + sw, y - 3, 17], [x - 1, y + 1, 6], 1.2, leafD);
    const z = 24;
    for (const [dx, dy, dz] of [[2.4, -1, -1.4], [-1, 2.4, -1.4], [-1.6, -1.6, -0.6]]) S.ell(x + sw + dx, y + dy, z + dz, 2.2, 2.2, 2.2, petal);
    S.ell(x + sw, y, z + 2.6, 1.8, 1.8, 3.6, petalHi);
    S.ball([x + sw + 2.6, y + 0.6, z - 0.4], 0.9, gold);
    S.ball([x + sw + 0.6, y + 2.6, z - 0.4], 0.9, gold);
  };
  iris(-12, 12, 0);
  iris(12, -12, 2);
  // しころ（段々の首まわり）
  for (let k = 0; k < 3; k++) {
    const r = 13 - k * 1.5, z = 8 + k * 3.6;
    S.cyl(-1.5, -1.5, z, z + 3.6, r, r - 2, iron, (lx, ly, lz, nx, ny, nz) => {
      if (lx + ly > 9) return iron;
      if (lz < z + 1) return gold;
      return (Math.floor((Math.atan2(ly + 1.5, lx + 1.5) + 4) * 7) % 3) ? iron : scar;
    });
  }
  // 鉢
  S.ell(-0.5, -0.5, 21, 9.5, 9.5, 10, iron, (lx, ly, lz) => {
    if (lz < 19.5) return gold;
    const a = Math.atan2(ly + 0.5, lx + 0.5);
    return Math.abs(Math.sin(a * 7)) < 0.22 ? ironHi : iron;
  });
  S.ball([-0.5, -0.5, 31.6], 2, gold);
  // 眉庇と面
  S.tri([8, -6, 20], [8, 6, 20], [13.5, 0, 17.5], 2, lacqHi);
  S.tri([9, -6, 16], [9, 6, 16], [11, 0, 9], 2.4, scar);
  // 大鍬形（右手前を向く面の左右に広がる）
  for (const s of [-1, 1]) {
    const pts = [[9, s * 3, 24], [9, s * 9, 27], [8, s * 13.5, 33], [6.5, s * 14.5, 40], [5.5, s * 13, 45]];
    S.chain(pts.slice(0, 3), 2, 2.3, gold, null, 0.9);
    S.chain(pts.slice(2), 2.3, 0.7, gold, null, 0.9);
    const u = ((f + (s > 0 ? 8 : 0)) % 24) / 16;
    if (u < 1) {
      const i = Math.min(3, Math.floor(u * 4)), k = u * 4 - i, a = pts[i], b = pts[i + 1];
      const [x, y] = S.at([a[0] + (b[0] - a[0]) * k + 1.5, a[1] + (b[1] - a[1]) * k + 1.5, a[2] + (b[2] - a[2]) * k + 1]);
      S.spark(x, y, 2, C("#fff09a"));
    }
  }
  S.xpr(8.6, 10.8, circle(0, 24, 4.2, 4.2, 10), gold, (lx, ly, lz, nx) => (nx > 0.6 && Math.hypot(ly, lz - 24) < 2.2 ? scar : gold));
  // 緋色の紐
  for (const s of [-1, 1]) {
    const sw = Math.sin(f * TAU / 16 + s);
    S.chain([[5, s * 10, 16], [13, s * 6, 9], [14, s * 1.2, 9.5]], 1.2, 1.2, scar, null, 0.8);
    S.chain([[14, s * 2, 9], [15.5, s * 3 + sw * 0.7, 4.5]], 1, 1.8, scar, null, 0.8);
  }
  S.ball([14.4, 0, 9.6], 1.8, scar);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return gogatsu_kabuto_iso;
},
function(){
const timbales_iso = (() => {
  // 金属胴のティンバレス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 54;
const steel = ramp("#c3cbdd"), steelD = ramp("#8b95ad"), pole = ramp("#6d7590"), head = ramp("#f4ece0", 0.3), headR = ramp("#d5cbd2", 0.35), bell = ramp("#cf8d1e"), bellHi = ramp("#ffcb3d", 0.45), wood = ramp("#e8a85a"), tip = ramp("#fff0d0", 0.4);

function build(t, S) {
  const f = t, beat = f % 12;
  const hitL = beat < 3, hitR = beat >= 6 && beat < 9, hitBell = f % 24 >= 15 && f % 24 < 18;
  // 台
  S.chain([[0, 0, 4], [0, 0, 24]], 1.8, 1.8, pole, null, 1.2);
  for (const [x, y] of [[13, 9], [-9, 13], [-11, -10]]) {
    S.chain([[0, 0, 8], [x, y, -3]], 1.3, 1.3, steelD, null, 1);
    S.ball([x, y, -3], 2, pole);
  }
  S.chain([[0, 0, 24], [-6, -6, 34]], 1.1, 1.1, pole, null, 0.9);
  const drum = (cx, cy, r, hit) => {
    const z = hit ? 18.4 : 19;
    S.chain([[0, 0, 14], [cx, cy, 14]], 1.4, 1.4, steelD, null, 1);
    S.cyl(cx, cy, z - 9, z, r, r, steel, (lx, ly, lz) => {
      const a = Math.atan2(ly - cy, lx - cx);
      if (lz < z - 7.8 || (lz > z - 5 && lz < z - 4)) return steelD;
      if (Math.abs(Math.sin(a * 4)) < 0.16 && lz > z - 8) return pole;
      return steel;
    });
    S.cyl(cx, cy, z, z + 1.8, r + 1, r + 1, steelD, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.6) return steel;
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > r - 0.8) return steel;
      if (hit && d > r * 0.35 && d < r * 0.6) return headR;
      return d < r * 0.3 ? headR : head;
    });
  };
  drum(-11.5, 4, 10.5, hitL);
  drum(6, -11, 9.5, hitR);
  // 小さな鐘
  const bs = hitBell ? (f % 2 ? 0.7 : -0.7) : 0;
  S.cyl(-6 + bs, -6 - bs, 30, 39, 5, 2.6, bell, (lx, ly, lz) => (lz < 31.2 ? bellHi : bell));
  S.box(-6 + bs, -6 - bs, 40, 1.6, 1.6, 1.4, steelD);
  const stick = (from, hit, up, at) => {
    const end = [at[0], at[1], 22 + up];
    S.chain([[from[0], from[1], from[2] + up * 0.4], end], 1.3, 1, wood, null, 0.8);
    S.ball(end, 1.7, tip);
    if (hit) {
      const [x, y] = S.at([at[0], at[1], 21]);
      S.spark(x, y, beat % 6 === 0 ? 2 : 3, C("#fff09a"));
      for (const [ox, oy] of [[-7, -3], [7, -3], [-5, -6], [5, -6]]) { S.px(x + ox, y + oy, C("#ffcb3d")); S.px(x + ox * 1.3, y + oy * 1.3, C("#ffcb3d")); }
    }
  };
  const lift = u => (u < 3 ? 0 : 10 * Math.sin((u - 3) / 9 * Math.PI));
  stick([-4, 20, 29], hitL, lift(beat), [-9, 6]);
  stick([20, -5, 29], hitR, lift((beat + 6) % 12), [7, -8]);
  if (hitBell) {
    const [x, y] = S.at([-4, -4, 36]);
    S.spark(x + 4, y, 3, C("#fff09a")); S.spark(x - 10, y + 2, 2, C("#fff09a"));
  }
  if (f % 24 < 16) {
    const ny = 18 - (f % 24) * 0.45, c = C("#57b4ee");
    for (const [dx, dy] of [[0, 3], [1, 3], [0, 4], [1, 4], [2, 3], [2, 2], [2, 1], [2, 0], [2, -1], [2, -2], [3, -1], [4, 0]]) S.px(63 + dx, ny + dy, c);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return timbales_iso;
},
function(){
const colugo_iso = (() => {
  // 滑空するヒヨケザル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 39, OY = 53;
const bark = ramp("#8a5434"), barkD = ramp("#5c3220"), leaf = ramp("#3f9c45"), leafHi = ramp("#74c84c");
const fur = ramp("#9c6e50"), furD = ramp("#6e4634"), furHi = ramp("#c99a74", 0.45), spot = ramp("#e6d8cc", 0.35), belly = ramp("#e0ac7c", 0.45), skin = ramp("#f0b480", 0.45);
const eyeW = flat("#cf8d1e"), eyeK = flat("#17111f");

function build(t, S) {
  const f = (t + 24) % 48;
  // 幹
  S.cyl(-19, 2, -10, 34, 5.5, 5, bark, (lx, ly, lz) => {
    const a = Math.atan2(ly - 2, lx + 19);
    return Math.sin(a * 6 + Math.sin(lz * 0.3) * 1.5) > 0.7 || hash(a * 4 + 20, lz / 3 + 20) < 8 ? barkD : bark;
  });
  S.chain([[-19, 2, -6], [-12, 8, -10]], 3, 1.6, bark, null, 1.4);
  for (const [x, y, z, r] of [[-19, 2, 34, 7], [-14, -3, 32, 4.5], [-21, 8, 30, 4.5]]) S.ell(x, y, z, r, r, r * 0.8, leaf, (lx, ly, lz) => (hash(lx + 40, ly + lz + 40) < 22 ? leafHi : leaf));
  let spread, cx, cy, cz;
  if (f < 9) { spread = 0; cx = -11; cy = 2; cz = 17; }
  else if (f < 18) { const u = ease(f, 9, 18); spread = u; cx = -11 + 12 * u; cy = 2 - 2 * u; cz = 17 + 6 * Math.sin(u * Math.PI) - 1 * u; }
  else if (f < 37) { spread = 1; cx = 1 + 2 * Math.sin((f - 18) * Math.PI / 19); cy = 0; cz = 16 - 3 * ease(f, 18, 37); }
  else { const u = ease(f, 37, 47); spread = 1 - u; cx = 1 - 12 * u; cy = 2 * u; cz = 13 + 4 * u; }
  const th = spread * Math.PI / 2, flap = spread > 0.9 ? Math.sin(f * TAU / 8) * 1.6 : 0;
  // 体の座標: fw=頭の向き, sd=左右, up=背中側
  const P = (fw, sd, up) => [cx + fw * Math.sin(th) + up * Math.cos(th), cy + sd, cz + fw * Math.cos(th) + up * Math.sin(th)];
  const w = 8 + 7 * spread;
  const mottle = (lx, ly, lz) => {
    const n = hash(lx / 2 + 40, ly / 2 + lz / 2 + 40);
    return n < 14 ? spot : n < 34 ? furD : fur;
  };
  for (const s of [-1, 1]) {
    const hand = P(9 + 2 * spread, s * w, flap), foot = P(-10 - 2 * spread, s * (w - 2), -flap);
    const neck = P(7, s * 3, 0), hip = P(-9, s * 3, 0), mid = P(0, s * w * 0.66, 0);
    S.tri(neck, hand, mid, 1.4, fur, mottle);
    S.tri(neck, mid, hip, 1.4, fur, mottle);
    S.tri(mid, foot, hip, 1.4, fur, mottle);
    S.tri(hip, foot, P(-13, 0, 0), 1.4, fur, mottle);
    S.wire(neck, hand, C("#e8a85a"));
    S.wire(hip, foot, C("#e8a85a"));
    S.ball(hand, 2.1, skin);
    S.ball(foot, 2.1, skin);
  }
  S.chain([P(-10, 0, 0), P(-16, 0, 0), P(-19, Math.sin(f * 0.5) * 2, 1)], 2, 1.2, furD, null, 1);
  S.chain([P(-7, 0, 1.4), P(5, 0, 1.6)], 4, 4.4, fur, mottle, 1.4);
  S.chain([P(-5, 2.4, 1), P(3, 2.4, 1)], 1.8, 1.8, belly, null, 1.2);
  const head = P(11, 0, 3);
  S.ball(head, 6.2, fur, (lx, ly, lz) => (hash(lx + 40, ly + lz * 2 + 40) < 8 ? furHi : fur));
  for (const s of [-1, 1]) S.ball(P(13, s * 5.6, 3), 2.4, furD);
  // 大きな目は背中側の手前寄りに
  const blink = f >= 30 && f < 32;
  for (const s of [-1, 1]) {
    const e = P(12.6, s * 3.5, 7.4);
    S.ball(e, 2.7, blink ? furD : eyeW);
    if (!blink) {
      const [x, y] = S.at(P(13, s * 3.6, 10.4));
      S.px(x, y, eyeK[0]); S.px(x + 1, y, eyeK[0]); S.px(x, y + 1, eyeK[0]); S.px(x + 1, y + 1, eyeK[0]); S.px(x, y, WHITE);
    }
  }
  S.ball(P(16.4, 0, 4.6), 2.4, belly);
  S.ball(P(18.4, 0, 5.6), 1, eyeK);
  if (f >= 14 && f < 38) {
    const [x0, y0] = S.at([cx - 6, cy, cz]);
    for (let k = 0; k < 3; k++) {
      const x = x0 - 9 - ((f * 2 + k * 5) % 7) + k * 5, y = y0 - 16 + k * 3;
      for (let j = 0; j < 4; j++) S.px(x - j * 2, y - j, C("#b4e8ff"));
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return colugo_iso;
},
function(){
const pizza_peel_iso = (() => {
  // ピザ窯の長柄べら　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 55;
const stone = ramp("#a9aec4"), mortar = ramp("#6d7590"), brick = ramp("#c4704a"), brickD = ramp("#7a3a2c"), soot = flat("#2a1420"), ember = flat("#7a2018");
const wood = ramp("#c47a3c"), board = ramp("#f0c078", 0.45), crust = ramp("#e8a85a"), cheese = ramp("#ffcb3d", 0.4), cheeseHi = ramp("#fff09a", 0.35), salami = ramp("#c42a34"), basil = ramp("#3f9c45");
const fr = flat("#ec3d3c"), fo = flat("#f07a24"), fy = flat("#ffcb3d");

function build(t, S) {
  const f = t;
  const go = f < 8 ? 0 : f < 20 ? ease(f, 8, 20) : f < 30 ? 1 : 1 - ease(f, 30, 42);
  const bricks = (u, z, m, dk) => {
    const row = Math.floor((z + 60) / 4), v = ((u + (row % 2) * 4 + 80) % 8);
    return ((z + 60) % 4) < 0.9 || v < 0.9 ? dk : m;
  };
  // れんがの土台
  S.box(-10, 0, -1, 12, 13.5, 7, brick, (lx, ly, lz, nx) => bricks(Math.abs(nx) > 0.5 ? ly : lx, lz, brick, brickD));
  S.box(-9.5, 0, 7, 13, 14.5, 1.2, stone);
  // 石窯（右手前が開いた口）
  const wall = (lx, ly, lz, nx) => bricks(Math.abs(nx) > 0.5 ? ly : lx, lz, stone, mortar);
  S.box(-20.5, 0, 17, 2, 13, 9, soot, () => soot);
  for (const s of [-1, 1]) S.box(-11, s * 11.5, 16, 11, 2.5, 8, stone, (lx, ly, lz, nx, ny, nz) => (ny * s < -0.5 ? ember : wall(lx, ly, lz, nx)));
  S.xpr(-22, 0, [[-14, 24], [14, 24], [12.5, 28], [8, 32], [0, 34], [-8, 32], [-12.5, 28]], stone, (lx, ly, lz, nx) => {
    if (nx > 0.7) {
      const r = Math.hypot(ly, (lz - 22) * 1.2);
      if (r < 11.5) return soot;
      return Math.floor((Math.atan2(lz - 22, ly) + 4) * 5) % 2 ? brick : brickD;
    }
    return bricks(lx + Math.abs(ly) * 0.3, lz, stone, mortar);
  });
  // 炎
  for (let k = 0; k < 5; k++) {
    const y = -8 + k * 4, h = 6 + 3 * Math.sin(f * TAU / 8 + k * 2.1);
    S.cyl(-16, y, 8, 8 + h, 2.6, 0.3, fr);
    S.cyl(-14.6, y, 8, 8 + h * 0.62, 1.9, 0.2, fo);
    S.ball([-13.6, y, 9], 1.2, fy);
  }
  S.cyl(-14, -6, 29, 36, 3, 3, brick, (lx, ly, lz) => (lz % 3 < 0.8 ? brickD : brick));
  S.cyl(-14, -6, 36, 38, 3.9, 3.9, mortar);
  // べらとピザ
  const x = 12 - 16 * go, z = 10;
  S.chain([[x + 8, 0, z], [x + 20, 3 - 3 * go, z - 2 * (1 - go)]], 1.6, 1.6, wood, null, 0.9);
  S.ball([x + 20.5, 3 - 3 * go, z - 2 * (1 - go)], 2.4, wood);
  S.zpr(z - 1, z + 0.6, circle(x, 0, 10.5, 10.5, 12), board);
  S.cyl(x, 0, z + 0.6, z + 2.8, 8.8, 8.8, crust, (lx, ly, lz, nx, ny, nz) => {
    const r = Math.hypot(lx - x, ly);
    if (nz < 0.6 || r > 6.8) return crust;
    return hash(lx - x + 30, ly + 30) < 22 ? cheeseHi : cheese;
  });
  for (const [a, b] of [[-4, -1], [0, 4], [3.5, -2.5], [-1, -4.5], [4, 2.5]]) S.ell(x + a, b, z + 3, 1.8, 1.8, 0.8, salami);
  for (const [a, b] of [[-1, 0.5], [-4.5, 3], [1, -1.5]]) S.ell(x + a, b, z + 3.2, 1.1, 0.8, 0.7, basil);
  if (go > 0.6) {
    for (let k = -6; k <= 6; k += 3) { const [sx, sy] = S.at([x + 2, k, z + 7 + ((k + f + 9) % 3)]); S.px(sx, sy, C("#ffa53c")); S.px(sx, sy - 1, C("#ffcb3d")); }
  } else {
    for (let k = 0; k < 2; k++) {
      const u = (f + k * 6) % 12;
      const [sx, sy] = S.at([x - 3 + k * 6, 3 - k * 6, z + 6 + u]);
      const d = Math.sin(u * 0.8);
      S.px(sx + d, sy, C("#fffaf2")); S.px(sx + d, sy - 1, C("#d5cbd2"));
    }
  }
  for (let k = 0; k < 4; k++) {
    const u = (f + k * 6) % 24;
    const [sx, sy] = S.at([-14, -6, 40 + u * 0.2]);
    S.px(sx + Math.sin(u * 0.5 + k) * 2, sy, C(u < 12 ? "#d5cbd2" : "#a99bb0"));
    const v = (f + k * 6) % 12;
    const [a, b] = S.at([-6, -6 + k * 4, 14 + v]);
    S.px(a, b, C(v < 6 ? "#ffcb3d" : "#ec3d3c"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return pizza_peel_iso;
},
function(){
const crepe_maker_iso = (() => {
  // 丸いクレープ焼き器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 50;
const body = ramp("#bcc6d8"), bodyD = ramp("#6d7590"), plate = ramp("#2b2438", 0.5), plateHi = ramp("#463e58", 0.5), knob = ramp("#d02432");
const batter = ramp("#f8dc98", 0.35), batterHi = ramp("#fff09a", 0.35), brown1 = ramp("#e8a85a", 0.4), brown2 = ramp("#b86a34"), wood = ramp("#b06c36"), woodHi = ramp("#e8a85a");
const ledA = flat("#ff6a58"), ledB = flat("#ec3d3c"), ledG = flat("#74c84c");

function build(t, S) {
  const f = t;
  const spin = ease(f, 6, 30);
  const R = f < 6 ? 7.5 : 7.5 + 11.5 * spin;
  const cook = ease(f, 28, 42);
  for (const [x, y] of [[16, 6], [6, 16], [-14, 10], [10, -14]]) S.cyl(x, y, -9, -5, 3, 3, bodyD);
  S.cyl(0, 0, -6, 6, 22, 24, body, (lx, ly, lz) => (lz < -3.4 || (lz > 2.6 && lz < 3.8) ? bodyD : body));
  // 操作つまみとランプ
  const at = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
  S.ball(at(Math.PI / 4, 22.6, -0.5), 3.4, knob);
  S.wire(at(Math.PI / 4, 26, -0.5), at(Math.PI / 4, 26, 2), WHITE);
  S.ball(at(Math.PI / 4 + 0.55, 23, -0.5), 1.6, f % 12 < 6 ? ledA : ledB);
  S.ball(at(Math.PI / 4 - 0.55, 23, -0.5), 1.6, ledG);
  S.cyl(0, 0, 6, 9, 23, 23, plate, (lx, ly, lz, nx, ny, nz) => {
    const r = Math.hypot(lx, ly);
    if (nz < 0.6) return plateHi;
    return r > 21.4 ? plateHi : (lx - ly) * 0.3 + (lx + ly) < -18 ? plateHi : plate;
  });
  S.cyl(0, 0, 9, 10.2, R, R, batter, (lx, ly, lz, nx, ny, nz) => {
    const d = Math.hypot(lx, ly) / R;
    if (nz < 0.6 || d > 0.84) return cook > 0.6 ? brown2 : cook > 0.25 ? brown1 : batter;
    if (cook > 0.7 && d > 0.66) return brown1;
    if (cook > 0.4 && hash(lx / 2 + 30, ly / 2 + 30) < 16) return brown1;
    return lx + ly < -6 && cook < 0.3 ? batterHi : batter;
  });
  // 木のとんぼ
  const a = spin * TAU * 3 + 0.6;
  const up = f < 32 ? 0 : f < 40 ? ease(f, 32, 38) : 1 - ease(f, 42, 47);
  const rr = Math.max(8, R - 2) * (1 - up);
  const end = [Math.cos(a) * rr, Math.sin(a) * rr, 11.6 + up * 10];
  const mid = [up * 3, -up * 3, 12 + up * 12];
  S.chain([mid, end], 1.5, 1.5, woodHi, null, 0.9);
  S.chain([mid, [mid[0] + 2, mid[1] - 7, mid[2] + 12]], 1.6, 2.2, wood, null, 0.9);
  if (f >= 6 && f < 30) {
    for (let k = 1; k < 8; k++) {
      const u = a - k * 0.2;
      S.dot([Math.cos(u) * (R - 1.5), Math.sin(u) * (R - 1.5), 11], WHITE);
    }
  }
  if (cook >= 0.1 || f >= 28) {
    for (let k = 0; k < 3; k++) {
      const u = (f + k * 8) % 24;
      for (let s = 0; s < 6; s++) {
        const [x, y] = S.at([-12 + k * 9, 4 - k * 9, 14 + u * 0.8 + s]);
        S.px(x + Math.sin((s + u) * 0.6) * 1.8, y, C(s < 3 ? "#e4ebf5" : "#bcc6d8"));
      }
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return crepe_maker_iso;
},
function(){
const scratch_art_iso = (() => {
  // 削り絵の黒い画用紙　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 42;
const sheet = ramp("#241c30", 0.5), sheetHi = ramp("#3a3048", 0.5), edge = ramp("#d5cbd2", 0.35), wood = ramp("#c47a3c"), tipW = ramp("#f8d492", 0.4), point = flat("#4a2418");
const rainbow = ["#ff6a58", "#ffa53c", "#ffcb3d", "#74c84c", "#57b4ee", "#9c62c4", "#ff9a9a"].map(flat);
// 絵の経路（横 dx・縦 dy）を一度だけ作り、紙の上の座標に写す
const path = [];
{
  for (let i = 0; i <= 150; i++) { const a = i / 150 * TAU, r = 6 + 11 * Math.abs(Math.sin(a * 3)); path.push([Math.cos(a) * r, Math.sin(a) * r - 5]); }
  for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; path.push([Math.cos(a) * 3.5, Math.sin(a) * 3.5 - 5]); }
  for (let i = 0; i <= 26; i++) path.push([Math.sin(i / 26 * 3) * 3, 12 + i * 0.36]);
  for (let i = 0; i <= 24; i++) { const u = i / 24; path.push([2 + 12 * u, 19 - 7 * u - Math.sin(u * Math.PI) * 4]); }
  for (let i = 0; i <= 24; i++) { const u = 1 - i / 24; path.push([2 + 12 * u, 19 - 7 * u + Math.sin(u * Math.PI) * 3]); }
}
const toPaper = ([dx, dy]) => [(dx + dy) * 0.56, (dy - dx) * 0.56];
const paper = path.map(toPaper);
const G = 56, H = G / 2;
const order = new Int16Array(G * G).fill(-1), hue = new Uint8Array(G * G);
paper.forEach(([x, y], i) => {
  const k = ((Math.floor((path[i][0] + path[i][1] * 0.6) / 6) % 7) + 7) % 7;
  for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
    if (u && v) continue;
    const j = (Math.round(y) + v + H) * G + Math.round(x) + u + H;
    if (order[j] < 0) { order[j] = i; hue[j] = k; }
  }
});

function build(t, S) {
  const f = (t + 35) % 48;
  const prog = f < 36 ? f / 36 : 1;
  const n = Math.max(2, Math.floor(paper.length * prog));
  const erase = f < 43 ? 0 : (f - 42) / 6;
  S.box(1, 1, -5, 17, 17, 1.5, edge);
  S.box(0, 0, -1.5, 17, 17, 2, sheet, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.5) return sheetHi;
    const j = (Math.round(ly) + H) * G + Math.round(lx) + H;
    const i = order[j];
    if (i >= 0 && i < n && hash(i >> 2, 7) >= erase * 97) return rainbow[hue[j]];
    return hash(lx + 40, ly + 40) < 6 || lx + ly < -24 ? sheetHi : sheet;
  });
  let [tx, ty] = paper[n - 1];
  const away = f < 36 ? 0 : f < 43 ? ease(f, 36, 41) : 1 - ease(f, 43, 47);
  if (f >= 43) [tx, ty] = paper[0];
  tx += away * 8; ty += away * 2;
  const z = 0.6 + away * 5;
  // 木の細筆
  const P = k => [tx + k * 0.3, ty - k * 0.5, z + k];
  S.ball(P(0.6), 0.9, point);
  S.chain([P(1.2), P(6)], 1, 2.4, tipW, null, 0.7);
  S.chain([P(6), P(19)], 2.4, 2.4, wood, null, 1);
  S.ball(P(19.5), 2.2, tipW);
  if (f >= 34 && f < 43) {
    const [a, b] = S.at([...toPaper([0, -5]), 1]);
    S.px(a, b, WHITE); S.spark(a, b, 2, C("#fff09a"));
    S.spark(14, 22, f % 4 < 2 ? 3 : 2, C("#fff09a")); S.spark(66, 52, f % 4 < 2 ? 2 : 3, C("#fff09a"));
  }
  if (f < 36) {
    const [a, b] = S.at([tx, ty, 1]);
    for (let k = 0; k < 7; k++) {
      const u = (f + k * 2) % 9, s = k % 2 ? 1 : -1;
      const x = a + s * (2 + u * (0.7 + k * 0.12)), y = b - 2 + u * u * 0.14 - u * 0.6;
      S.px(x, y, C(k % 3 ? "#8b95ad" : "#d5cbd2")); S.px(x + 1, y, C("#463e58"));
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return scratch_art_iso;
},
function(){
const tower_parking_iso = (() => {
  // 機械式の立体駐車塔　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 59;
const conc = ramp("#a9aec4"), red = ramp("#d02432"), steel = ramp("#8b95ad"), shutter = ramp("#d5cbd2", 0.4), stripe = ramp("#ffcb3d"), dark = ramp("#2b2438", 0.4), glass = ramp("#57b4ee");
const paints = ["#ec3d3c", "#3280c8", "#ffcb3d", "#3f9c45", "#9c62c4", "#f07a24"].map(h => ramp(h));
const lampOn = flat("#fff09a"), lampOff = flat("#ffcb3d"), go = flat("#74c84c"), stop = flat("#ff6a58");

function build(t, S) {
  const f = t;
  S.box(0, 0, -1.8, 14, 9.5, 1.2, conc);
  // 鉄骨の4本柱と筋かい
  for (const x of [-13, 13]) for (const y of [-8, 8]) S.box(x, y, 20, 1.3, 1.3, 21, red);
  for (let z = 13; z < 35; z += 11) {
    S.wire([-13, -8, z], [13, -8, z + 11], C("#5d6580"));
    S.wire([13, -8, z], [-13, -8, z + 11], C("#5d6580"));
    S.wire([-13, -8, z], [-13, 8, z + 11], C("#8b95ad"));
    for (const x of [-13, 13]) S.wire([x, -8, z], [x, 8, z], C("#8b95ad"));
  }
  S.box(0, 0, 41.2, 14, 9, 1, red);
  S.xpr(-14, 14, [[-9, 41.8], [9, 41.8], [0, 45]], red, (lx, ly, lz, nx) => (lz < 43 ? shutter : red));
  S.ball([11, 7, 44.4], 1.7, f % 12 < 6 ? lampOn : lampOff);
  // 棚は観覧車のように巡る
  const H = 15, P = 2 * H + 26;
  for (let k = 0; k < 6; k++) {
    const raw = k * P / 6 + f * P / 6 / 48, s = raw % P;
    const col = paints[(((k - Math.floor(raw / P)) % 6) + 6) % 6];
    let x, z;
    if (s < H) { x = -6; z = 16 + s; }
    else if (s < H + 13) { const a = Math.PI - (s - H) / 13 * Math.PI; x = Math.cos(a) * 6; z = 16 + H + Math.sin(a) * 3; }
    else if (s < 2 * H + 13) { x = 6; z = 16 + H - (s - H - 13); }
    else { const a = -(s - 2 * H - 13) / 13 * Math.PI; x = Math.cos(a) * 6; z = 16 + Math.sin(a) * 3; }
    S.box(x, 0, z - 0.4, 4.9, 7.4, 0.7, steel);
    for (const y of [-3.8, 3.8]) S.box(x, y, z + 1, 4, 1.3, 1, dark);
    S.box(x, 0, z + 2.4, 3.8, 6, 1.6, col);
    S.box(x, -0.8, z + 5.2, 3.2, 3.4, 1.4, col, (lx, ly, lz, nx, ny, nz) => (nz < 0.5 ? glass : col));
    for (const dx of [-2.2, 2.2]) S.box(x + dx, 6.2, z + 2.6, 0.8, 0.5, 0.7, lampOn);
  }
  // 下の扉
  const open = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 34 ? 1 : 1 - ease(f, 34, 44);
  S.box(0, -7, 5.5, 12, 0.8, 6.5, dark);
  for (const x of [-10.5, 10.5]) S.box(x, 7.6, 5.5, 2, 1, 6.5, conc);
  if (open > 0.5) {
    S.box(0, 4, 2, 4, 6, 1.6, paints[2]);
    S.box(0, 3, 4.6, 3.4, 3, 1.2, paints[2], (lx, ly, lz, nx, ny, nz) => (nz < 0.5 ? glass : paints[2]));
    for (const x of [-2.6, 2.6]) S.box(x, 9, 2, 0.8, 0.4, 0.7, lampOn);
  }
  const h = 11 * (1 - open * 0.92);
  S.box(0, 8.4, 12 - h / 2, 8.5, 0.7, h / 2, shutter, (lx, ly, lz) => (lz < 12 - h + 1.2 ? (((lx + lz + 40) % 5) < 2.5 ? stripe : dark) : (12 - lz) % 3 < 0.9 ? steel : shutter));
  S.box(0, 8, 12.6, 12.5, 1.6, 1.2, red);
  S.ball([13.5, 10, 8], 1.6, open > 0.5 ? go : stop);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return tower_parking_iso;
},
function(){
const chicken_leg_hut_iso = (() => {
  // 鶏脚で歩く魔女の小屋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 56;
const logA = ramp("#b06c36"), logB = ramp("#7c4228"), logEnd = ramp("#e8a85a"), roof = ramp("#6a3a94"), roofD = ramp("#3c2058"), chim = ramp("#8b95ad"), chimD = ramp("#5d6580");
const leg = ramp("#f2b23a", 0.5), legD = ramp("#cf7a1e"), claw = ramp("#fff0d0", 0.35), thigh = ramp("#9c5430");
const frame = ramp("#4a2418", 0.4), eye = flat("#ffcb3d"), eyeHi = flat("#fff09a"), pupil = flat("#2a1420"), maw = flat("#241020"), tooth = flat("#fffaf2"), tongue = flat("#d02432"), smoke = ramp("#d5cbd2", 0.35);

function build(t, S) {
  const f = t, ph = f * TAU / 24;
  const liftL = Math.max(0, Math.sin(ph)) * 6, liftR = Math.max(0, -Math.sin(ph)) * 6;
  // 正面の向き：左手前と右手前を行き来する
  const turn = f < 22 ? 0 : f < 27 ? ease(f, 22, 27) : f < 45 ? 1 : f < 47 ? 1 - ease(f, 45, 48) * 0.5 : 0.5 - 0.25 * (f - 46);
  const a = (1 - Math.max(0, Math.min(1, turn))) * Math.PI / 2;
  const fx = Math.cos(a), fy = Math.sin(a);
  const bob = (liftL > 4 || liftR > 4) ? 1 : 0;
  const tilt = liftL > 2.5 ? 0.06 : liftR > 2.5 ? -0.06 : 0;
  // 脚（左右は正面の向きに直交）
  for (const [s, lift] of [[-1, liftL], [1, liftR]]) {
    const hx = -fy * s * 8, hy = fx * s * 8;
    const foot = [hx, hy, -6 + lift], knee = [hx - fx * 4, hy - fy * 4, 2 + lift * 0.5];
    S.chain([[hx, hy, 10 + bob], knee], 3.8, 2.4, thigh, null, 1.2);
    S.chain([knee, foot], 2.3, 2, leg, (lx, ly, lz) => (((lz + 40) % 3) < 0.9 ? legD : leg), 0.9);
    for (const d of [-0.75, 0, 0.75]) {
      const c = Math.cos(a + d), n = Math.sin(a + d);
      const toe = [foot[0] + c * 6.2, foot[1] + n * 6.2, -7 + lift];
      S.chain([foot, toe], 1.9, 1.3, leg, null, 0.8);
      S.ball([toe[0] + c * 1.4, toe[1] + n * 1.4, toe[2] - 0.4], 0.9, claw);
    }
    if (lift === 0 && ((s < 0 && f % 24 >= 12 && f % 24 < 16) || (s > 0 && f % 24 < 4))) {
      for (const d of [-1.3, 1.3]) {
        const [x, y] = S.at([foot[0] + Math.cos(a + d) * 11, foot[1] + Math.sin(a + d) * 11, -6]);
        S.px(x, y, C("#d5cbd2")); S.px(x + Math.sign(d), y - 2, C("#a99bb0"));
      }
    }
  }
  // 小屋本体（+x を正面として組み、回して傾ける）
  const c = Math.cos(a), s = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
  const M = [c, -s * ct, s * st, s, c * ct, -c * st, 0, st, ct];
  S.xf(M, [0, 0, 12]);
  const Z = 10 + bob;
  S.box(0, 0, Z + 8, 11, 12, 8, logA, (lx, ly, lz) => {
    const u = (lz - Z + 40) % 4.5;
    return u < 0.9 ? logB : logA;
  });
  for (const x of [-11, 11]) for (const y of [-12, 12]) for (let k = 0; k < 4; k++) S.ball([x, y, Z + 2 + k * 4], 2.1, logEnd);
  S.xpr(-13.5, 13.5, [[-14.5, Z + 15], [14.5, Z + 15], [0, Z + 26]], roof, (lx, ly, lz, nx) => {
    if (nx > 0.7) return Math.abs(ly) < (Z + 23 - lz) * 0.95 ? logB : roofD;
    const row = Math.floor((lz + 40 - Z) / 3);
    return ((lz + 40 - Z) % 3) < 0.8 || ((lx + (row % 2) * 2.5 + 40) % 5) < 0.8 ? roofD : roof;
  });
  S.box(-4, -6, Z + 23, 2.6, 2.6, 5, chim, (lx, ly, lz) => (lz % 3 < 0.8 ? chimD : chim));
  S.box(-4, -6, Z + 28.5, 3.4, 3.4, 1, chimD);
  // 目のように光る窓と口
  const blink = f % 24 >= 18 && f % 24 < 20;
  for (const s2 of [-1, 1]) {
    S.box(11.4, s2 * 6, Z + 11, 0.7, 4, 3.8, frame);
    if (blink) S.box(12.2, s2 * 6, Z + 11, 0.3, 3, 0.6, eye);
    else {
      S.box(12.2, s2 * 6, Z + 11, 0.3, 3, 2.8, f % 8 < 4 ? eye : eyeHi);
      S.box(12.7, s2 * 5.6, Z + 10.6, 0.3, 0.8, 2.2, pupil);
    }
  }
  S.box(11.6, 0, Z + 3.6, 0.6, 4.6, 3.2, maw);
  for (const y of [-3, 0, 3]) S.box(12.4, y, Z + 6, 0.3, 0.8, 1, tooth);
  S.box(12.4, 0, Z + 1.6, 0.3, 2, 1, tongue);
  const top = S.at([-4, -6, Z + 31]);
  S.xf();
  for (let k = 0; k < 3; k++) {
    const u = (f + k * 8) % 24;
    const x = top[0] + u * 0.4, y = top[1] - Math.min(u, 9) * 0.5;
    const r = u < 14 ? 1 + (u > 6) : 1;
    for (let v = -r; v <= r; v++) for (let w = -r; w <= r; w++) if (v * v + w * w <= r * r) S.px(x + w, y + v, C("#d5cbd2"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return chicken_leg_hut_iso;
},
function(){
const ground_marshaller_iso = (() => {
  // 機体を導く誘導員　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 61;
const tarmac = ramp("#5d6580", 0.45), mark = ramp("#ffcb3d", 0.4), pants = ramp("#24528c"), boot = ramp("#2b2438", 0.45), vest = ramp("#f07a24", 0.45), refl = ramp("#e4ebf5", 0.3), shirt = ramp("#3280c8");
const skin = ramp("#f0b480", 0.4), helmet = ramp("#2f64a0"), muff = ramp("#d02432"), band = ramp("#8b95ad"), glove = ramp("#8b95ad"), baton = ramp("#ffa53c", 0.35), batonHi = ramp("#fff09a", 0.3);
const eyeK = C("#251728"), blush = C("#ff9a9a"), mouth = C("#a3162a");

function build(t, S) {
  const f = t, k = (1 - Math.cos(f * TAU / 24)) / 2;
  const bob = k;
  S.zpr(-3, -0.5, circle(0, 0, 14, 14, 8, TAU / 16), tarmac, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 && Math.abs(lx - 7) < 1.6 ? mark : tarmac));
  for (const s of [-1, 1]) {
    S.chain([[s * 3.6, 0, 3], [s * 3.2, 0, 14 + bob]], 2.9, 3.2, pants, null, 1.3);
    S.ell(s * 4.2, 1.6, 1.4, 3.2, 4, 2.4, boot);
  }
  // 反射ベストの胴（左手前が正面）
  S.zpr(13 + bob, 27 + bob, [[-7, -4], [-5, -5], [5, -5], [7, -4], [7, 3], [4.5, 5], [-4.5, 5], [-7, 3]], vest, (lx, ly, lz) => {
    const h = lz - 13 - bob;
    if (h < 1.6) return boot;
    if (h > 3 && h < 5.4) return refl;
    if (ly > 3.5 && h > 10 && Math.abs(lx) < (h - 10) * 0.8) return shirt;
    if (Math.abs(Math.abs(lx) - 4) < 1) return refl;
    return vest;
  });
  const hz = 34 + bob;
  S.ball([0, 0, hz], 7, skin);
  // 帽子
  S.ell(-0.4, -0.6, hz + 2.6, 7.6, 7.6, 6.4, helmet, (lx, ly, lz) => (lz < hz + 2 + Math.max(0, ly) * 0.34 ? null : lz < hz + 3.4 + Math.max(0, ly) * 0.34 ? band : helmet));
  S.chain([[-7.6, 0, hz + 1], [-5, 0, hz + 8], [0, 0, hz + 10.4], [5, 0, hz + 8], [7.6, 0, hz + 1]], 1.1, 1.1, band, null, 0.8);
  for (const s of [-1, 1]) S.ell(s * 7.4, 0.4, hz - 0.6, 2.2, 3.2, 3.8, muff);
  // 顔
  const blink = f >= 40 && f < 42;
  for (const s of [-1, 1]) {
    const [x, y] = S.at([s * 2.8, 6.6, hz - 0.2]);
    if (blink) { S.px(x, y, eyeK); S.px(x + 1, y, eyeK); }
    else { for (let i = 0; i < 2; i++) for (let j = -1; j < 2; j++) S.px(x + i, y + j, eyeK); S.px(x, y - 1, WHITE); }
    const [u, v] = S.at([s * 4.4, 5.6, hz - 2.8]);
    S.px(u, v, blush); S.px(u + 1, v, blush);
  }
  const [mx, my] = S.at([0, 6.6, hz - 3.6]);
  S.px(mx - 1, my, mouth); S.px(mx, my, mouth); S.px(mx + 1, my, mouth);
  // 腕と光る棒
  for (const s of [-1, 1]) {
    const ang = -0.15 + 1.45 * k;
    const sh = [s * 7.6, 0, 25 + bob];
    const el = [sh[0] + s * 6 * Math.cos(ang * 0.6 - 0.2), 1, sh[2] + 7 * Math.sin(ang * 0.6 - 0.2) - 2];
    const hand = [el[0] + s * 3 * Math.cos(ang + 0.2), 2, el[2] + 7 * Math.sin(ang + 0.2)];
    const wa = ang + 0.75 * k + 0.1;
    const wand = [hand[0] + s * Math.cos(wa) * 11, 3, hand[2] + Math.sin(wa) * 14];
    S.chain([sh, el, hand], 2.7, 2.2, shirt, null, 1);
    S.ball(el, 2.8, refl);
    S.ball(hand, 2.6, glove);
    S.chain([hand, wand], 1.9, 1.9, baton, null, 0.8);
    S.chain([[hand[0] + (wand[0] - hand[0]) * 0.35, 4, hand[2] + (wand[2] - hand[2]) * 0.35], [wand[0], 4, wand[2]]], 1.2, 1.2, batonHi, null, 0.8);
    const [x, y] = S.at(wand);
    const d = f % 4 < 2 ? 3 : 4;
    for (const [ox, oy] of [[s * d, 0], [0, -d], [s * 3, -3]]) S.px(x + ox, y + oy, C("#ffcb3d"));
  }
  if (k > 0.92) S.spark(40, 6, 2, C("#ffcb3d"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ground_marshaller_iso;
},
function(){
const unicorn_horn_iso = (() => {
  // 螺旋の一角獣の角　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 57;
const ivory = ramp("#ece6ee", 0.4), groove = ramp("#b0a2bc", 0.42), disc = ramp("#a9b1c8"), discHi = ramp("#dfe4f2", 0.4), gem = ramp("#57b4ee"), puff = ramp("#e4dcea", 0.36);
const glowHex = ["#ff9a9a", "#fff09a", "#bdea78", "#b4e8ff", "#cfa0ee"];
const glow = glowHex.map(h => ramp(h, 0.3));

function build(t, S) {
  const f = t;
  S.cyl(0, 0, -5, 0, 19, 18, disc, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? (Math.abs(Math.hypot(lx, ly) - 13) < 1 ? disc : discHi) : disc));
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * TAU + 0.35;
    S.ball([Math.cos(a) * 18.4, Math.sin(a) * 18.4, -2.4], 2, gem);
  }
  // ねじれた角（少し右へ傾ける）
  const Z0 = 1, Z1 = 46, lean = 4;
  const center = z => { const k = (z - Z0) / (Z1 - Z0) * lean; return [k * 0.7, -k * 0.7]; };
  const seg = 17;
  for (let i = 0; i < seg; i++) {
    const za = Z0 + i * (Z1 - Z0) / seg, zb = za + (Z1 - Z0) / seg;
    const r0 = 9.6 * (1 - i / seg) + 0.8, r1 = 9.6 * (1 - (i + 1) / seg) + 0.6;
    const [x, y] = center((za + zb) / 2);
    S.cyl(x, y, za, zb + 0.4, r0, r1, ivory, (lx, ly, lz) => {
      const a = Math.atan2(ly - y, lx - x);
      const g = (((lz + a * 8 / TAU * 2) % 8) + 8) % 8;
      const up = (((lz - f * 40 / 48) % 40) + 40) % 40;
      const lit = up < 12;
      const hue = glow[(Math.floor(lz / 5) + Math.floor(f / 4)) % 5];
      if (g < 1.5) return lit ? hue : groove;
      if (lit && g < 3.4) return hue;
      return ivory;
    });
  }
  for (const [x, y, r, o] of [[14, 2, 5.4, 0], [10, 11, 4.6, 1], [1, 14, 5, 2], [-10, 11, 4.2, 3], [11, -10, 4.4, 4]]) {
    S.ball([x, y, 2.5 + Math.sin(f * TAU / 24 + o) * 0.9], r, puff);
  }
  // 角のまわりを巻き上がる光の粒
  for (let k = 0; k < 8; k++) {
    const u = ((f + k * 6) % 48) / 48;
    const a = u * TAU * 2 + k * 0.8;
    const z = 6 + u * 38, r = 15 - 9 * u;
    const [cx, cy] = center(z);
    const p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
    const c = C(glowHex[k % 5]);
    S.wire(p, [p[0] + 1, p[1] - 1, p[2]], c, 2);
  }
  const [tx, ty] = S.at([...center(Z1), Z1 + 1]);
  if (f % 24 < 12) S.spark(tx, ty, f % 6 < 3 ? 4 : 2, C("#fff09a"));
  else S.spark(tx, ty, 2, C("#cfa0ee"));
  S.spark(16, 26, (f + 6) % 24 < 12 ? 3 : 1, C("#cfa0ee"));
  S.spark(64, 37, (f + 18) % 24 < 12 ? 3 : 1, C("#b4e8ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return unicorn_horn_iso;
}
]);
