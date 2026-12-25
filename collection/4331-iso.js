window.pixelBatch("4331-iso",[
function(){
const leaning_tower_iso = (() => {
  // 傾いた石の斜塔　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 37, OY = 59, K = 0.718;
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

  const marble = C("#e4e8f6", 0.42), shade2 = C("#b4bad4", 0.45), hole = F("#4a4466"), grass = C("#55b84e"), dirt = C("#a0542c"), roof = C("#d02432"), bell = C("#ffcb3d");
  const ink = H("#2b2438"), wing = H("#453a5a"), pale = H("#9a9fbc");
  function axis(x, y, z, a) {
    const l = hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = cos(a), s = sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function build(t, ph, S) {
    S.zp(-4, 0, ngon(0, 0, 22, 14), dirt, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > -1.5 ? grass : dirt));
    S.xf(axis(1, 1, 0, 0.24), [0, 0, 0]);
    const ang = (x, y) => Math.atan2(y, x) / TAU;
    S.cyl(0, 0, 0, 10, 13.5, 13.5, marble, (x, y, z) => {
      const u = ((ang(x, y) * 10) % 1 + 1) % 1;
      return z > 1 && z < 8 && abs(u - 0.5) < 0.26 - max(0, z - 5.5) * 0.09 ? shade2 : marble;
    });
    for (let f = 0; f < 3; f++) {
      const z0 = 10 + f * 9;
      S.cyl(0, 0, z0, z0 + 2, 14.4, 14.4, marble);
      S.cyl(0, 0, z0 + 2, z0 + 9, 11.8, 11.8, marble, (x, y, z) => {
        const u = ((ang(x, y) * 12) % 1 + 1) % 1, h = z - z0 - 2;
        return abs(u - 0.5) < 0.32 - max(0, h - 4) * 0.12 && h > 0.6 && h < 6.2 ? hole : marble;
      });
    }
    S.cyl(0, 0, 37, 39, 14.4, 14.4, marble);
    // 鐘の吊るされた最上階
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7 + 0.34;
      if (cos(a - PI / 4) > 0.75) continue;
      S.cyl(cos(a) * 9.5, sin(a) * 9.5, 39, 54, 1.6, 1.6, marble);
    }
    const sw = sin(ph * 2) * 0.55;
    const bx = sin(sw) * 5, bz = 49 - cos(sw) * 5;
    S.chain([[0, 0, 54], [bx * 0.7, -bx * 0.7, bz + 1]], 0.8, 0.8, shade2);
    S.ell(bx * 0.7, -bx * 0.7, bz - 0.5, 3.4, 3.4, 3.6, bell);
    S.cyl(bx, -bx, bz - 4, bz - 2.4, 4.2, 3.4, bell);
    S.cyl(0, 0, 54, 56, 11, 11, marble);
    S.cyl(0, 0, 56, 65, 9.6, 1, roof);
    S.ball([0, 0, 66], 1.6, bell);
    S.xf(null);
    // 周りを飛ぶ鳥
    for (let k = 0; k < 3; k++) {
      const a = ph + k * TAU / 3;
      const p = [cos(a) * 21 + 3, sin(a) * 21 - 3, 36 + k * 8 + sin(a * 2) * 2];
      const up = (t + k * 3) % 8 < 4 ? -2 : 1;
      for (const [dx, dy, c] of [[0, 0, ink], [1, 0, ink], [-1, up / 2, wing], [2, up / 2, wing], [-2, up, ink], [3, up, ink], [0, 1, pale], [1, 1, pale]]) S.dot(p, c, dx, round(dy));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return leaning_tower_iso;
},
function(){
const ox_cart_gissha_iso = (() => {
  // 牛車　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38, OY = 60, K = 0.705;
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

  const wood = C("#a0542c"), woodD = C("#733828"), red = C("#d02432"), blind = C("#55b84e"), blindD = C("#2f8a4a"), gold = C("#ffcb3d");
  const roof = C("#453a5a"), roofD = C("#2b2438"), ox = C("#3a3448", 0.5), oxL = C("#6a5c82"), muzzle = C("#8a7a9c"), horn = C("#f4e4c0"), hoof = F("#3a3550"), white = F("#ffffff"), ink = F("#17121f");
  function build(t, ph, S) {
    const jolt = t % 12 < 6 ? 0 : 0.8, rot = ph / 4;
    function wheel(x) {
      S.xp(x - 1.4, x + 1.4, ngon(-14, 15, 15, 20), wood, (lx, ly, lz, nx) => {
        const dy = ly + 14, dz = lz - 15, r = hypot(dy, dz);
        if (r > 12) return r > 13.6 ? roofD : wood;
        if (r < 3.6) return gold;
        const a = ((Math.atan2(dz, dy) - rot) / (PI / 4) % 1 + 1) % 1;
        return min(a, 1 - a) * r * PI / 4 < 1.1 ? wood : null;
      });
      S.ball([x + 1.6, -14, 15], 1.8, gold);
    }
    wheel(-14);
    // 屋形
    S.box(0, -15, 29 + jolt, 11, 14, 12, wood, (x, y, z, nx, ny) => {
      const h = z - jolt;
      if (h < 21) return (floor(x + y) % 4 + 4) % 4 < 2 ? red : woodD;
      if (h < 23 || h > 39) return gold;
      if (nx > 0.5) return abs(y + 15) < 8 && h > 26 && h < 37 ? (h > 35 ? red : floor(h) % 2 ? blind : blindD) : abs(y + 15) < 9.4 && h > 25 && h < 38 ? woodD : wood;
      if (ny > 0.5) return abs(x) < 8 && h < 37 ? (h > 34 ? red : abs(x) < 0.8 ? gold : floor(h) % 2 ? blind : blindD) : wood;
      return wood;
    });
    // 唐破風の屋根
    const z = 41 + jolt, top = [[-17, z + 1], [-12, z + 0.5], [-7, z + 5], [0, z + 9], [7, z + 5], [12, z + 0.5], [17, z + 1]];
    for (let i = 0; i < top.length - 1; i++) {
      const a = top[i], b = top[i + 1];
      S.yp(-33, 2, [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + 4], [a[0], a[1] + 4]], roof, (x, y, lz, nx, ny) => (ny > 0.5 ? gold : (floor(y) % 5 + 5) % 5 === 0 ? roofD : roof));
    }
    S.chain([[0, -33, z + 13], [0, 2, z + 13]], 2, 2, roofD);
    S.ball([0, 3, z + 13], 2.4, gold);
    wheel(14);
    // 轅
    for (const x of [-9, 9]) S.chain([[x, -2, 19 + jolt], [x * 0.95, 10, 21], [x * 0.9, 22, 24]], 1.4, 1.4, red);
    // 牛
    const sw = sin(ph * 2) * 3, nod = t % 24 < 12 ? 0 : 1, step = t % 24 < 12;
    S.chain([[0, 4, 24], [3, -1, 19], [3 + sw, -1, 9]], 1.5, 1.1, ox);
    S.ball([3 + sw, -1, 8], 2.4, roofD);
    S.ell(0, 16, 20, 8.6, 14, 9.4, ox);
    for (const [x, y, up] of [[-5, 7, step], [5, 7, !step], [-5, 25, !step], [5, 25, step]]) {
      S.cyl(x, y + (up ? 1.5 : 0), up ? 4 : 1.5, 17, 2.6, 3.4, ox);
      S.cyl(x, y + (up ? 1.5 : 0), up ? 2 : 0, up ? 4.6 : 2.6, 3, 3, hoof);
    }
    S.xp(-9.4, 9.4, [[19, 27], [23, 27], [23, 33], [19, 33]], red, (x, y, lz) => (abs(x) < 8.4 ? null : floor(lz) % 3 === 0 ? gold : red));
    S.ell(0, 21, 26.5, 7.8, 3, 4, red);
    S.ell(0, 31, 24 - nod, 6.8, 7, 7, ox);
    S.ell(0, 36, 20.5 - nod, 4.8, 4.6, 3.8, muzzle);
    for (const x of [-1.8, 2.4]) S.dot([x, 40.6, 21 - nod], ink[0]);
    for (const d of [-1, 1]) {
      S.chain([[d * 4, 29, 29 - nod], [d * 9, 29, 32 - nod], [d * 8, 30, 37 - nod]], 1.8, 0.8, horn);
      S.ell(d * 7.6, 28, 25 - nod, 3, 1.8, 2, oxL);
    }
    for (const x of [-4, 4.4]) { S.ball([x, 36.4, 26 - nod], 1.7, white); S.dot([x + 0.5, 38.4, 26 - nod], ink[0]); }
    S.ball([0, 35, 14 - nod], 2.4, gold);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ox_cart_gissha_iso;
},
function(){
const autogyro_iso = (() => {
  // ジャイロコプター　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 62, K = 0.835;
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

  const red = C("#d02432"), redHi = C("#ec3d3c"), white = C("#eef1fc"), metal = C("#9a9fbc"), tire = C("#3a3550"), hub = C("#cdd4e8"), yellow = C("#ffcb3d");
  const jacket = C("#2a52a0"), skin = C("#f2b48c", 0.4), glass = C("#6cc4ee", 0.4), ink = F("#17121f"), wind = H("#cdd4e8");
  function build(t, ph, S) {
    const bob = 2 * sin(ph);
    S.mv(0, 0, bob);
    // 尾部と尾翼
    S.chain([[0, -10, 16], [0, -30, 20]], 2.4, 1.6, metal);
    S.xp(-1.2, 1.2, [[-36, 16], [-27, 17], [-30, 36], [-37, 37]], red, (x, y, z) => (z > 31 ? white : red));
    S.box(0, -28, 20, 9, 3.2, 1, redHi);
    // 降着装置
    for (const d of [-1, 1]) {
      S.chain([[d * 4, 0, 11], [d * 12, -2, 4]], 1, 1, metal);
      S.xp(d * 12.5 - 1.8, d * 12.5 + 1.8, ngon(-2, 4, 4.6, 14), tire, (x, y, z, nx) => (nx > 0.5 && hypot(y + 2, z - 4) < 1.8 ? hub : tire));
    }
    S.chain([[0, 13, 10], [0, 18, 4]], 1, 1, metal);
    S.xp(-1.4, 1.4, ngon(18, 3.4, 3.4, 12), tire);
    // 支柱
    S.chain([[0, -5, 18], [0, -1, 39]], 1.6, 1.6, metal);
    S.chain([[0, -13, 18], [0, -3, 33]], 1, 1, metal);
    // 機体
    S.ell(0, 3, 15, 8, 18, 7, red, (x, y, z) => (z > 19.6 && y < 10 && y > -9 ? null : z > 13 && z < 15.5 ? white : z > 18 ? redHi : red));
    S.ell(0, 1, 19, 6, 8, 1.6, tire);
    S.ell(0, -1, 23, 4.6, 4.2, 5, jacket);
    S.ball([0, 0, 31], 4.6, yellow);
    S.ell(0, 3, 30, 3.2, 2.4, 2.6, skin);
    S.dot([1.4, 5.6, 30.6], ink[0]);
    S.yp(9.4, 10.6, [[-5, 19], [5, 19], [3.6, 27], [-3.6, 27]], glass);
    S.chain([[4, 2, 23], [3, 9, 22]], 1.6, 1.3, jacket);
    // 後ろの推進プロペラ
    for (let k = 0; k < 2; k++) {
      S.xf(Ry(t * PI / 6 + k * PI), [0, -15, 18], [0, 0, bob]);
      S.box(0, -15, 25, 1.8, 0.7, 7, metal, (x, y, z) => (z > 29.4 ? yellow : metal));
    }
    S.mv(0, 0, bob);
    S.ball([0, -15, 18], 2.6, hub);
    for (let k = 0; k < 3; k++) S.glint([4, -18, 14 + k * 5 + (t % 3)], wind);
    // 上の回転翼
    for (let k = 0; k < 2; k++) {
      S.xf(Rz(t * PI / 8 + k * PI), [0, -1, 40], [0, 0, bob]);
      S.box(14, -1, 40.6, 14, 2.4, 0.8, metal, (x) => (x > 22.5 ? yellow : white));
    }
    S.mv(0, 0, bob);
    S.ell(0, -1, 41.6, 3.2, 3.2, 2.4, red);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return autogyro_iso;
},
function(){
const fish_creel_iso = (() => {
  // 魚籠　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 56, K = 0.85;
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

  const bamboo = C("#cc7c3e"), bamboo2 = C("#a0542c"), bambooHi = C("#eeb066"), rim = C("#a0542c"), dark = C("#4a2418"), cord = C("#2a52a0");
  const silver = C("#b4bcd8", 0.45), back = C("#3b87d4"), belly = C("#eef1fc"), fin = C("#9a9fbc"), ink = F("#17121f"), white = F("#ffffff");
  const water = H("#6cc4ee"), water2 = H("#c6f0ff"), ground = C("#55b84e");
  function weave(x, y, z) {
    const u = floor((Math.atan2(y, x) / TAU + 1) * 30), v = floor(z / 2.6);
    if ((z % 7.8) < 1.1) return bamboo2;
    return (u + v) % 2 ? bamboo : u % 4 < 2 ? bambooHi : bamboo2;
  }
  function build(t, ph, S) {
    const flip = sin(t * PI / 4), jy = 2.4 * sin(ph * 2);
    S.zp(-3, 0, ngon(0, 0, 25, 16), ground);
    for (const [z0, z1, r0, r1] of [[0, 4, 16.5, 19.5], [4, 10, 19.5, 19], [10, 17, 19, 15], [17, 23, 15, 10], [23, 28, 10, 11.5]]) S.cyl(0, 0, z0, z1, r0, r1, bamboo, weave);
    S.cyl(0, 0, 28, 30.4, 13, 13, rim, (x, y, z, nx, ny, nz) => (nz > 0.5 && hypot(x, y) < 10.4 ? dark : floor(Math.atan2(y, x) * 5) % 2 ? rim : bamboo));
    S.cyl(0, 0, 0, 2.6, 18, 18, rim);
    // 腰紐
    S.cyl(0, 0, 14.6, 17.6, 17.4, 16, cord, (x, y, z, nx, ny, nz) => (nz > 0.5 ? null : cord));
    S.ball([13, 12, 15], 3.2, cord);
    S.chain([[14, 13, 14], [18, 16 + sin(ph), 7], [20, 18 + sin(ph), 1]], 1.6, 1.2, cord);
    S.chain([[14, 13, 14], [15, 18, 4], [13, 22, 1]], 1.5, 1.2, cord);
    // 口から跳ねる銀の小魚
    S.chain([[1, -1, 28], [0, 0, 36 + jy], [-3, 3, 43 + jy]], 4.6, 6.4, silver);
    S.chain([[-3, 3, 43 + jy], [-6, 6, 47 + jy], [-9, 9, 47.5 + jy]], 6.4, 3.4, silver);
    S.chain([[1, -3.4, 33 + jy], [-3, 0, 45 + jy], [-8, 6, 51 + jy]], 2.4, 2.2, back);
    S.ball([-8.6, 9.4, 46.5 + jy], 3.6, belly);
    for (const [x, y] of [[-10.6, 12.6], [-5.6, 11.4]]) { S.ball([x, y, 49.6 + jy], 1.9, white); S.dot([x + 0.5, y + 1.4, 50 + jy], ink[0]); }
    S.path([[-11.6, 13, 45 + jy], [-8.4, 12.6, 44.4 + jy]], H("#733828"));
    S.chain([[1, -2, 29], [5 + flip * 3, -5 - flip * 3, 36 + flip * 2]], 3, 1.4, silver);
    for (const d of [-1, 1]) S.chain([[5 + flip * 3, -5 - flip * 3, 36 + flip * 2], [10 + flip * 4 + d * 2, -9 - flip * 4, 37 + flip * 4 + d * 6]], 2, 1, fin);
    S.chain([[1, 4, 39 + jy], [6, 9, 36 + jy]], 2, 0.9, fin);
    // 水しぶき
    for (const [vx, vy, off] of [[-16, 6, 0], [14, -6, 8], [-6, 16, 16], [16, 4, 4]]) {
      const u = ((t + off) % 24) / 24;
      const p = [vx * u, vy * u + 1, 31 + 24 * u - 30 * u * u];
      S.glint(p, water); S.glint(p, water2, 0, -1);
      if (u < 0.5) { S.glint(p, H("#3b87d4"), 1, 0); S.glint(p, water, 0, 1); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fish_creel_iso;
},
function(){
const paste_brush_pail_iso = (() => {
  // 刷毛とのり桶　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 63, K = 0.807;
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

  const wood = C("#cc7c3e"), woodD = C("#a0542c"), woodHi = C("#eeb066"), band = C("#68678a"), paste = C("#eef1fc", 0.3), pasteLo = C("#cdd4e8", 0.34);
  const hair = C("#f4e4c0", 0.42), hair2 = C("#d8c09a", 0.45), handle = C("#b86a34"), pin = C("#733828");
  function build(t, ph, S) {
    const lift = 8 - 8 * cos(ph);
    S.cyl(0, 0, 0, 20, 19, 21.5, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = hypot(x, y);
        if (r > 18) return woodHi;
        return hypot(x - 2 - sin(ph) * 2, y - 1) < 8 && hypot(x - 2 - sin(ph) * 2, y - 1) > 6 ? pasteLo : paste;
      }
      if ((z > 3 && z < 5.6) || (z > 14 && z < 16.6)) return band;
      const u = ((Math.atan2(y, x) / TAU + 1) * 22) % 1;
      return u < 0.12 ? woodD : wood;
    });
    S.mv(0, 0, lift);
    // 毛（下端は不ぞろい）
    S.yp(-3.6, 3.6, [[-11, 27], [-11, 18], [-8, 13], [8, 13], [11, 18], [11, 27]], hair, (x, y, z) => {
      const u = ((floor(x) % 5) + 5) % 5;
      if (z < 15.4 && u === 1) return null;
      return u === 0 ? hair2 : hair;
    });
    S.box(0, 0, 30, 12.5, 4.6, 3.4, woodD, (x, y, z, nx, ny) => (ny > 0.5 && abs(z - 30) < 0.8 ? pin : woodD));
    for (const x of [-7, 0, 7]) S.ball([x, 4.6, 30], 1.1, woodHi);
    S.chain([[0, 0, 33], [3, -3, 39], [9, -8, 48]], 3, 3.6, handle);
    S.ball([9, -8, 48], 3.9, handle);
    S.xf(null);
    // とろりと垂れる糊
    if (lift > 3.4) {
      const end = max(20.5, 13 + lift - 3 - lift * 0.5 + sin(ph * 2) * 1.5);
      S.chain([[-3, 3, 13 + lift], [-3, 3, end]], 2, 1.3, paste);
      S.ell(-3, 3, end, 2.4, 2.4, 2.8, paste);
      S.ell(-3, 3, 20.2, 2 + lift * 0.28, 2 + lift * 0.28, 1.2, paste);
      S.ell(5, 3, 13 + lift, 3, 2.6, 2.4, paste);
    } else S.ell(0, 0, 19.6, 13, 6, 2.4, paste);
    const u = (t % 16) / 16;
    if (lift > 8) { S.glint([6, 3, 13 + lift - u * u * (lift - 2)], WHITE); S.glint([6, 3, 13 + lift - u * u * (lift - 2)], H("#cdd4e8"), 0, 1); }
    S.spark([-10, 12, 21], t % 24 < 12 ? 1 : 2, WHITE, H("#c6f0ff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return paste_brush_pail_iso;
},
function(){
const flint_steel_iso = (() => {
  // 火打ち石　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 61, K = 0.952;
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

  const flint = C("#5a5678", 0.5), flintHi = C("#9a9fbc"), flintD = C("#3a3550", 0.5), iron = C("#7c80a0"), ironHi = C("#cdd4e8"), leather = C("#453a5a");
  const straw = [C("#cf8d1e"), C("#ffcb3d"), C("#cc7c3e"), C("#d8c09a")], nest = C("#a8741e");
  const flame = F("#ee6a1a"), flameIn = F("#ffcb3d"), core = F("#fff09a"), s1 = H("#fff09a"), s2 = H("#ffa030"), s3 = H("#ee6a1a");
  const GAP = [9, 10, 11, 11, 10, 9, 6, 3, 0, 0, 1, 3, 4, 5, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9];
  function build(t, ph, S) {
    const c = t % 24, gap = GAP[c], lit = c >= 9 && c < 22;
    // 麻くず
    S.ell(0, 0, 0.5, 17, 17, 4.5, nest);
    for (let k = 0; k < 46; k++) {
      const a = k * 2.4, r = 3 + (k * 7 % 14), b = a * 1.7;
      const x = cos(a) * r, y = sin(a) * r, z = 2 + (k % 4) + max(0, 14 - r) * 0.15;
      S.chain([[x, y, z], [x + cos(b) * 8, y + sin(b) * 8, z + (k % 3) - 0.5]], 0.9, 0.7, straw[k % 4]);
    }
    const size = lit ? [2, 3, 5, 7, 9, 10, 11, 11, 10, 8, 6, 4, 2][c - 9] : 0;
    if (size) {
      const w = sin(t * PI / 2) * 1.6;
      S.chain([[1, 2, 5], [1, 2, 5 + size * 0.5]], size * 0.55, size * 0.45, flame);
      S.chain([[1, 2, 5 + size * 0.5], [1 + w, 2 - w, 5 + size * 1.5]], size * 0.45, 0.6, flame);
      S.chain([[3, 4, 5], [3 + w * 0.4, 4, 5 + size * 0.8]], size * 0.34, 0.8, flameIn);
      S.ball([5, 6, 5], size * 0.22, core);
    } else S.glint([2, 3, 7], c < 9 && c > 6 ? s2 : s3);
    // 火打ち石（左）
    const fx = -13 - gap * 0.8;
    S.mv(fx, 0, 30);
    S.zp(-6, 4, [[-11, -4], [-5, -9], [6, -7], [11, 0], [4, 8], [-8, 7]], flint, (x, y, z, nx, ny, nz) => (nz > 0.5 ? flintHi : ny > 0.5 && x < -1 ? flintD : flint));
    S.zp(4, 9, [[-7, -4], [1, -6], [6, 0], [1, 4], [-6, 3]], flint, (x, y, z, nx, ny, nz) => (nz > 0.5 ? flintHi : flint));
    S.zp(-10, -6, [[-6, -3], [4, -4], [6, 2], [-3, 4]], flintD);
    S.path([[-6, 7.6, 3], [0, 7.6, -1], [2, 6, -5]], flintHi[2]);
    // 打ち金（右・半月形）
    S.mv(4 + gap * 0.8, 0, 30);
    const half = [[0, -15]];
    for (let i = 1; i < 8; i++) half.push([15 * sin(i * PI / 8), -15 * cos(i * PI / 8)]);
    half.push([0, 15]);
    S.yp(-3.6, 3.6, half, iron, (x, y, z, nx, ny) => {
      const r = hypot(x, z / 1);
      if (x < 2.4) return ironHi;
      return ny > 0.5 && abs(r - 11.4) < 0.8 ? ironHi : iron;
    });
    S.chain([[11, 0, -6], [13.5, 0, 0], [11, 0, 6]], 3, 3, leather);
    S.xf(null);
    // 火花
    const hit = [-3, 3, 30];
    if (c >= 8 && c < 17) {
      const u = c - 8;
      for (let k = 0; k < 11; k++) {
        const a = k * 0.62 - 1.9 + (k % 2) * 0.3, sp = 2 + (k % 3);
        const dx = cos(a) * sp * u * 0.9, dz = -sin(a) * sp * u * 0.7 - u * u * 0.3;
        const p = [hit[0] + dx * 0.5, hit[1] - dx * 0.5 + (k % 3), max(3, hit[2] + dz)];
        S.glint(p, u < 3 ? s1 : s2); S.glint(p, s3, -round(cos(a)), -round(sin(a)));
      }
      if (u < 3) S.spark(hit, 6 - u, H("#ffcb3d"), s3);
      if (u > 1 && u < 7) S.spark([-1, 3, 27 - u * 3], 1, s2, s3);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return flint_steel_iso;
},
function(){
const sensitive_plant_iso = (() => {
  // オジギソウ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 61, K = 0.705;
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

  const soil = C("#a0542c"), soil2 = C("#733828"), stem = C("#2f8a4a"), leafA = C("#55b84e"), leafB = C("#3d9a52"), leafHi = C("#8ed45e");
  const pink = C("#ff94c0", 0.45), pinkD = C("#e0599a"), tip = H("#ffd0e2"), dot = H("#fff09a");
  function build(t, ph, S) {
    const front = t < 24 ? t / 2 : (48 - t) / 2;
    S.ell(0, 0, 0, 19, 19, 5.5, soil, (x, y, z) => (z < 0 ? null : (floor(x / 3) + floor(y / 3) * 2) % 5 === 0 ? soil2 : soil));
    S.chain([[0, 0, 3], [-1, -1, 18], [0, 0, 32], [-2, -2, 46]], 1.8, 1.2, stem);
    function frond(base, end, delay) {
      const dx = end[0] - base[0], dy = end[1] - base[1], L = hypot(dx, dy), ux = dx / L, uy = dy / L;
      const at = q => [base[0] + dx * q, base[1] + dy * q, base[2] + (end[2] - base[2]) * q + sin(q * PI) * 3];
      S.chain([base, at(0.5), end], 1, 0.8, stem);
      for (let k = 0; k < 6; k++) {
        const b = at(1 - k * 0.155);
        const fold = max(0, min(1, (front - k - delay) / 3));
        const spread = 1.45 - fold * 1.15, l = 8.6 - (k === 0 ? 2 : 0) - (k > 4 ? 1 : 0);
        for (const side of [-1, 1]) {
          const ex = ux * cos(spread) - side * uy * sin(spread), ey = uy * cos(spread) + side * ux * sin(spread);
          const e = [b[0] + ex * l, b[1] + ey * l, b[2] + 0.6 + fold * 4.4];
          S.chain([[b[0] + ex * 2, b[1] + ey * 2, b[2] + 0.4], e], 1.9, 1.3, side < 0 ? leafA : leafB, null, 1);
          S.ln([b[0] + ex * 3, b[1] + ey * 3, b[2] + 2.4], [e[0], e[1], e[2] + 1.6], leafHi[2]);
        }
      }
    }
    frond([0, 0, 13], [-8, 26, 11], 0);
    frond([0, 0, 14], [26, -8, 13], 1);
    frond([0, 0, 29], [-24, 9, 33], 1);
    frond([0, 0, 30], [15, -23, 34], 2);
    frond([-1, -1, 40], [13, 12, 49], 2);
    function flower(c, r) {
      for (let k = 0; k < 22; k++) {
        const z = 1 - (k + 0.5) / 12, q = Math.sqrt(max(0, 1 - z * z)), a = k * 2.4 + 0.05 * sin(ph * 2 + k);
        const l = r + 2.6;
        const p = [c[0] + cos(a) * q * l, c[1] + sin(a) * q * l, c[2] + z * l];
        S.ln(c, p, k % 2 ? pink[2] : pinkD[2]);
        if (k % 2) S.dot(p, tip);
      }
      S.ball(c, r, pink, (x, y, z) => ((floor(x) + floor(y) + floor(z)) % 3 === 0 ? pinkD : pink));
      S.glint([c[0] + 1, c[1] + 1, c[2] + r], dot);
    }
    const s = sin(ph);
    S.chain([[0, 0, 30], [-10 + s, -10 - s, 53]], 0.9, 0.9, stem);
    flower([-10 + s, -10 - s, 55], 5);
    S.chain([[0, 0, 14], [13 - s, 13 + s, 29]], 0.9, 0.9, stem);
    flower([13 - s, 13 + s, 31], 4.4);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sensitive_plant_iso;
},
function(){
const balloon_vine_iso = (() => {
  // フウセンカズラ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 59, K = 0.595;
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

  const vine = C("#3d8a3e"), leafA = C("#55b84e"), leafB = C("#2f8a4a"), pod = C("#a4e06a", 0.45), podR = C("#6cb846"), seed = C("#2b2438"), heart = F("#fff8e4");
  const post = C("#a0542c"), vein = H("#1f5e3e"), sparkC = H("#fff09a");
  function build(t, ph, S) {
    const at = (s, d, z) => [s + d, -s + d, z]; // s:画面の左右　d:手前奥
    for (const s of [-24, 24]) { S.cyl(s, -s, 0, 55, 1.6, 1.6, post); S.zp(-2, 0, ngon(s, -s, 5, 8), post); }
    const line = [[-24, 0, 52], [-16, 1, 55], [-8, -1, 51], [0, 0, 55], [8, 1, 51], [16, -1, 55], [24, 0, 52]].map(p => at(...p));
    S.chain(line, 1.5, 1.5, vine);
    for (const [s, dir] of [[-17, -1], [15, 1]]) {
      const pts = [];
      for (let k = 0; k <= 12; k++) { const a = k * 0.7, r = 4.6 - k * 0.32; pts.push(at(s + dir * (4 + cos(a) * r), 2, 46 + sin(a) * r)); }
      S.path([at(s, 1, 53)].concat(pts), vine[2]);
    }
    function leaf(s, d, z, dir) {
      const q = (a, b) => { const p = at(s + dir * a, d + b, z); return [p[0], p[1]]; };
      const pts = [q(0, 0), q(3, -4), q(11, 0), q(3, 4)];
      S.zp(z, z + 1.4, pts, leafA, (x, y) => ((x + y) / 2 - d < 0 ? leafB : leafA));
      S.ln(at(s, d, z + 2), at(s + dir * 9, d, z + 2), vein);
    }
    leaf(-12, 3, 56, 1); leaf(14, -2, 57, -1); leaf(-24, 2, 53, 1); leaf(3, -5, 58, 1); leaf(20, 3, 50, -1);
    function swing(s, d, len, off) {
      const a = 0.16 * sin(ph * 2 + off);
      const p = at(s + sin(a) * len, d, 53 - cos(a) * len);
      S.path([at(s, d, 53), p], vine[1]);
      return p;
    }
    const ribs = c => (x, y) => {
      const u = ((Math.atan2(y - c[1], x - c[0]) / TAU + 1.02) * 6) % 1;
      return u < 0.12 ? podR : pod;
    };
    function balloon(p, r) {
      const c = [p[0], p[1], p[2] - r];
      S.ell(c[0], c[1], c[2], r, r, r * 1.08, pod, ribs(c));
      S.ball([c[0], c[1], c[2] - r * 1.05], 1.4, podR);
      S.ball([p[0], p[1], p[2] - 0.6], 1.6, vine);
      S.glint([c[0] - r * 0.2, c[1] + r * 0.6, c[2] + r * 0.6], WHITE);
    }
    balloon(swing(-18, 1, 10, 0), 8);
    balloon(swing(18, 0, 7, 2), 8);
    balloon(swing(-8, 3, 29, 4), 7.6);
    const p = swing(9, 5, 23, 1);
    const open = max(0, min(1, t < 24 ? (t - 8) / 6 : (40 - t) / 6));
    if (open < 0.1) balloon(p, 9);
    else {
      const gap = 1 + open * 6;
      for (const d of [-1, 1]) {
        const c = [p[0] + d * gap, p[1] - d * gap, p[2] - 10];
        S.ell(c[0], c[1], c[2], 6, 6, 10, pod, (x, y, z) => ((x - y - c[0] + c[1]) * d < -1 ? null : ribs(c)(x, y)));
      }
      const c = [p[0] + 1, p[1] + 1, p[2] - 13 - open * 3];
      S.path([p, c], vine[2]);
      S.ball(c, 5.8, seed, (x, y, z) => {
        const u = ((x - c[0]) - (y - c[1])) * 0.62, v = z - c[2] + (x - c[0] + y - c[1]) * 0.12 - 0.6;
        const lobes = hypot(abs(u) - 1.7, v - 1) < 2.2, tipPart = v < 1 && v > -3.4 && abs(u) < (v + 3.4) * 0.85;
        return lobes || tipPart ? heart : seed;
      });
      if (open >= 1) S.spark([c[0] + 9, c[1] - 7, c[2] - 6], t % 6 < 3 ? 1 : 2, sparkC, H("#ffcb3d"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return balloon_vine_iso;
},
function(){
const infusion_pump_iso = (() => {
  // 輸液ポンプ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 65, K = 0.705;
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

  const steel = C("#b4bcd8", 0.5), tire = C("#3a3550"), case_ = C("#eef1fc", 0.4), trim = C("#cdd4e8", 0.45), screen = F("#12382e"), green = H("#a4e06a"), green2 = H("#55b84e");
  const bag = C("#dfe8f8", 0.3), liquid = C("#8ed4f4", 0.35), tube = C("#c6f0ff", 0.35), metal = C("#68678a"), red = C("#d02432"), amber = C("#ffcb3d"), blue = C("#3b87d4"), drop = H("#3b87d4");
  function build(t, ph, S) {
    // 支柱と脚
    for (const [x, y] of [[20, 2], [-12, 14], [2, -20], [-18, -8], [12, 18]]) {
      S.chain([[0, -6, 4], [x, y - 6, 3]], 1.8, 1.4, steel);
      S.ball([x, y - 6, 1.6], 2.4, tire);
    }
    S.cyl(0, -8, 3, 72, 1.8, 1.8, steel);
    S.chain([[-10, -8, 71], [13, -8, 71]], 1.1, 1.1, steel);
    // 点滴バッグ
    S.box(10, -6, 59, 6.4, 3, 9.5, bag, (x, y, z) => (z < 61 ? liquid : abs(z - 65) < 0.8 ? metal : bag));
    S.box(10, -6, 68.6, 4, 2, 1.2, trim);
    S.cyl(10, -6, 44, 50, 2.4, 2.4, bag);
    S.ball([10, -6, 45 + (8 - (t % 8)) * 0.6], 1, liquid);
    // 本体
    S.box(-2, -3, 33, 17, 7, 13, case_, (x, y, z, nx, ny) => (ny > 0.5 && (x < -17.6 || x > 13.6 || z < 21.5 || z > 44.5) ? trim : case_));
    S.box(-4, 4.4, 39, 13, 0.6, 5.4, screen);
    const wave = u => (u < 2 ? 38 + u : u < 4 ? 40 - (u - 2) * 2.4 : u < 5 ? 35.2 + (u - 4) * 2.8 : 38);
    let prev = null;
    for (let x = 0; x <= 23; x++) {
      const p = [-15.5 + x, 5.6, wave((x + t / 2) % 12) + 0.6];
      if (prev) S.gl(prev, p, green);
      prev = p;
    }
    for (let k = 0; k < 3; k++) S.glint([-15 + k * 3, 5.6, 43], k === floor(t / 4) % 3 ? green : green2);
    // 回転部
    S.yp(3, 5.4, ngon(-8, 27, 7, 18), metal);
    S.yp(5.4, 6, ngon(-8, 27, 4.6, 14), blue);
    for (let k = 0; k < 3; k++) { const a = ph * 2 + k * TAU / 3; S.ball([-8 + cos(a) * 4, 6.6, 27 - sin(a) * 4], 1.8, case_); }
    S.ball([-8, 7, 27], 1.2, steel);
    S.box(3, 4.6, 29.5, 3, 0.8, 2.2, C("#55b84e"));
    S.box(10.5, 4.6, 29.5, 2.6, 0.8, 2.2, red);
    S.box(6.6, 4.6, 24, 7, 0.8, 1.6, amber);
    S.ball([13, 4, 44.5], 1.4, t % 16 < 8 ? C("#a4e06a") : C("#1f5e3e"));
    // 透明な管
    const inPath = [[10, -5, 44], [15, -1, 36], [19, 3, 24], [12, 7, 17], [0, 7, 18], [-8, 7, 20]];
    const outPath = [[-15, 5, 27], [-20, 7, 22], [-20, 10, 12], [-12, 14, 3], [0, 17, 1.5], [12, 14, 1.5]];
    for (const path of [inPath, outPath]) {
      S.chain(path, 1.1, 1.1, tube);
      for (let k = 0; k < 3; k++) {
        const q = (((t + k * 8) % 24) / 24) * (path.length - 1), i = floor(q), f = q - i;
        const p = [0, 1, 2].map(j => path[i][j] + (path[i + 1][j] - path[i][j]) * f);
        S.dot([p[0] + 0.8, p[1] + 0.8, p[2] + 0.8], drop); S.dot([p[0] + 0.8, p[1] + 0.8, p[2] + 0.8], drop, 1, 0);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return infusion_pump_iso;
},
function(){
const arm_sling_iso = (() => {
  // 三角巾の腕つり　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 60, K = 0.756;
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

  const shirt = C("#3b87d4"), shirtD = C("#2a52a0"), skin = C("#f2b48c", 0.42), hair = C("#a0542c"), ink = F("#17121f"), white = F("#ffffff"), blush = H("#ff94c0");
  const cloth = C("#f1f3fc", 0.34), clothD = C("#cdd4e8", 0.4), band = C("#f4e4c0", 0.4), bandD = C("#d8c09a"), cross = C("#55b84e"), crossHi = H("#a4e06a"), line = H("#d58a66");
  function build(t, ph, S) {
    const s = sin(ph);
    // 胴と頭
    S.zp(0, 8, ngon(0, 0, 18, 16, 12), shirtD);
    S.cyl(0, 0, 8, 26, 14, 13, shirt);
    S.ell(0, 0, 26, 18, 10, 9, shirt);
    for (const x of [-16, 16]) S.chain([[x, 0, 27], [x * 1.12, 2, 14]], 4.4, 3.6, shirt);
    S.cyl(0, 1, 31, 38, 4.6, 4.6, skin);
    S.ell(0, 1, 46, 10.6, 10, 10.4, skin);
    S.ell(0, -0.6, 50, 11.6, 11, 8.6, hair, (x, y, z) => (z > 51.5 || y < 1 ? hair : null));
    for (const x of [-11, 11]) S.ell(x, 1, 45, 2, 2.6, 3, skin);
    for (const x of [-4.2, 4.6]) {
      S.ell(x, 9.8, 46.5, 1.6, 1.4, 2, ink); S.dot([x - 0.3, 11.6, 47.6], white[0]);
      S.dot([x * 1.4, 10, 43], blush); S.dot([x * 1.4, 10, 43], blush, 1, 0);
    }
    S.path([[-1.6, 11.6, 41.6], [1.6, 11.6, 41.6]], line);
    // 首からの肩ひも
    S.chain([[-4, 7, 34], [-12, 11, 28], [-18 + s, 13, 22]], 1.6, 2.4, cloth);
    S.chain([[5, 7, 34], [12, 11, 29], [19 + s, 13, 23]], 1.6, 2.4, cloth);
    // 三角巾の袋
    S.yp(10, 15, [[-20 + s, 22], [-4 + s, 8], [3 + s, 7], [20 + s, 23]], cloth, (x, y, z) => (z < 11 || abs(x - s - (z - 8) * 0.9) < 0.8 ? clothD : cloth));
    // 包帯の腕と手
    S.chain([[19 + s, 9, 23], [6 + s, 17, 20], [-9 + s, 18, 20.5]], 5.2, 4.2, band, (x) => (((x - s) % 5 + 5) % 5 < 1.2 ? bandD : band));
    S.ell(-14 + s, 18, 21, 4.4, 4, 3.8, skin);
    for (let k = 0; k < 3; k++) S.chain([[-15 + s, 19, 23 - k * 2.4], [-20 + s, 20, 22.6 - k * 2.6]], 1.3, 1.1, skin);
    // 手前のふち
    S.yp(21, 23.4, [[-13 + s, 20], [-3 + s, 7], [3 + s, 7], [21 + s, 25], [3 + s, 20]], cloth, (x, y, z) => (z < 10.5 || abs(x - s - 4 - (z - 14) * 1.2) < 0.9 ? clothD : cloth));
    S.ball([0, 9, 34], 2.6, cloth);
    // 緑の十字の光
    const cz = 52 + 2.4 * sin(ph * 2), c = [21, -12, cz];
    S.box(21, -12, cz, 2.4, 0.6, 7.6, cross);
    S.box(21, -12, cz, 7.6, 0.6, 2.4, cross);
    S.glint([21, -9, cz], WHITE);
    const big = t % 16 < 8;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      S.glint(c, crossHi, dx * 6, dy * 6);
      if (big) S.glint(c, H("#55b84e"), dx * 8, dy * 8);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return arm_sling_iso;
}
]);
