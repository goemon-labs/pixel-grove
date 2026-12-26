window.pixelBatch("5881-iso",[
function(){
const sfogliatella_iso = (() => {
  // 貝殻形のスフォリアテッラ　12fps・48コマ（アイソメトリック立体）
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

const OX = 38, OY = 45;
const crust = ramp("#dc9446"), crustHi = ramp("#f4c87a"), crustD = ramp("#9c5028"), sugar = ramp("#fffaf2", 0.3);
const cream = ramp("#fdf0d0", 0.35), creamD = ramp("#f0d89c", 0.35);

function build(t, S) {
  const f = t;
  const open = f < 12 ? 0 : f < 18 ? ease(f, 12, 18) : f < 38 ? 1 : 1 - ease(f, 38, 46);
  const gap = 2.8 * open, squash = f >= 6 && f < 12 ? 0.5 : 0;
  // 尖った根元（左手前）から右奥へ、盛り上がった層の弧が扇形に重なる。side=-1が左半分、+1が右半分
  const ay = 18;
  // [根元からの距離, 弧の高さ, 広がりの半角, 太さ]
  const rings = [[5, 3, 0.62, 2.8], [10.5, 5.5, 0.74, 3], [16, 8, 0.82, 3.1], [21.5, 10, 0.86, 3.1], [27, 10.5, 0.84, 3.1], [32, 8, 0.74, 3], [36, 4, 0.56, 2.8]];
  const half = side => {
    const ox = side * gap * 1.7;
    rings.forEach(([R, H, A, w], k) => {
      const n = Math.max(3, Math.round(R * A / 2));
      for (let i = 0; i <= n; i++) {
        const th = side * (i + 0.15) / (n + 0.15) * A;
        const x = ox + Math.sin(th) * R, y = ay - Math.cos(th) * R;
        const h = (H - squash * H * 0.12) * (0.4 + 0.6 * Math.cos(th / A * 1.35));
        const rz = h * 0.55 + 1.6;
        S.ell(x, y, h * 0.5, w, w, rz, crust, (lx, ly, lz) => {
          const u = lx - ox, v = ay - ly, a = Math.atan2(u, v);
          if (lz > h * 0.5 + rz * 0.55) return hash(u * 1.1 + 50, v * 1.1 + 50) < (k > 1 && k < 5 ? 22 : 8) ? sugar : crustHi;
          if (Math.abs(Math.sin(a * 11)) < 0.2) return crustD;
          return lz < h * 0.5 - rz * 0.3 ? crustD : crust;
        });
      }
    });
  };
  half(-1);
  half(1);
  S.ball([0, ay - 1, 1.6], 2.4, crustD);
  if (open > 0.05) {
    for (const [d, r, z] of [[10, 2.8, 3], [16, 4, 5], [22, 4.8, 6], [28, 4.6, 5], [33, 3.4, 3]]) {
      const w = Math.min(r, 0.8 + gap * 1.2);
      S.ell(0, ay - d, z, w, r, r * 1.05, cream, (lx, ly, lz) => (Math.sin(lz * 1.6 + ly) > 0.6 ? creamD : cream));
    }
  }
  if (f >= 14 && f < 28) {
    const u = f - 14;
    for (let k = 0; k < 6; k++) {
      const s = k % 2 ? 1 : -1;
      const x = 40 + s * (6 + u * (0.6 + k * 0.2)), y = 25 - u * (1.4 - k * 0.15) + u * u * 0.14;
      S.px(x, y, C("#e8a85a")); S.px(x + 1, y, C("#9c5028"));
    }
  }
  if (f >= 18 && f < 36) S.spark(40, 16, f % 6 < 3 ? 3 : 1, C("#fff09a"));
  if (f < 12 || f >= 46) S.spark(14, 24, f % 8 < 4 ? 2 : 1, C("#fff09a"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return sfogliatella_iso;
},
function(){
const mitochondrion_iso = (() => {
  // 細胞のミトコンドリア　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 46;
const skin = ramp("#d8601e"), skinD = ramp("#a84018"), floor = ramp("#f8d492", 0.4), fold = ramp("#ffa53c"), foldD = ramp("#f07a24"), gold = ramp("#ffdc4d", 0.3);

function build(t, S) {
  const f = t, ph = f * TAU / 48;
  // 豆形の輪郭（長軸はx方向、片側をくぼませる）
  const bean = a => {
    const c = Math.cos(a), s = Math.sin(a);
    const dent = s > 0 ? 4.5 * Math.pow(s, 6) : 0;
    return [c * 21, s * (13.5 - dent) - c * c * 3 + 1.5];
  };
  const pts = [];
  for (let i = 0; i < 36; i++) pts.push(bean(i / 36 * TAU));
  const mottle = (lx, ly) => (hash(lx / 2 + 30, ly / 2 + 30) < 12 ? skinD : skin);
  S.zpr(-3, 2, [[-20, -4], [-14, -12], [0, -14], [0, 6.5], [-12, 8.5], [-20, 3]], floor);
  S.zpr(-3, 2, [[0, -14], [14, -12], [20, -4], [20, 3], [12, 8.5], [0, 6.5]], floor);
  for (let i = 0; i < 36; i += 1) S.ell(pts[i][0], pts[i][1], 0, 3.4, 3.4, 5, skin, mottle);
  // ひだ：左右の壁から交互にうねって伸びる
  for (let k = 0; k < 5; k++) {
    const x = -14 + k * 7, side = k % 2 ? 1 : -1;
    const y0 = side * (11.5 - Math.abs(x) * 0.2), y1 = -side * 3.5;
    const line = [];
    for (let s = 0; s <= 5; s++) {
      const u = s / 5;
      line.push([x + Math.sin(u * 5 + ph * 3 + k) * 2.6 * u, y0 + (y1 - y0) * u, 5]);
    }
    S.chain(line, 2.2, 1.9, fold, (lx, ly, lz) => (lz < 4.6 ? foldD : fold), 1.5);
  }
  const src = [[-16, -6, -1, -0.3], [-3, -12, -0.2, -1], [13, -9, 0.5, -0.9], [-12, 8, -0.7, 0.8], [6, 10, 0.2, 1], [18, 2, 1, 0.1]];
  src.forEach(([x, y, vx, vy], k) => {
    const u = (f + k * 8) % 24;
    if (u > 17) return;
    const d = Math.sin(Math.min(1, u / 17) * Math.PI / 2);
    const p = [x + vx * d * 6, y + vy * d * 6, 8 + d * 17 - (k % 2) * 3];
    S.ball(p, u < 4 ? 1.6 : u < 13 ? 2.4 : 1.2, gold);
    if (u >= 4 && u < 9) {
      const [sx, sy] = S.at(p);
      S.px(sx - 5, sy, C("#ffcb3d")); S.px(sx + 5, sy, C("#ffcb3d")); S.px(sx, sy - 5, C("#ffcb3d"));
    }
  });
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mitochondrion_iso;
},
function(){
const judge_wig_iso = (() => {
  // 法廷の巻き毛かつら　12fps・48コマ（アイソメトリック立体）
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
const hair = ramp("#e8e1e6", 0.4), hairD = ramp("#b9adc2", 0.4), wood = ramp("#c47a3c"), woodD = ramp("#9c5430");

function build(t, S) {
  const f = t, ph = f * TAU / 24;
  const b = k => 1.3 * Math.sin(ph - k * 0.9);
  // 木の台と頭型
  S.cyl(0, 0, -2, 2, 15, 14, wood, (lx, ly) => (Math.abs(Math.hypot(lx, ly) - 9) < 0.7 ? woodD : wood));
  S.cyl(0, 0, 2, 16, 4.5, 3.5, woodD);
  S.ell(1, 1, 25, 10.5, 10.5, 13, wood, (lx, ly, lz) => (Math.sin(lz * 1.1 + Math.sin(lx * 0.5) * 2) > 0.85 ? woodD : wood));
  const strand = (lx, ly, lz) => ((Math.atan2(ly, lx) * 7 + lz * 0.35 + 40) % 2 < 0.45 ? hairD : hair);
  // かつらの頭頂（顔は右手前を開ける）
  S.ell(-1.5, -1.5, 33 + b(0), 13.5, 13.5, 11, hair, (lx, ly, lz) => {
    const front = lx + ly;
    if (front > 9 && lz < 36 + b(0) - Math.abs(lx - ly) * 0.12) return null;
    return strand(lx, ly, lz);
  });
  const curl = (p, r) => S.ball(p, r, hair, (lx, ly, lz) => {
    const u = (lx - p[0]) - (ly - p[1]), v = (lx - p[0] + ly - p[1]) * 0.5 - (lz - p[2]);
    const d = Math.hypot(u, v), a = Math.atan2(v, u);
    return d < r * 1.1 && (((d - a * 0.42) % 2.1) + 2.1) % 2.1 < 0.7 ? hairD : hair;
  });
  // 横に段々と重なる巻き毛（正面=45度の向きは空ける）
  for (let row = 0; row < 4; row++) {
    const R = 13.5 + row * 1.2, z = 31 - row * 6.3 + b(row + 1);
    const n = 11 + (row % 2);
    for (let k = 0; k < n; k++) {
      const a = (k + (row % 2) * 0.5) / n * TAU + 0.15;
      let d = Math.abs(a - Math.PI / 4) % TAU;
      if (d > Math.PI) d = TAU - d;
      if (d < 0.85) continue;
      curl([Math.cos(a) * R - 1, Math.sin(a) * R - 1, z], 4.2 - row * 0.1);
    }
  }
  // 前髪の巻き毛
  for (let k = -2; k <= 2; k++) curl([6.6 - k * 3.4, 6.6 + k * 3.4, 37.5 - Math.abs(k) * 1.2 + b(1 + Math.abs(k % 2))], 3.3);
  S.wire([-9, 7, 44], [6, -8, 44], C("#b9adc2"));
  if (f % 24 < 8) S.spark(11, 16, f % 4 < 2 ? 3 : 1, C("#fff09a"));
  else if (f % 24 >= 12 && f % 24 < 20) S.spark(69, 22, f % 4 < 2 ? 3 : 1, C("#fff09a"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return judge_wig_iso;
},
function(){
const agarwood_iso = (() => {
  // 香る沈香の木片　12fps・48コマ（アイソメトリック立体）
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
const wood = ramp("#a8673a"), woodHi = ramp("#d4935a"), woodD = ramp("#733828"), resin = ramp("#2b1c2e", 0.4), resin2 = ramp("#4a2418");

function build(t, S) {
  const f = t, ph = f * TAU / 48;
  const grain = (lx, ly, lz, nx, ny, nz) => {
    const w = lz * 0.9 + ly * 0.35 + Math.sin(lx * 0.27) * 3.2 + Math.sin(ly * 0.5 + lx * 0.13) * 1.6;
    const u = ((w % 8) + 8) % 8;
    if (u < 1.5) return resin;
    if (u < 2.3) return resin2;
    if (hash(lx * 1.3 + 40, ly * 1.3 + lz * 3 + 40) < 4) return resin;
    if (nz > 0.55) return u > 6 ? wood : woodHi;
    return u > 6 ? woodD : wood;
  };
  // ごつごつした木塊（不規則な多角柱を重ねる）
  S.zpr(0, 9, [[-22, -4], [-15, -11], [5, -10], [21, -5], [23, 3], [11, 10], [-8, 11], [-20, 6]], wood, grain);
  S.zpr(9, 13, [[-18, -5], [-6, -9], [12, -7], [18, 1], [6, 7], [-14, 5]], wood, grain);
  S.xf([0.99, 0, -0.14, 0, 1, 0, 0.14, 0, 0.99], [-8, 0, 12]);
  S.zpr(13, 18, [[-16, -5], [-6, -7], [-2, -2], [-5, 4], [-14, 3]], wood, grain);
  S.xf([0.97, 0, 0.24, 0, 1, 0, -0.24, 0, 0.97], [8, 0, 12]);
  S.zpr(12, 16, [[2, -6], [13, -6], [16, 0], [7, 4], [1, 1]], wood, grain);
  S.xf();
  S.zpr(0, 5, [[9, 8], [17, 6], [18, 12], [11, 14]], woodD, grain);
  S.tri([-12, 0, 17], [-8, -4, 24], [-4, 1, 17], 4, wood, grain);
  // 紫の香りの線
  const wisp = (x0, y0, z0, h, k, amp) => {
    for (let s = 0; s <= h; s++) {
      const u = s / h;
      if ((s - f + 48 + k * 7) % 24 < 3 && s > 8) continue;
      const [sx, sy] = S.at([x0, y0, z0]);
      const x = sx + Math.sin(s * 0.28 - ph * 2 + k) * amp * u + u * 2, y = sy - s;
      S.px(x, y, C(u < 0.35 ? "#9c62c4" : "#cfa0ee"));
      if (u < 0.75) S.px(x + 1, y, C(u < 0.35 ? "#6a3a94" : "#9c62c4"));
      if (s > 4 && u < 0.4) S.px(x - 1, y, C("#cfa0ee"));
    }
  };
  wisp(-11, -1, 22, 24, 0, 4);
  wisp(0, -3, 15, 33, 2.2, 5);
  wisp(10, -3, 18, 23, 4.1, 4);
  if (f % 16 < 8) { const [x, y] = S.at([-6, 11, 7]); S.spark(x, y, 1 + (f % 4 < 2), C("#cfa0ee")); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return agarwood_iso;
},
function(){
const squid_boat_iso = (() => {
  // 集魚灯のイカ釣り船　12fps・48コマ（アイソメトリック立体）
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
const sea = ramp("#1c3560", 0.45), seaHi = ramp("#3280c8", 0.45), white = ramp("#efe7dd", 0.4), blue = ramp("#3280c8"), red = ramp("#c42a34");
const deck = ramp("#d4a066"), steel = ramp("#8b95ad"), dark = ramp("#3a3f55"), glass = ramp("#57b4ee");
const bulbOn = [C("#cf8d1e"), C("#ffcb3d"), C("#fff09a"), C("#fffbe0"), C("#ffffff")], bulbDim = ramp("#d8b060", 0.4);

function build(t, S) {
  const f = t, ph = f * TAU / 24, bob = Math.sin(ph) * 0.8;
  S.box(0, 0, -5, 20, 14, 3, sea, (lx, ly) => (Math.sin(lx * 0.6 - ph * 2 + ly * 0.9) > 0.78 ? seaHi : sea));
  // 船体（舳先は右手前）
  const hull = (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.7) return deck;
    const h = lz - bob;
    return h > 6 ? white : h > 3.5 ? blue : h > 2.6 ? white : red;
  };
  S.zpr(-2 + bob, 8 + bob, [[-18, -7], [8, -7], [8, 7], [-18, 7]], white, hull);
  S.zpr(-2 + bob, 9 + bob, [[8, -7], [22, 0], [8, 7]], white, hull);
  S.box(-12, 0, 13 + bob, 5, 5, 5, white, (lx, ly, lz, nx, ny, nz) => (nz < 0.5 && lz > 13 + bob && lz < 16.5 + bob && (Math.abs(nx) > 0.5 ? Math.abs(Math.abs(ly) - 2.4) < 1.7 : Math.abs(Math.abs(lx + 12) - 2.4) < 1.7) ? glass : white));
  S.box(-12, 0, 19 + bob, 6, 6, 1, red);
  // マストと電球の列
  S.box(-4, 0, 22 + bob, 1, 1, 14, steel);
  S.box(13, 0, 20 + bob, 0.8, 0.8, 12, steel);
  S.box(-17, 0, 26 + bob, 0.8, 0.8, 8, steel);
  const rows = [[31, -3], [24, 3]];
  rows.forEach(([z, y], row) => {
    S.wire([-17, y, z + 3 + bob], [15, y, z + 3 + bob], C("#3a3f55"));
    for (let k = 0; k < 5; k++) {
      const x = -13 + k * 6.5, on = (k + Math.floor(f / 4) + row) % 3;
      S.wire([x, y, z + 3 + bob], [x, y, z + bob], C("#5d6580"));
      S.ell(x, y, z - 1 + bob, 2.3, 2.3, 2.8, on ? bulbOn : bulbDim);
      if (on) {
        const [sx, sy] = S.at([x, y, z - 1 + bob]);
        if (row === 0) { S.px(sx, sy - 6, C("#fff09a")); }
        else { S.px(sx, sy + 6, C("#fff09a")); S.px(sx - 3, sy + 5, C("#ffcb3d")); S.px(sx + 3, sy + 5, C("#ffcb3d")); }
      }
    }
  });
  // 巻き上げ機
  const a = f * TAU / 12;
  S.box(4, 4, 10 + bob, 2.4, 2, 2.4, dark);
  S.ypr(5.5, 8.5, circle(4, 13.5 + bob, 5, 5, 12), steel, (lx, ly, lz, nx, ny) => {
    if (ny < 0.7) return steel;
    const u = lx - 4, v = lz - 13.5 - bob, r = Math.hypot(u, v);
    if (r < 1.4) return bulbDim;
    if (r > 3.5) return steel;
    const d = (((Math.atan2(v, u) - a) % (TAU / 3)) + TAU / 3) % (TAU / 3);
    return d < 0.55 ? white : dark;
  });
  S.wire([8, 8, 13 + bob], [11, 13, -1], C("#bcc6d8"));
  const flag = f % 8 < 4 ? 0 : 1;
  S.tri([-4, 0, 39 + bob], [-4, 0, 34 + bob], [4, -1 - flag, 36.5 + bob], 1, red);
  for (let k = 0; k < 6; k++) {
    const [x, y] = S.at([-16 + k * 7, 13, -2]);
    if ((f + k * 5) % 12 < 8) { S.px(x, y, C((f + k * 3) % 12 < 6 ? "#ffcb3d" : "#fff09a")); S.px(x + 1, y, C("#ffcb3d")); }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return squid_boat_iso;
},
function(){
const drive_in_theater_iso = (() => {
  // 車で観る野外映画場　12fps・48コマ（アイソメトリック立体）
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
const ground = ramp("#463e58", 0.45), line = ramp("#8b95ad"), frameC = ramp("#d5cbd2", 0.4), post1 = ramp("#733828"), dark = ramp("#2b2438", 0.4), glass = ramp("#2c4a78"), steel = ramp("#8b95ad");
const F = h => flat(h);
const sun = F("#fff09a"), sea = F("#6a3a94"), sky1 = F("#ff6a58"), sky2 = F("#f07a24"), sky3 = F("#ffa53c"), green = F("#256e3a"), green2 = F("#3f9c45"), b1 = F("#3280c8"), b2 = F("#57b4ee"), b3 = F("#b4e8ff"), navy = F("#16284f"), pur = F("#3c2058"), grey = F("#bcc6d8"), grey2 = F("#8b95ad"), wht = F("#ffffff"), tan = F("#e8a85a"), brn = F("#9c5430");
const cars = [ramp("#d02432"), ramp("#3280c8"), ramp("#e8a81e"), ramp("#3f9c45")];

function build(t, S) {
  const f = t, reel = Math.floor(f / 12) % 4;
  S.box(0, 0, -2, 18, 15, 2, ground);
  for (const y of [-6, 7]) S.wire([-6, y, 0.2], [18, y, 0.2], C("#5d6580"));
  // 左奥の大きな幕（右手前を向く）
  for (const y of [-11, 11]) S.box(-15, y, 5, 1.2, 1.2, 6, post1);
  S.box(-15, 0, 22, 1.6, 15, 12, frameC, (lx, ly, lz, nx) => {
    if (nx < 0.7) return frameC;
    const u = -ly, v = 33 - lz; // 画面内の座標（左→右、上→下）
    if (Math.abs(u) > 13 || v < 1.5 || v > 22) return frameC;
    if (reel === 0) {
      if (u * u + (v - 13) * (v - 13) < 36) return sun;
      if (v > 16 + Math.sin(u * 0.35) * 2) return sea;
      return v < 7 ? sky1 : v < 12 ? sky2 : sky3;
    }
    if (reel === 1) {
      if (v > 15 - Math.abs(((u + 40) % 16) - 8) * 0.9) return v > 17 ? green : green2;
      if ((u - 8) * (u - 8) + (v - 7) * (v - 7) < 11) return wht;
      return v < 7 ? b1 : v < 11 ? b2 : b3;
    }
    if (reel === 2) {
      const w = v - 13;
      if (u * u / 110 + w * w / 12 < 1) return w < 0 ? grey : grey2;
      if (u * u / 22 + (w + 3) * (w + 3) / 14 < 1) return b3;
      return hash(u + 30, v) < 6 ? wht : v < 9 ? navy : pur;
    }
    if (v > 18) return b1;
    if (Math.abs(u) < (v - 4) * 0.8) return u < 0 ? tan : brn;
    return v < 9 ? b2 : b3;
  });
  const car = (x, y, m) => {
    for (const dx of [-3.6, 3.6]) for (const dy of [-4, 4]) S.box(x + dx, y + dy, 1.6, 1.8, 1.2, 1.8, dark);
    S.box(x, y, 4, 6, 4.4, 2.2, m);
    S.box(x + 0.6, y, 8, 3.2, 3.8, 2, m, (lx, ly, lz, nx, ny, nz) => (nz < 0.5 && lz < 9 ? glass : m));
    for (const dy of [-2.8, 2.8]) S.box(x + 6, y + dy, 4.4, 0.5, 1, 0.9, f % 24 < 12 ? F("#ff6a58") : F("#ec3d3c"));
    S.box(x + 6, y, 3.6, 0.4, 1.3, 0.8, grey);
  };
  car(-2, -11, cars[1]);
  car(1, 10, cars[0]);
  car(12, -6, cars[3]);
  car(14, 8, cars[2]);
  // 映写機と光の帯
  S.box(13, 1, 4, 0.7, 0.7, 4, steel);
  S.box(13, 1, 10, 3, 2.4, 2.2, steel);
  S.ball([9.6, 1, 10], 1.4, sun);
  const beam = C(reel === 1 ? "#b4e8ff" : reel === 2 ? "#cfa0ee" : "#fff09a");
  const a = S.at([9, 1, 11]);
  for (const p of [[-13, 13, 31], [-13, -13, 31], [-13, -13, 12]]) {
    const b = S.at(p);
    for (let k = 0; k <= 30; k++) {
      if ((k + 48 - Math.floor(f / 2)) % 4 > 1) continue;
      S.px(a[0] + (b[0] - a[0]) * k / 30, a[1] + (b[1] - a[1]) * k / 30, beam);
    }
  }
  S.spark(10, 16, f % 16 < 8 ? 2 : 1, C("#fff09a"));
  S.spark(70, 24, (f + 8) % 16 < 8 ? 2 : 1, C("#fff09a"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return drive_in_theater_iso;
},
function(){
const plaster_saw_iso = (() => {
  // ギプス切りの丸刃　12fps・48コマ（アイソメトリック立体）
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

const OX = 38, OY = 56;
const cast = ramp("#f2ede6", 0.42), band = ramp("#d5cbd2", 0.4), skin = ramp("#f0b480", 0.4), inner = ramp("#d4875a"), cut = flat("#4a2418");
const steel = ramp("#bcc6d8"), steelD = ramp("#8b95ad"), grip = ramp("#3280c8"), gripD = ramp("#3a3f55");

function build(t, S) {
  const f = t;
  const prog = f < 26 ? ease(f, 2, 26) : 1;
  const split = f < 28 ? 0 : f < 42 ? ease(f, 28, 34) : 1 - ease(f, 42, 47);
  const gap = 4.5 * split;
  // 横たわる筒状のギプス（左右2つに分かれる）
  const half = side => {
    const ox = side * gap, x0 = side < 0 ? -20 + ox : ox, x1 = side < 0 ? ox : 20 + ox;
    S.xpr(x0, x1, circle(0, 9, 10, 9.5, 14, TAU / 28), cast, (lx, ly, lz, nx) => {
      const r = Math.hypot(ly, lz - 9);
      const end = side < 0 ? lx < x0 + 0.1 : lx > x1 - 0.1;
      if (nx > 0.7) {
        if (end) return r < 3.4 ? inner : r < 6.8 ? skin : cast;
        return r < 2.6 ? inner : r < 6.6 ? skin : band;
      }
      if (!split && Math.abs(lx - (ly % 4 < 2 ? 0 : 1)) < 0.9 && ly > 9.5 - prog * 19 && lz > 7) return cut;
      return ((lx - ox + lz * 0.6 + 40) % 6) < 1 ? band : cast;
    });
  };
  half(-1);
  half(1);
  const saw = f < 26;
  const vib = saw ? (f % 2 ? 0.7 : -0.7) : 0;
  const lift = f < 26 ? -4 * prog : f < 44 ? -4 + 10 * ease(f, 26, 30) : 6 * (1 - ease(f, 44, 47));
  const y = f < 26 ? 4 - 6 * prog : -2 + 6 * ease(f, 26, 47);
  const bz = 27 + lift;
  // 半円の丸刃（下半分）
  const blade = [[vib - 8.5, bz]];
  for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; blade.push([vib + Math.cos(a) * 8.5, bz + Math.sin(a) * 8.5]); }
  S.ypr(y - 0.8, y + 0.8, blade, steel, (lx, ly, lz) => {
    const u = lx - vib, v = lz - bz, r = Math.hypot(u, v);
    if (r > 6.8) return Math.floor(Math.atan2(v, u) * 6 + (saw && f % 2 ? 0.5 : 0) + 40) % 2 ? steelD : steel;
    return r > 3.2 && r < 4.2 ? steelD : steel;
  });
  S.ball([vib, y + 1, bz - 0.5], 2.4, gripD);
  // 首と太い握り（右奥の上へ）
  S.chain([[vib, y - 1, bz], [vib + 3, y - 5, bz + 6]], 2.6, 3.4, steelD, null, 1.4);
  S.chain([[vib + 3, y - 5, bz + 5.5], [vib + 6.5, y - 11, bz + 9]], 4.2, 4.4, grip, (lx, ly, lz) => ((ly + 60) % 3.4 < 1 ? gripD : grip), 1);
  S.chain([[vib + 7, y - 12, bz + 9.5], [vib + 8, y - 14, bz + 10]], 3.2, 2.8, gripD, null, 1);
  if (saw) {
    const c = S.at([0, y, 19]);
    for (let k = 0; k < 6; k++) {
      const u = (f + k * 3) % 8, s = k % 2 ? 1 : -1;
      S.px(c[0] + s * (3 + u * 1.6), c[1] - u * 0.9 + u * u * 0.12, C(k % 3 ? "#fffaf2" : "#ffcb3d"));
    }
    const b = S.at([vib, y, bz - 2]);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) S.px(b[0] + s * 13, b[1] + k + vib, C("#57b4ee"));
      for (let k = 0; k < 3; k++) S.px(b[0] + s * 16, b[1] + 1 + k - vib, C("#b4e8ff"));
    }
  }
  if (f >= 30 && f < 40) { const c = S.at([0, 2, 22]); S.spark(c[0], c[1], f % 4 < 2 ? 3 : 2, C("#fff09a")); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return plaster_saw_iso;
},
function(){
const haptic_glove_iso = (() => {
  // 触感を返すVR手袋　12fps・48コマ（アイソメトリック立体）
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

const OX = 41, OY = 60;
const glove = ramp("#46405c", 0.55), gloveHi = ramp("#62607c", 0.55), cuff = ramp("#5d6580"), cuffD = ramp("#3a3f55");
const port = ramp("#8b95ad"), on = [C("#3280c8"), C("#57b4ee"), C("#57b4ee"), C("#b4e8ff"), C("#ffffff")], led = flat("#b4e8ff"), ledOff = flat("#24528c");

function build(t, S) {
  const f = t;
  const grip = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 40 ? 1 : 1 - ease(f, 40, 47);
  // 手首の筒と操作部
  S.cyl(0, 0, -6, 6, 9.5, 9, cuffD, (lx, ly, lz) => (lz > 2 || lz < -3 ? cuff : cuffD));
  for (let k = 0; k < 4; k++) S.ball([3.5 + (1.5 - k) * 3, 8.6 - Math.abs(1.5 - k) * 0.4, -0.5], 1.3, Math.floor(f / 3) % 4 === k ? led : ledOff);
  S.cyl(0, 0, 5, 14, 7.5, 9.5, glove);
  S.ell(0, 0, 19, 13.5, 6, 10, glove, (lx, ly, lz) => (lz > 25 ? gloveHi : glove));
  // 指：根元・中間・先端。握ると手前へ曲がる
  const fingers = [[-9, 25, -13, 40], [-3, 27, -4.5, 46], [3.5, 27, 5, 47], [9.5, 24, 14, 41]];
  const tips = fingers.map(([bx, bz, tx, tz]) => {
    const base = [bx, 0, bz];
    const mid = [bx + (tx - bx) * 0.55, grip * 5.5, bz + (tz - bz) * (0.6 - 0.08 * grip)];
    const tip = [bx + (tx - bx) * (1 - 0.25 * grip), grip * 11, tz - grip * 12];
    S.chain([base, mid, tip], 3.3, 2.9, glove, null, 1.3);
    return [base, mid, tip];
  });
  const thumb = [[-9, 2, 14], [-17 + grip * 3, 3 + grip * 3, 20], [-21 + grip * 8, 3 + grip * 8, 28 - grip * 2]];
  S.chain(thumb, 4.2, 3, glove, null, 1.3);
  tips.unshift(thumb);
  // 青い配線
  const wireC = C("#57b4ee");
  tips.forEach(([a, b, c], k) => {
    const end = [-5 + k * 2.6, 6.2, 12];
    S.wire([c[0], c[1] + 3, c[2] - 2], [b[0], b[1] + 3.6, b[2]], wireC);
    S.wire([b[0], b[1] + 3.6, b[2]], [a[0], a[1] + 4.4, a[2]], wireC);
    S.wire([a[0], a[1] + 4.4, a[2]], end, wireC);
  });
  const lit = f < 40 ? Math.floor(f / 4) % 5 : -1;
  tips.forEach(([, , p], k) => {
    const hot = k === lit || (f >= 22 && f < 38 && f % 4 < 2);
    S.ball([p[0], p[1] + 1.6, p[2] + 1], 2.7, hot ? on : port);
    if (hot) {
      const [x, y] = S.at([p[0], p[1] + 1.6, p[2] + 1]);
      const r = 6 + (f % 4), dir = k === 0 ? Math.PI + 0.3 : -Math.PI / 2 + (k - 2.5) * 0.35;
      for (let a = dir - 0.7; a <= dir + 0.7; a += 0.14) S.px(x + Math.cos(a) * r, y + Math.sin(a) * r, C(f % 4 < 2 ? "#57b4ee" : "#b4e8ff"));
    }
  });
  if (f >= 22 && f < 38) {
    const o = f % 4 < 2 ? 0 : 1;
    for (const s of [-1, 1]) for (let y = 0; y <= 14; y++) S.px(41 + s * (24 + o + Math.abs((y % 8) - 4) * 0.7), 38 + y, C(y % 4 ? "#3280c8" : "#b4e8ff"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return haptic_glove_iso;
},
function(){
const western_town_iso = (() => {
  // 荒野の宿場町　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 49;
const sand = ramp("#d9a05c", 0.45), road = ramp("#f2c98a", 0.45), woodA = ramp("#a8613a"), woodB = ramp("#c99152"), trim = ramp("#733828"), lite = ramp("#f0c890", 0.4);
const inside = ramp("#3a2038", 0.4), lampA = flat("#ffcb3d"), lampB = flat("#fff09a"), sunC = flat("#ffcb3d"), sunD = flat("#ff8a3a"), weed = ramp("#9c6a34"), weedD = ramp("#5c3a22");

function build(t, S) {
  const f = t;
  S.box(0, 0, -3, 17, 17, 3, sand, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.5) return sand;
    if (hash(lx + 40, ly + 40) < 6) return woodB;
    return Math.abs(lx - ly) < 9 && lx + ly > -16 ? road : sand;
  });
  // 夕日（建物の奥の角から顔を出す）
  S.ell(-17, -17, 16, 7, 7, 8.5, sunC, (lx, ly, lz) => (lz < 14 ? sunD : sunC));
  const lamp = f % 24 < 12 ? lampA : lampB;
  // side: 0=左の列（右手前を向く） 1=右の列（左手前を向く）。a=奥行き方向, b=並び方向
  const house = (side, b0, b1, h, wall) => {
    const P = (a, b, z) => (side ? [b, a, z] : [a, b, z]);
    const bx = (a, b, z, ha, hb, hz, m, pat) => { const p = P(a + 0.8, b - 0.3, z); S.box(p[0], p[1], p[2], side ? hb : ha, side ? ha : hb, hz, m, pat); };
    const bm = (b0 + b1) / 2, hb = (b1 - b0) / 2;
    const plank = (lx, ly, lz) => (((lz % 3) + 3) % 3 < 0.8 ? trim : wall);
    bx(-14, bm, h / 2, 3.5, hb, h / 2, wall, plank);
    bx(-11, bm, h + 2, 0.9, hb, 2.5, wall);
    bx(-11, bm, h + 5, 1.3, hb + 0.6, 0.7, lite);
    bx(-11, bm, h + 6.6, 0.9, hb * 0.5, 1.2, wall);
    bx(-9.6, bm, h - 7, 1.8, hb + 0.4, 0.9, trim);
    for (const s of [-1, 1]) {
      bx(-10.3, bm + s * (hb - 2.6), h - 2.6, 0.4, 2, 2.4, trim);
      bx(-10, bm + s * (hb - 2.6), h - 2.6, 0.4, 1.2, 1.6, lamp);
      bx(-8.2, bm + s * (hb - 0.7), (h - 8) / 2, 0.5, 0.5, (h - 8) / 2, trim);
    }
    bx(-10.4, bm, 5.5, 0.4, 3.4, 5.5, inside);
    const sw = f % 24 < 12 ? Math.abs(Math.sin(f * Math.PI / 6)) * 1.3 : 0;
    for (const s of [-1, 1]) bx(-9.6 + sw * 0.7, bm + s * (1.8 + sw * 0.4), 5, 0.5, 1.4, 2.4, lite, (lx, ly, lz) => (lz % 2 < 0.9 ? woodB : lite));
  };
  house(0, -8, 4, 19, woodA);
  house(0, 4, 16, 16, woodB);
  house(1, -8, 4, 17, woodB);
  house(1, 4, 16, 20, woodA);
  // 道を転がる丸い草
  const u = f / 48, d = -6 + 20 * u, hop = Math.abs(Math.sin(u * Math.PI * 3)) * 4;
  const cx = d + 2, cy = d - 2 + 6 * Math.sin(u * TAU), a = f * TAU / 12;
  S.ball([cx, cy, 4.6 + hop], 4.6, weed, (lx, ly, lz) => {
    const du = (lx - cx) - (ly - cy), dv = (lx - cx + ly - cy) * 0.5 - (lz - 4.6 - hop);
    const r = Math.hypot(du, dv), g = Math.atan2(dv, du) - a;
    return Math.sin(g * 5 + r * 1.3) > 0.35 ? weedD : weed;
  });
  for (let k = 0; k < 9; k++) {
    const x = 9 + (k * 13 + f * 62 / 48 * (1 + (k % 2))) % 62;
    const y = 58 + (k * 5) % 13 + Math.sin(f * TAU / 16 + k);
    S.px(x, y, C("#f8d492")); S.px(x + 1, y, C("#fffaf2"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return western_town_iso;
},
function(){
const honey_floor_iso = (() => {
  // べたつく蜂蜜の床　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 39;
const base = ramp("#b87424", 0.5), wax = ramp("#ffe48c", 0.35), waxD = ramp("#d89a30"), honey = ramp("#e88408", 0.45), honeyHi = ramp("#ffb420", 0.42), honeyD = ramp("#c05e04", 0.42);
const bub = ramp("#ffc53a", 0.4);

function build(t, S) {
  const f = t, ph = f * TAU / 48;
  const hex = circle(0, 0, 25, 25, 6, TAU / 8);
  S.zpr(-9, 0, hex, base, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.6) {
      // 六角模様
      const q = lx / 7.2, r = (ly - lx * 0.5) / 6.2;
      let rq = Math.round(q), rr = Math.round(r);
      const dq = q - rq, dr = r - rr;
      const edge = Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr));
      return edge > 0.4 ? waxD : wax;
    }
    return lz < -5 && lz > -6 ? waxD : base;
  });
  // 厚く広がる蜜
  const wob = k => Math.sin(ph + k) * 0.9;
  const blobs = [[0, 0, 13], [-8 + wob(0), 3, 7], [4, -8 + wob(1), 7], [10, 5 + wob(2), 9], [3, 12 + wob(3), 8], [-7, -6, 6]];
  const sheen = (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.75) return honeyD;
    const v = Math.sin((lx - ly) * 0.22 + Math.sin((lx + ly) * 0.19 + ph) * 1.6);
    return v > 0.9 ? honeyHi : honey;
  };
  // 上面の高さをそろえて、ひと続きの蜜に見せる
  for (const [x, y, r] of blobs) S.cyl(x, y, 0, 3, r, r - 1, honey, sheen);
  for (const p of [[-9, -5, 3.6], [-7, -8, 3.6], [6, -10, 4], [-4, 5, 4]]) S.wire([p[0], p[1], p[2]], [p[0] + 3, p[1] - 2, p[2]], C("#fff09a"));
  [[-7, 3, 0, 4.6], [6, -4, 16, 4], [2, 9, 32, 4.4], [10, 5, 8, 2.8]].forEach(([x, y, o, R]) => {
    const u = (f + o) % 48;
    if (u < 36) {
      const r = 1.4 + R * ease(u, 0, 34);
      S.ell(x, y, 2.4 + r * 0.45, r, r, r * 1.05, bub);
      const [sx, sy] = S.at([x, y, 3.2 + r * 1.3]);
      S.px(sx - r * 0.5, sy, WHITE); if (r > 3) S.px(sx - r * 0.5 + 1, sy - 1, WHITE);
    } else if (u < 42) {
      const d = 2 + (u - 36);
      const [sx, sy] = S.at([x, y, 5]);
      for (let a = 0; a < 6; a++) S.px(sx + Math.cos(a) * d * 1.5, sy + Math.sin(a) * d * 0.8, C("#fff09a"));
    }
  });
  // 手前の縁からあふれて糸を引いて滴る
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  [[mid(hex[0], hex[1], 0.3), 0], [mid(hex[5], hex[0], 0.55), 20], [mid(hex[0], hex[1], 0.95), 34]].forEach(([p, o]) => {
    const u = (f + o) % 48, x = p[0] * 1.05, y = p[1] * 1.05;
    S.cyl(p[0] * 0.92, p[1] * 0.92, 0, 3, 3.6, 3, honey, sheen);
    const L = 4 + 8 * ease(u, 0, 30);
    if (u <= 30) {
      S.chain([[x, y, 0], [x, y, -L]], 1.8, 0.9, honey, null, 0.8);
      S.ball([x, y, -L - 1], 2.3, bub);
    } else {
      const fall = (u - 30) * 0.8;
      S.chain([[x, y, 0], [x, y, Math.min(-2, -9 + fall)]], 1.6, 0.7, honey, null, 0.8);
      S.ball([x, y, Math.max(-17, -13 - fall)], 1.9, bub);
    }
  });
  if (f % 24 < 10) { const [x, y] = S.at([-10, -4, 4]); S.spark(x, y, f % 4 < 2 ? 3 : 2, C("#fff09a")); }
  else { const [x, y] = S.at([3, -12, 4]); S.spark(x, y, f % 6 < 3 ? 2 : 1, C("#fff09a")); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return honey_floor_iso;
}
]);
