window.pixelBatch("4341-iso",[
function(){
const prosthetic_blade_leg_iso = (() => {
  // 義足　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 55, K = 0.645;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const socket = C("#453a5a", 0.5), sleeve = C("#3b87d4"), skin = C("#d58a66"), carbon = C("#3a3550", 0.55), carbonHi = C("#68678a"), silver = C("#cdd4e8", 0.55), tread = C("#ee6a1a"), red = C("#d02432");
  const ground = C("#c8684a"), lane = C("#f4e4c0"), sp1 = H("#6cc4ee"), sp2 = H("#3b87d4");
  function build(t, ph, S) {
    const press = max(0, sin(ph * 2)), up = max(0, -sin(ph * 2)) * 5, sq = press * 5;
    S.box(0, 4, -3, 13, 30, 2, ground, (x, y, z, nx, ny, nz) => (nz > 0.5 && abs(x - 8) < 1.2 ? lane : ground));
    const d = up - sq;
    // 太ももとソケット
    S.cyl(0, 0, 55 + d, 61 + d, 9.6, 9.8, sleeve);
    S.cyl(0, 0, 41 + d, 55 + d, 6, 9.6, socket, (x, y, z) => (z - d > 50 && z - d < 52.4 ? red : socket));
    S.cyl(0, 0, 36 + d, 41 + d, 4.2, 4.2, silver);
    S.ell(0, 0, 36 + d, 6, 6, 3, silver);
    for (const a of [0, PI / 2]) S.ball([6 * cos(a), 6 * sin(a), 36 + d], 1.4, carbon);
    // 板ばね（幅のある板を曲線につなぐ）
    const P = [[0, 34 + d], [-9 - sq * 0.6, 28 + up - sq * 0.8], [-13 - sq, 20 + up - sq * 0.3], [-8 - sq * 0.6, 11 + up], [4, 5 + up], [21, 3 + up]];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]);
      const ny = -(b[1] - a[1]) / l * 1.7, nz = (b[0] - a[0]) / l * 1.7, w = 6 - i * 0.35;
      S.xp(-w, w, [[a[0] + ny, a[1] + nz], [b[0] + ny, b[1] + nz], [b[0] - ny, b[1] - nz], [a[0] - ny, a[1] - nz]], carbon, (x) => (x > w - 1.6 ? carbonHi : carbon));
      S.xp(-w, w, ngon(b[0], b[1], 1.7, 8), carbon, (x) => (x > w - 1.6 ? carbonHi : carbon));
    }
    S.ball([0, -1, 33 + d], 3.6, silver);
    S.box(0, 15, 0.8 + up, 4.6, 8, 1.2, tread, (x, y) => (floor(y) % 3 === 0 ? red : tread));
    // 速さの線
    for (const [x, z, l, off, c] of [[-4, 40, 12, 0, sp1], [6, 28, 15, 5, H("#c6f0ff")], [-8, 16, 10, 10, sp1], [2, 50, 8, 3, sp2]]) {
      const y = -16 - ((t + off) % 12) * 0.7;
      S.gl([x, y, z], [x, y - l, z], c);
    }
    for (const [x, z, l, off] of [[8, 4, 7, 2], [-8, 3, 6, 8]]) {
      const y = 26 + ((t + off) % 12) * 0.5;
      S.gl([x, y, z], [x, y + l, z], sp1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return prosthetic_blade_leg_iso;
},
function(){
const medicated_patch_iso = (() => {
  // 湿布　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 44, K = 0.626;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const paper = C("#f4e4c0", 0.42), paperD = C("#d8c09a"), cloth = C("#eef1fc", 0.4), clothD = C("#cdd4e8"), gel = C("#6cc4ee", 0.42), gelHi = C("#c6f0ff", 0.4), edge = C("#b4bcd8");
  const w1 = H("#6cc4ee"), w2 = H("#c6f0ff"), w3 = H("#3b87d4");
  function build(t, ph, S) {
    const lift = sin(ph) * 2;
    S.box(0, 0, -2, 30, 23, 1.2, paper, (x, y) => (x > 6 && ((floor(y) + 40) % 10) < 1.6 ? paperD : paper));
    S.box(-12, 0, 0.6, 14, 18, 1.6, cloth, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((floor(x) % 5) + 5) % 5 === 0 && ((floor(y) % 5) + 5) % 5 === 0 ? clothD : cloth));
    // めくれた部分（水色の薬面が表に出る）
    const P = [[2, 0.6], [11, 2], [18, 7 + lift * 0.4], [20, 15 + lift], [16, 22 + lift], [8, 25 + lift], [1, 24 + lift]];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]);
      const nx = -(b[1] - a[1]) / l * 1.4, nz = (b[0] - a[0]) / l * 1.4;
      const u = (t % 24) * 3.2;
      S.yp(-18, 18, [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], gel, (x, y) => {
        const v = i * 9 + y * 0.45 + 8;
        if (abs(v - u) < 1.8 || abs(v - u + 5) < 0.8) return gelHi;
        return i >= 4 ? gelHi : gel;
      });
      S.yp(-18, 18, ngon(b[0], b[1], 1.4, 8), i >= 3 ? edge : gel);
    }
    S.spark([16, 8, 22 + lift], t % 16 < 8 ? 2 : 3, w2, w1);
    // 冷気の線
    for (const [bx, by, off] of [[-22, -8, 0], [-10, -18, 8], [16, -20, 16]]) {
      const rise = ((t + off) % 24) / 3;
      for (let k = 0; k < 14; k++) {
        const x = sin(k * 0.6 + ph * 3 + off) * 1.6;
        const p = [bx + x, by - x, 6 + rise + k];
        S.glint(p, k < 9 ? w1 : w2); S.glint(p, w3, 1, 0);
      }
    }
    // 雪の結晶
    const c = [24, 16, 12 + sin(ph * 2) * 2];
    for (let k = -4; k <= 4; k++) {
      S.glint(c, w1, k, 0); S.glint(c, w1, 0, k);
      if (abs(k) < 4) { S.glint(c, w3, k, k); S.glint(c, w3, k, -k); }
    }
    S.glint(c, WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return medicated_patch_iso;
},
function(){
const pompadour_hair_iso = (() => {
  // リーゼント頭　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 46, OY = 63, K = 0.966;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const hair = C("#3a3054", 0.55), hairD = C("#2b2438", 0.5), gloss = H("#8a7aac"), gloss2 = H("#cdd4e8"), skin = C("#f2b48c", 0.42), skinD = C("#d58a66");
  const jacket = C("#453a5a", 0.5), lapel = C("#68678a"), shirt = C("#eef1fc"), ink = F("#17121f"), lip = H("#a3162a");
  function build(t, ph, S) {
    const b = sin(ph * 2) * 2;
    S.zp(0, 6, ngon(0, -2, 19, 16, 14), jacket);
    S.ell(0, -2, 6, 19, 14, 8, jacket, (x, y, z) => (z < 6 ? null : y > 5 && abs(x) < 7 - (14 - z) * 0.4 ? shirt : y > 4 && abs(x) < 9 - (14 - z) * 0.4 ? lapel : jacket));
    S.cyl(0, -1, 10, 22, 6.8, 6.4, skin);
    S.ell(0, 2, 30, 12.4, 12.4, 13, skin);
    // 後頭部の髪
    S.ell(-1, -1.6, 33.5, 13.8, 13.6, 13, hair, (x, y, z) => (y > 7 && z < 39 ? null : y > 0 && z < 31 ? null : x > 8 && y > 3 && z < 36 ? null : hair));
    // 耳
    S.ell(12.6, -0.5, 28, 2.4, 3.6, 4.8, skin);
    S.ell(14.6, -0.3, 28, 0.8, 1.6, 2.4, skinD);
    // 顔（眉・目・口）
    for (const x of [-4.5, 6]) {
      S.ell(x, 13, 31, 1.4, 1.3, 1.6, ink); S.dot([x, 14.4, 32], WHITE);
      S.path([[x - 3, 13.6, 34.6], [x + 2.6, 13.4, 35.4]], ink[0]);
    }
    S.ball([1, 14.6, 27.6], 1.8, skin);
    S.path([[-2, 13.4, 22.6], [3, 13, 23]], lip);
    // 前へ突き出したリーゼント
    S.chain([[0, -6, 44], [0, 4, 46 + b * 0.4], [0, 15, 45 + b]], 9, 9.4, hair);
    S.ell(0, 19, 45 + b, 9.6, 9, 9, hair);
    S.chain([[0, -10, 46], [0, 0, 54 + b * 0.5], [0, 14, 56 + b], [0, 26, 51 + b], [0, 28, 43 + b], [0, 23, 39 + b]], 3, 2, hairD);
    for (const [x, h] of [[4.5, 8], [8, 4], [-3, 9.4]]) {
      S.path([[x, -6, 44 + h], [x, 6, 46 + h + b * 0.5], [x, 18, 45 + h + b], [x, 26, 42 + h * 0.5 + b], [x * 0.6, 29, 42 + b]], gloss);
    }
    S.path([[5, 4, 54.5 + b * 0.5], [5, 14, 54.6 + b]], gloss2);
    // もみあげ
    S.chain([[11.6, 6, 38], [12, 6.6, 30]], 2.2, 1.2, hair);
    // 光沢の星
    const stars = [[2, 20, 56], [10, 8, 46], [-4, 29, 46], [9, -8, 38]];
    const n = floor(t / 12), k = t % 12;
    const s = stars[n];
    S.spark([s[0], s[1], s[2] + (n < 3 ? b : 0)], k < 3 ? k + 1 : k > 8 ? 12 - k : 4, H("#eef1fc"), H("#6cc4ee"));
    S.glint(stars[(n + 2) % 4], WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pompadour_hair_iso;
},
function(){
const pointed_elf_ear_iso = (() => {
  // とがった長い耳　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 64, K = 0.807;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const skin = C("#ffd5b0", 0.42), skinM = C("#f2b48c", 0.42), skinD = C("#d58a66"), gold = C("#ffcb3d"), goldD = C("#cf8d1e"), goldH = C("#fff09a", 0.45);
  const gem = C("#3b87d4"), gemHi = C("#6cc4ee");
  function inside(x, z, p) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
    return r;
  }
  function build(t, ph, S) {
    const c = t % 24, tw = c === 6 || c === 9 ? 2 : c === 7 || c === 8 ? 4 : c === 10 ? 1 : 0;
    const sw = sin(ph * 2) * 3;
    // 奥の金髪
    for (const [o, m] of [[0, goldD], [4.6, gold], [9, goldD]]) S.chain([[-10 + o * 0.4, -8, 57], [-20 + o, -8, 46], [-22 + o, -8, 30], [-18 + o, -8, 16], [-23 + o + sw, -8, 3 + o * 0.5]], 3, 0.9, m);
    // 耳（厚みのある板）
    const outer = [[-14, 33], [-4, 40], [6, 44], [18, 52 + tw], [30, 60 + tw], [24, 46 + tw], [17, 34], [10, 26], [5, 17], [0, 11], [-8, 10], [-13, 16], [-16, 25]];
    const hull = [[[-16, 25], [-13, 16], [-8, 10], [0, 11], [10, 26], [8, 40], [-4, 40], [-14, 33]], [[0, 11], [5, 17], [10, 26], [8, 40], [-4, 40]], [[8, 40], [10, 26], [17, 34], [24, 46 + tw], [18, 52 + tw], [6, 44]], [[18, 52 + tw], [24, 46 + tw], [30, 60 + tw]]];
    const hollow = [[-8, 34], [2, 39], [16, 47 + tw], [21, 51 + tw], [15, 36], [8, 29], [3, 20], [-3, 23]];
    for (const part of hull) {
      S.yp(-3, 3, part, skin, (x, y, z, nx, ny) => {
        if (ny < 0.5) return skinM;
        if (inside(x, z, hollow)) return skinD;
        return z < 16 ? skinM : skin;
      });
    }
    S.chain([[-12, 3.4, 31], [-4, 3.4, 39.5], [7, 3.4, 43], [19, 3.4, 51.5 + tw], [28, 3.2, 58 + tw]], 2.4, 1.2, skin);
    S.chain([[-9, 3.6, 33], [-2, 3.6, 32], [-1, 3.6, 26], [-6, 3.6, 20]], 2, 1.4, skinM);
    S.chain([[-12, 3.4, 28], [-10, 3.4, 19], [-5, 3.4, 15]], 2, 2, skin);
    S.path([[-1, 6.4, 37], [12, 5, 43 + tw]], skinD[1]);
    // 手前の金髪の房
    for (const [o, y, m] of [[-6, 5, goldD], [-2.6, 7, gold], [1, 9, goldH], [4, 7.6, gold]]) {
      S.chain([[-9 + o * 0.3, y - 2, 58], [-18 + o, y, 50], [-20 + o, y + 1, 39], [-17 + o, y + 1, 28], [-21 + o, y + 1, 18], [-18 + o - sw * 0.6, y + 2, 8 - o * 0.6]], 2.5, 0.8, m);
    }
    S.path([[-12, 10, 57], [-19, 11.6, 50], [-21, 12, 40], [-18, 12, 30]], goldH[4]);
    // 耳飾り
    const ex = -2 + sw, ez = 0;
    for (let k = 0; k < 14; k++) { const a = k * TAU / 14; S.ball([-4 + cos(a) * 2.6, 4.4, 9 + sin(a) * 3], 0.9, goldD); }
    S.chain([[-4, 4.4, 6], [ex, 5, ez + 3]], 0.8, 0.8, goldD);
    S.cyl(ex, 5, ez - 2, ez + 3, 5.4, 0.6, gemHi);
    S.cyl(ex, 5, ez - 8, ez - 2, 0.6, 5.4, gem);
    S.glint([ex - 1, 9, ez], WHITE); S.glint([ex - 1, 9, ez], WHITE, -1, 1);
    if (t % 16 < 8) S.spark([ex + 9, 4, ez + 2], t % 16 < 4 ? 1 : 2, H("#c6f0ff"), H("#6cc4ee"));
    S.spark([22, 0, 24], c < 12 ? 1 : 2, H("#fff09a"), H("#ffcb3d"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pointed_elf_ear_iso;
},
function(){
const fox_shadow_hand_iso = (() => {
  // 手影絵のキツネ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 47, OY = 59, K = 0.534;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const wall = C("#f4e4c0", 0.36), wallD = C("#d8c09a"), shadowC = F("#584a70"), floorC = C("#a0542c"), skin = C("#f2b48c", 0.45), nail = H("#ffd0e2"), crease = H("#a85f4a");
  const sleeve = C("#3b87d4"), cuff = C("#c6f0ff"), lamp = H("#fff09a");
  function dist(x, z, a, b) {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const k = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return [hypot(x - a[0] - dx * k, z - a[1] - dz * k), k];
  }
  function build(t, ph, S) {
    const open = (1 - cos(ph * 3)) * 3;
    // 影を映す衝立と床
    const shade_ = [[[2, 40], [13, 31], 9.6, 10], [[2, 41], [-18, 37], 7, 2.8], [[3, 31], [-15, 27 - open * 1.8], 4.2, 2], [[-1, 43], [-6, 62], 5, 1.2], [[10, 42], [15, 62], 5.4, 1.2], [[12, 31], [17, 16], 8, 7]];
    S.box(-28, -13, 29, 28, 2, 29, wall, (x, y, z, nx, ny) => {
      if (ny < 0.5) return wallD;
      if (abs(x + 28) > 25.6 || abs(z - 29) > 26.6) return floorC;
      const u = x + 31, v = z + 9;
      for (const [a, b, r0, r1] of shade_) { const [d, k] = dist(u, v, a, b); if (d < r0 + (r1 - r0) * k) return hypot(u + 2, v - 43) < 1.7 ? wall : shadowC; }
      return wall;
    });
    S.box(-13, 0, -2, 44, 17, 2, floorC);
    // 腕と袖
    const at = (x, z, y) => [x + 5, y === undefined ? 8 : y, z - 2];
    S.chain([at(15, 21), at(20, 15)], 6.6, 6.6, skin);
    S.chain([at(20, 15), at(24, 7)], 8, 9, sleeve);
    S.chain([at(18.6, 17.4), at(20, 15.4)], 8.4, 8.4, cuff);
    // 指（小指・親指・薬指・手の甲・中指・人差し指）
    S.chain([at(13, 28), at(17, 40), at(18.6, 50)], 3.2, 2.4, skin);
    S.chain([at(13, 17, 12), at(0, 11 - open * 0.6, 14), at(-13, 17 - open * 1.8, 12)], 4.4, 2.6, skin);
    S.chain([at(10, 26), at(-2, 26, 12), at(-16, 26, 12)], 3.6, 2.5, skin);
    S.ell(16, 8, 22, 10, 7, 11, skin);
    S.chain([at(11, 32), at(-2, 35, 11), at(-17, 31, 11)], 4, 2.5, skin);
    S.chain([at(7, 30), at(2, 41), at(0, 52)], 4, 2.5, skin);
    S.glint(at(-0.4, 53.6, 10), nail); S.glint(at(18.8, 51.4, 10), nail);
    S.path([at(-1, 42, 12), at(3, 40, 12)], crease);
    S.path([at(-15, 29, 15), at(2, 30, 15), at(9, 29, 15)], crease);
    S.path([at(14.4, 40, 11.4), at(17.6, 39, 11.4)], crease);
    if (open < 2) S.spark(at(-21, 22, 14), 1, H("#fff09a"), H("#ffcb3d"));
    S.spark([-52, -10, 61], 2, lamp);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fox_shadow_hand_iso;
},
function(){
const wave_machine_iso = (() => {
  // 波動実験機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 54, K = 0.652;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const base = C("#cc7c3e"), baseD = C("#a0542c"), steel = C("#9a9fbc"), rod = C("#cdd4e8", 0.55), ink = F("#3a3550");
  const colors = ["#d02432", "#ee6a1a", "#ffcb3d", "#2f8a4a", "#2a52a0", "#e0599a"].map(h => C(h));
  function build(t, ph, S) {
    S.box(0, 0, 2, 37, 13, 2, base, (x, y, z, nx, ny, nz) => (nz > 0.5 && abs(y) > 10.6 ? baseD : base));
    for (const x of [-34, 34]) { S.box(x, 0, 16, 2, 3, 13, steel); S.ball([x, 0, 30], 3, steel); }
    S.chain([[-34, 0, 30], [34, 0, 30]], 1.6, 1.6, steel);
    for (let i = 0; i < 9; i++) {
      const x = -28 + i * 7, a = sin(ph * 2 - i * 0.72) * 0.92;
      const dy = cos(a) * 18, dz = sin(a) * 18;
      S.chain([[x, -dy, 30 - dz], [x, dy, 30 + dz]], 0.95, 0.95, rod);
      S.ball([x, -dy, 30 - dz], 3.1, colors[i % 6]);
      S.ball([x, dy, 30 + dz], 3.7, colors[i % 6]);
      S.dot([x, dy + 2, 33 + dz], WHITE);
      S.ball([x, 0, 30], 1.7, ink);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return wave_machine_iso;
},
function(){
const insect_specimen_box_iso = (() => {
  // 昆虫標本箱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38, OY = 62, K = 0.732;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const wood = C("#a0542c"), woodHi = C("#cc7c3e"), lining = C("#fff8e4", 0.3), brass = C("#ffcb3d");
  const blue = C("#3b87d4"), blueD = C("#2a52a0"), sky = C("#6cc4ee"), green = C("#2f8a4a"), greenH = C("#55b84e"), ink = H("#2b2438"), black = F("#17121f"), edge = F("#1c2c5e"), wing = C("#c6f0ff", 0.36), wing2 = C("#8ed4f4", 0.4), red = C("#d02432"), label = C("#d8c09a");
  const pin = H("#ffffff"), pinS = H("#68678a"), glass = H("#ffffff"), glass2 = H("#c6f0ff");
  function build(t, ph, S) {
    // 立てて飾る木箱（奥行きのある枠と内張り）
    S.box(0, -4.4, 27, 33, 2.4, 27, wood);
    S.box(0, -1.8, 27, 30, 0.4, 24, lining);
    for (const [x, z, hx, hz] of [[0, 1.8, 33, 1.8], [0, 52.2, 33, 1.8], [-31.4, 27, 1.6, 23.6], [31.4, 27, 1.6, 23.6]]) S.box(x, -0.8, z, hx, 1.2, hz, woodHi);
    const f = sin(ph * 2) * 1.2;
    // 虫は「画面の正面図」の座標(u,v)で配置する。縁取りを一段奥に敷く
    const shape = (pts, mat, y) => {
      const list = pts.map(p => [p[0] - 34, 61 - p[1]]);
      const cx = list.reduce((m, p) => m + p[0], 0) / list.length, cz = list.reduce((m, p) => m + p[1], 0) / list.length;
      S.yp(-1.6, y - 0.5, list.map(p => { const l = hypot(p[0] - cx, p[1] - cz) || 1; return [p[0] + (p[0] - cx) / l * 0.9, p[1] + (p[1] - cz) / l * 0.9]; }), edge);
      S.yp(-1.6, y, list, mat);
    };
    const oval = (u, v, ru, rv, mat, y) => shape(ngon(u, v, ru, 10, rv), mat, y);
    const line = (u0, v0, u1, v1, c, y) => S.ln([u0 - 34, y, 61 - v0], [u1 - 34, y, 61 - v1], c);
    // 青い蝶
    for (const d of [-1, 1]) {
      shape([[22 + d * 1, 24], [22 + d * 7, 16 - f], [22 + d * 14, 15 - f], [22 + d * 12, 25], [22 + d * 6, 28]], blue, 0);
      shape([[22 + d * 1, 29], [22 + d * 10, 29], [22 + d * 10, 35 + f], [22 + d * 4, 38]], blueD, -0.4);
      oval(22 + d * 8, 20, 3, 2.6, sky, 0.6);
      oval(22 + d * 5, 33, 2, 2, sky, 0.4);
      S.glint([22 + d * 11 - 34, 1, 61 - 18 + f], glass);
      line(22, 22, 22 + d * 4, 15, ink, 2);
    }
    oval(22, 29, 1.8, 7.6, black, 1.8);
    // 緑の甲虫
    for (const d of [-1, 1]) for (const [v0, v1] of [[23, 18], [28, 28], [32, 37]]) line(47, v0, 47 + d * 10, v1, ink, 0);
    oval(47, 30, 6.4, 8, green, 1);
    oval(47, 21, 4.4, 3.4, greenH, 1.4);
    line(47, 25, 47, 37, H("#12382e"), 2);
    line(45, 18, 43, 14, ink, 1.4); line(49, 18, 51, 14, ink, 1.4);
    S.glint([44 - 34, 2, 61 - 27], glass); S.glint([44 - 34, 2, 61 - 28], glass2);
    // 蜻蛉
    for (const d of [-1, 1]) {
      shape([[34 + d * 2, 42], [34 + d * 10, 40 - f], [34 + d * 19, 37 - f], [34 + d * 19, 42 - f], [34 + d * 3, 45]], wing, 0);
      shape([[34 + d * 2, 46], [34 + d * 17, 46 + f], [34 + d * 16, 51 + f], [34 + d * 8, 50 + f]], wing2, -0.4);
      line(34 + d * 3, 43, 34 + d * 17, 39 - f, sky[2], 0.4);
    }
    shape([[32.6, 42], [35.4, 42], [34.6, 55], [33.4, 55]], red, 1);
    oval(34, 42, 2.8, 2.8, red, 1.6);
    for (const d of [-2, 2]) oval(34 + d, 39.6, 1.8, 1.8, green, 2);
    // 留め針とラベル
    for (const [u, v] of [[22, 27], [47, 27], [34, 44]]) { line(u, v, u + 1.6, v - 2.6, pinS, 3); S.glint([u + 1.6 - 34, 3, 61 - v + 2.6], pin); }
    for (const [u, v] of [[17, 46], [51, 46]]) { S.box(u - 34, -1, 61 - v, 4.6, 0.8, 1.8, label); line(u - 3, v, u + 3, v, pinS, 0); }
    // 金具
    S.box(0, 1, 2, 5, 0.8, 1.6, brass);
    // ガラス蓋の反射
    const u = t * 2.4 - 58;
    for (const [off, c] of [[0, glass], [1, glass2], [7, glass]]) {
      for (let z = 6; z <= 48; z++) {
        const x = u + off + (z - 27) * 0.7;
        if (abs(x) < 25 && z % 3 === 0) S.glint([x, 1.5, z], c);
      }
    }
    if (t % 24 < 10) S.spark(t < 24 ? [-27, 2, 47] : [26, 2, 9], t % 24 < 5 ? 2 : 1, glass2, H("#6cc4ee"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return insect_specimen_box_iso;
},
function(){
const ant_farm_iso = (() => {
  // アリの巣観察ケース　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 60, K = 0.692;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const frame = C("#3b87d4"), frameD = C("#2a52a0"), side = C("#c6f0ff", 0.4), sand = C("#eeb066", 0.4), sand2 = C("#cc7c3e"), sand3 = C("#ffd070", 0.4), air = C("#dff4ff", 0.3);
  const tunnel = C("#733828"), core = C("#4a2418"), food = H("#fff8e4"), grain = [H("#fff8e4"), H("#fff09a"), H("#ffcb3d"), H("#cf8d1e")], ant = H("#17121f"), antH = H("#6a5c82");
  const main = [[-14, 44], [-12, 35], [-1, 31], [0, 22], [-10, 16], [-15, 13]];
  const branch = [[-1, 31], [10, 35], [16, 28], [14, 16], [6, 12]];
  const rooms = [[-15, 13, 8, 5], [6, 12, 9, 4.6], [16, 28, 7, 5], [-19, 31, 6, 4]];
  const top = [[-22, 46], [-6, 46], [10, 46], [22, 47]];
  function near(x, z, pts) {
    let m = 1e9;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], dx = pts[i + 1][0] - a[0], dz = pts[i + 1][1] - a[1];
      const k = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
      m = min(m, hypot(x - a[0] - dx * k, z - a[1] - dz * k));
    }
    return m;
  }
  function build(t, ph, S) {
    S.box(0, 0, 3, 32, 9, 3, frameD);
    S.box(0, 0, 28, 28, 5, 23, side, (x, y, z, nx, ny) => {
      if (ny < 0.5) return z < 44 ? sand2 : side;
      if (abs(x) > 26) return side;
      const d = min(near(x, z, main), near(x, z, branch), near(x, z, [[-12, 31], [-19, 31]]));
      let room = false;
      for (const [u, v, a, b] of rooms) if (hypot((x - u) / a, (z - v) / b) < 1) room = true;
      if (z > 44 + sin(x * 0.35) * 1.2) return (floor(x + z) % 19 + 19) % 19 < 3 ? air : side;
      if (room || d < 3.2) return d < 1.3 ? core : tunnel;
      if (d < 4.2) return sand2;
      const n = ((floor(x) * 13 + floor(z) * 7 + floor(x) * floor(z) % 5) % 23 + 23) % 23;
      return n < 2 ? sand3 : n < 5 || z < 10 ? sand2 : sand;
    });
    S.box(0, 0, 53, 31, 7.6, 2.4, frame);
    for (let x = -18; x <= 18; x += 6) S.box(x, 0, 55.6, 1.2, 4, 0.4, frameD);
    for (const x of [-29.4, 29.4]) S.box(x, 0, 28, 1.6, 6.4, 23, frame);
    const F0 = 5.6;
    for (const [x, z] of [[-18, 13], [-13, 11], [-11, 12], [8, 11], [4, 11], [18, 29]]) { S.glint([x, F0, z], food); S.glint([x, F0, z], grain[1], 1, 0); }
    function walk(path, u, carry) {
      const n = path.length - 1, go = u < 0.5 ? u * 2 : 2 - u * 2;
      const k = min(n - 1, floor(go * n)), q = go * n - k, a = path[k], b = path[k + 1];
      const x = a[0] + (b[0] - a[0]) * q, z = a[1] + (b[1] - a[1]) * q;
      let dx = b[0] - a[0], dz = b[1] - a[1];
      const L = hypot(dx, dz) * (u < 0.5 ? 1 : -1);
      dx /= L; dz /= L;
      const at = (d, s) => [x + dx * d - dz * s, F0, z + dz * d + dx * s];
      const step = t % 4 < 2 ? 0.8 : -0.8;
      for (const m of [-2, 0, 2]) for (const s of [-1, 1]) { S.glint(at(m + step * s, s * 2), ant); S.glint(at(m + step * s, s * 3.2), ant); }
      for (const [d, r] of [[-3.6, 2], [0, 1], [3.4, 1.5]]) {
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= r * r) S.glint(at(d, 0), ant, i, j);
      }
      S.glint(at(-4.4, 0), antH, -1, -1);
      if (carry) { const g = at(6.4, 0); [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j], m) => S.glint(g, grain[m], i, j)); }
    }
    walk(main, t / 48, t < 24);
    walk(branch, ((t + 16) % 48) / 48, ((t + 16) % 48) >= 24);
    walk(top, ((t + 30) % 48) / 48, true);
    for (let k = 0; k < 12; k++) { S.glint([-23, F0, 22 + k], WHITE); if (k < 5) S.glint([-20, F0, 24 + k], WHITE); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ant_farm_iso;
},
function(){
const hand_generator_iso = (() => {
  // 手回し発電機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 47, K = 0.643;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const shell = C("#2fb8a0"), shellD = C("#17807a"), inner = C("#0f4a52", 0.4), brass = C("#ffcb3d"), brassD = C("#cf8d1e"), steel = C("#cdd4e8", 0.55), dark = C("#453a5a");
  const knob = C("#ee6a1a"), wireR = C("#d02432"), wireB = C("#453a5a"), base = C("#cc7c3e"), off = C("#dfe8f8", 0.35), on = F("#fff09a"), onC = F("#ffcb3d"), ray = H("#ffcb3d"), ray2 = H("#ffa030");
  function build(t, ph, S) {
    const a = ph * 2, power = 0.5 + 0.5 * sin(ph * 4), lit = power > 0.3;
    S.box(2, 2, -2, 35, 17, 2, base);
    for (const x of [-16, 6]) S.box(x, 0, 2, 3, 6, 2, dark);
    // 透明な緑の箱
    S.box(-5, 0, 19, 17, 8, 15, shell, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return abs(x + 5) < 13 && abs(y) < 5 ? shellD : shell;
      if (ny > 0.5) return abs(x + 5) < 14.4 && abs(z - 19) < 12.4 ? (abs(x + z - 8) < 1.2 ? shellD : inner) : shell;
      return shellD;
    });
    function gear(x, z, r, n, rot, mat) {
      for (let k = 0; k < n; k++) { const g = rot + k * TAU / n; S.ball([x + cos(g) * (r + 0.8), 8.6, z + sin(g) * (r + 0.8)], 1.5, mat); }
      S.yp(8, 9.6, ngon(x, z, r, 16), mat);
      S.ball([x, 9.8, z], r * 0.3, dark);
      for (const d of [-1, 1]) S.dot([x + cos(rot) * r * 0.65 * d, 11, z + sin(rot) * r * 0.65 * d], dark[1]);
    }
    gear(-9, 21, 6.6, 8, a, brass);
    gear(2, 13, 4.4, 6, -a * 1.5, steel);
    S.path([[-17, 8.6, 28], [-12, 8.6, 29]], H("#8af0d0"));
    // ハンドル
    const hy = sin(a) * 10, hz = 20 + cos(a) * 10;
    S.chain([[-22, 0, 20], [-27, 0, 20]], 2, 2, steel);
    S.chain([[-27, 0, 20], [-27, hy, hz]], 2.4, 2.2, steel);
    S.ball([-27, 0, 20], 2.8, dark);
    S.chain([[-27, hy, hz], [-33, hy, hz]], 3.6, 3.6, knob);
    // 導線と豆電球
    S.chain([[10, 8, 8], [14, 14, 2], [21, 14, 1], [24, 7, 3]], 1.2, 1.2, wireR);
    S.chain([[12, 2, 10], [18, -3, 4], [22, -3, 3]], 1.2, 1.2, wireB);
    S.box(25, 2, 3, 7, 7, 3, dark);
    S.cyl(25, 2, 6, 14, 5, 5, steel, (x, y, z) => (floor(z) % 3 === 0 ? dark : steel));
    S.ell(25, 2, 24, 9, 9, 10.4, lit ? on : off, (x, y, z, nx, ny, nz) => (lit ? (nx * 0.3 + ny * 0.4 + nz > 0.8 ? on : power > 0.75 && nz > 0.1 ? on : onC) : off));
    S.cyl(25, 2, 13, 18, 4.6, 6, lit ? onC : off);
    const fil = lit ? H("#ee6a1a") : H("#68678a");
    S.gl([22.6, 4.6, 17], [22.6, 4.6, 25], fil); S.gl([28, 3, 17], [28, 3, 25], fil);
    S.gl([22.6, 4.6, 25], [24.4, 4.4, 28], fil); S.gl([24.4, 4.4, 28], [26, 4, 24], fil); S.gl([26, 4, 24], [28, 3, 25], fil);
    S.glint([22, 6, 30], WHITE); S.glint([22, 6, 30], WHITE, -1, 1); S.glint([22, 6, 30], WHITE, -1, 2);
    if (lit) {
      const l = power > 0.75 ? 6 : 3;
      for (const g of [-PI, -PI * 0.75, -PI * 0.5, -PI * 0.25, 0]) {
        for (let k = 0; k < l; k++) S.glint([25, 2, 25], k < 3 ? ray : ray2, round(cos(g) * (14 + k)), round(sin(g) * (14 + k)));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hand_generator_iso;
},
function(){
const scottish_kilt_iso = (() => {
  // キルト　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 58, K = 0.807;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const red = C("#d02432"), redD = C("#a3162a"), green = C("#2f8a4a"), greenD = C("#12382e"), navy = C("#1c2c5e", 0.4), yellow = C("#ffcb3d");
  const leather = C("#733828"), leatherHi = C("#a0542c"), leatherD = C("#4a2418"), gold = C("#ffcb3d"), tassel = C("#fff8e4", 0.45), steel = C("#cdd4e8", 0.55), chain = H("#9a9fbc"), inside_ = C("#6e0f1e");
  function build(t, ph, S) {
    const s = sin(ph * 2);
    // ひだのある格子柄の布（下ほど大きく揺れる）
    const layers = 11;
    for (let i = 0; i < layers; i++) {
      const z0 = i * 4, q = 1 - (i + 0.5) / layers;
      const dx = s * q * q * 3, r0 = 25 - i * 0.95, r1 = 25 - (i + 1) * 0.95;
      S.cyl(dx, -dx, z0, z0 + 4, r0, r1, red, (x, y, z, nx, ny, nz) => {
        const a = Math.atan2(y + dx, x - dx);
        const u = (a / TAU + 1) * 18 + q * q * s * 0.35, fold = u - floor(u);
        if (nz > 0.5) return hypot(x - dx, y + dx) < r1 - 2 ? inside_ : fold < 0.22 ? redD : red;
        if (z < 2.6 && fold < 0.4) return null;
        const gu = ((a / TAU + 1) * 90) % 12, gz = (z + 2) % 12, dark = fold < 0.22;
        if ((gu > 6.4 && gu < 7.6) || (gz > 6.4 && gz < 7.6)) return yellow;
        if (gu < 4 && gz < 4) return dark ? greenD : navy;
        if (gu < 4 || gz < 4) return dark ? greenD : green;
        return dark ? redD : red;
      });
    }
    S.xf(Rz(-PI / 7));
    // ベルトとバックル
    S.cyl(0, 0, 43, 50, 15.4, 15, leather, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (hypot(x, y) < 13 ? leatherD : leatherHi) : z > 48.6 ? leatherHi : leather));
    S.box(1.4, 15.4, 46.5, 6, 1.4, 4.4, gold, (x, y, z) => (abs(x - 1.4) < 2.8 && abs(z - 46.5) < 1.8 ? leatherD : gold));
    // 小革袋と鎖
    const sway = s, bounce = t % 12 < 6 ? 0 : 1;
    for (const d of [-1, 1]) S.path([[d * 12, 14 - d * 2, 43], [d * 5 + sway, 25, 29]], chain);
    S.ell(sway, 23.5, 23, 9, 4.6, 9, leather);
    S.yp(25.5, 29, [[-10 + sway, 31], [10 + sway, 31], [9 + sway, 26], [sway, 22], [-9 + sway, 26]], leatherHi, (x, y, z) => (z > 29.6 ? steel : leatherHi));
    S.ball([sway, 29.6, 25], 1.8, gold);
    // 房飾り
    for (const d of [-6, 0, 6]) {
      const x = sway + d + sin(ph * 4 + d), z = 17 - bounce - (d === 0 ? 1 : 0);
      S.path([[sway + d * 0.8, 29, 22], [x, 29, z]], chain);
      S.cyl(x, 29, z - 1.6, z, 2, 2, steel);
      S.cyl(x, 29, z - 9, z - 1.6, 2.6, 1.4, tassel);
    }
    // 大きな留め針
    const p = s * 1.5;
    S.chain([[21 + p, 11, 27], [24 + p, 12, 8]], 1.3, 1, steel);
    S.ball([20.6 + p, 11, 30], 3.4, steel);
    S.ball([22 + p, 13, 31], 1.5, C("#3b87d4"));
    if (t % 24 < 10) S.spark([25 + p, 14, 20], t % 24 < 5 ? 1 : 2, H("#eef1fc"), H("#fff09a"));
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return scottish_kilt_iso;
}
]);
