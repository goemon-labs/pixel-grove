window.pixelBatch("5721-iso",[
function(){
const beach_shower_iso = (() => {
  // 浜辺の屋外シャワー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 46.9, K = 0.55;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 軸：X＝右下手前、Y＝左下手前、Z＝上。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.56)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動判定）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) area += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  // 部品を回す。M を pivot 中心に適用し、move だけ平行移動する。引数なしで解除
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
    curM = M;
    curT = [0, 1, 2].map(r => p[r] + v[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]));
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function prism(axis, a0, a1, pts, mat, pat) { // axis 0:Z方向に伸びる(ptsはxy) 1:Y方向(ptsはxz) 2:X方向(ptsはyz)
    const at = (p, a) => axis === 0 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const cap = axis === 0 ? [0, 0, 1] : axis === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = polyPlanes(pts, axis).concat([cap[0], cap[1], cap[2], a1, -cap[0], -cap[1], -cap[2], -a0]);
    const [c, r] = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
    add(0, { pl, c, r, mat, pat });
  }
  const vpr = (z0, z1, pts, mat, pat) => prism(0, z0, z1, pts, mat, pat);
  const ypr = (y0, y1, pts, mat, pat) => prism(1, y0, y1, pts, mat, pat);
  const xpr = (x0, x1, pts, mat, pat) => prism(2, x0, x1, pts, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・ひも）
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
    }
  }
  function curve(a, b, c, n) { // 2次曲線の点列
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // ここから輪郭を付けない重ね描き（光・湯気・細い線）。depth=true なら立体の後ろは隠れる
  function scr(p) { const w = world(p[0], p[1], p[2]); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function put(x, y, d, c, depth) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) over.push(y * size + x, d, c, depth ? 1 : 0);
  }
  function dot(p, c, depth, ox, oy) {
    const s = scr(p);
    put(Math.round(s[0]) + (ox || 0), Math.round(s[1]) + (oy || 0), s[2] + 1.5, C(c), depth);
  }
  function line(a, b, c, depth, w) {
    const p = scr(a), q = scr(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])))), cc = C(c);
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + 1.5;
      put(x, y, d, cc, depth);
      if (w > 1) put(x, y + 1, d, cc, depth);
    }
  }
  function path(pts, c, depth, w) { for (let i = 0; i < pts.length - 1; i++) line(pts[i], pts[i + 1], c, depth, w); }
  function puff(p, r, c, c2, depth) { // 丸い粒。c2 は右下側の陰色
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), R = Math.ceil(r), a = C(c), b = C(c2 || c);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      if (i * i + j * j > r * r + r * 0.6) continue;
      put(x + i, y + j, s[2] + 1.5, i + j > r * 0.5 ? b : a, depth);
    }
  }
  function star(p, r, c, core) {
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), a = C(c), w = C(core || "#ffffff");
    for (let k = 1; k <= r; k++) { put(x - k, y, 0, a); put(x + k, y, 0, a); put(x, y - k, 0, a); put(x, y + k, 0, a); }
    if (r > 2) { put(x - 1, y - 1, 0, a); put(x + 1, y - 1, 0, a); put(x - 1, y + 1, 0, a); put(x + 1, y + 1, 0, a); }
    put(x, y, 0, w);
  }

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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; xf();
    build(t, t / N * TAU);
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
    // 手前の部品の縁に濃い線、全体の外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (let j = 0; j < over.length; j += 4) {
      const i = over[j];
      if (over[j + 3] && col[i] && dep[i] > over[j + 1]) continue;
      px[i] = over[j + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function circ(cx, cy, r, n) { // 正n角形（円の近似）
    const out = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  function rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（aからbへ）
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    xf(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), a);
    cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat, pat);
    xf();
  }
  const ease = t => t * t * (3 - 2 * t);
  const noise = (a, b, c) => ((Math.imul(Math.floor(a) + 97, 374761393) ^ Math.imul(Math.floor(b) + 131, 668265263) ^ Math.imul(Math.floor(c || 0) + 53, 1274126177)) >>> 9) % 100;

const sand = ramp("#f4d080", 0.45), sandD = ramp("#dcab58", 0.45), wood = ramp("#bd6c34", 0.55), blue = ramp("#3a98e0", 0.58), steel = ramp("#aab3cf", 0.55), red = ramp("#ea4138", 0.5), star5 = ramp("#ff8a4a", 0.45), dk = flat("#262a3c");
function build(f, ph) {
  box(0, 0, -2.5, 30, 30, 2.5, sand, (x, y, z, nx, ny, nz) => (nz > 0.5 && noise(x + (f >> 1), y) < 9 ? sandD : sand));
  for (let i = 0; i < 6; i++) box(-10 + i * 6.4, 2, 1.6, 2.5, 17, 1.6, wood);
  // 虹（奥）
  const cols = ["#ff5a5a", "#ffa52a", "#ffe34a", "#52c860", "#3a9af0", "#8a66d8"];
  cols.forEach((c, i) => {
    const r = 37 - i * 1.5, pts = [];
    for (let a = 0.05; a <= 2.45 + 0.1 * Math.sin(ph); a += 0.05) {
      const s = -Math.cos(a) * r;
      pts.push([-6 + s * 0.71, -6 - s * 0.71, Math.sin(a) * r + 3]);
    }
    path(pts, c, true, 2);
  });
  // 柱とシャワー口
  box(-16, 7, 2.6, 5, 5, 2.6, steel);
  cyl(-16, 7, 0, 44, 3, 3, blue);
  chain(curve([-16, 7, 43], [-15, 6, 59], [-1, 0, 50], 16), 3, 2.6, blue, null, 0.8);
  cyl(-1, 0, 44, 49.5, 10, 4, blue);
  cyl(-1, 0, 42.6, 44.4, 10.6, 10.6, steel);
  ell(-16, 10.4, 25, 4, 3, 4, steel);
  box(-12.5, 12.4, 25, 4, 1.2, 1.2, red);
  // 降る水
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9, sx = Math.cos(a), sy = Math.sin(a);
    for (let k = 0; k < 4; k++) {
      const t = ((f % 12) / 12 + k / 4 + i * 0.37) % 1;
      const r = 5.5 + 6 * t, p = [-1 + sx * r, sy * r, 42 - 38 * t * (0.6 + 0.4 * t)];
      dot(p, "#4ab4f0", true); dot(p, "#4ab4f0", true, 0, 1); dot(p, "#a8e4ff", true, 0, -1); dot(p, "#2a7ad0", true, 0, 2);
    }
  }
  // はね
  for (let i = 0; i < 12; i++) {
    const t = ((f + i * 5) % 12) / 12, a = i * TAU / 12, r = 11 + t * 9;
    const p = [-1 + Math.cos(a) * r, Math.sin(a) * r, 4 + Math.sin(t * Math.PI) * (5 + i % 4)];
    dot(p, "#2a7ad0", true); dot(p, "#a8e4ff", true, 1, 0);
  }
  for (let i = 0; i < 40; i++) {
    const a = i * TAU / 40, r = 11 + (i % 3);
    if ((i + f) % 5 < 3) dot([-1 + Math.cos(a) * r, Math.sin(a) * r, 3.6], i % 2 ? "#4ab4f0" : "#a8e4ff", true);
  }
  // ひとで
  const c = [-18, 21];
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5 + 0.4, P = (r, b) => [c[0] + r * Math.cos(b), c[1] + r * Math.sin(b)];
    vpr(0, 2.2, [P(8, a), P(3, a + 0.75), [c[0], c[1]], P(3, a - 0.75)], star5);
  }
  dot([c[0], c[1], 3], "#ffd0a0", true);
  if (f % 24 < 8) star([-26, 8, 34], 2, "#ffb200", "#fff7c0");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return beach_shower_iso;
},
function(){
const bake_zori_iso = (() => {
  // 化け草履　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40.4, OY = 63.5, K = 0.733;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 軸：X＝右下手前、Y＝左下手前、Z＝上。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.56)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動判定）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) area += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  // 部品を回す。M を pivot 中心に適用し、move だけ平行移動する。引数なしで解除
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
    curM = M;
    curT = [0, 1, 2].map(r => p[r] + v[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]));
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function prism(axis, a0, a1, pts, mat, pat) { // axis 0:Z方向に伸びる(ptsはxy) 1:Y方向(ptsはxz) 2:X方向(ptsはyz)
    const at = (p, a) => axis === 0 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const cap = axis === 0 ? [0, 0, 1] : axis === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = polyPlanes(pts, axis).concat([cap[0], cap[1], cap[2], a1, -cap[0], -cap[1], -cap[2], -a0]);
    const [c, r] = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
    add(0, { pl, c, r, mat, pat });
  }
  const vpr = (z0, z1, pts, mat, pat) => prism(0, z0, z1, pts, mat, pat);
  const ypr = (y0, y1, pts, mat, pat) => prism(1, y0, y1, pts, mat, pat);
  const xpr = (x0, x1, pts, mat, pat) => prism(2, x0, x1, pts, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・ひも）
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
    }
  }
  function curve(a, b, c, n) { // 2次曲線の点列
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // ここから輪郭を付けない重ね描き（光・湯気・細い線）。depth=true なら立体の後ろは隠れる
  function scr(p) { const w = world(p[0], p[1], p[2]); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function put(x, y, d, c, depth) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) over.push(y * size + x, d, c, depth ? 1 : 0);
  }
  function dot(p, c, depth, ox, oy) {
    const s = scr(p);
    put(Math.round(s[0]) + (ox || 0), Math.round(s[1]) + (oy || 0), s[2] + 1.5, C(c), depth);
  }
  function line(a, b, c, depth, w) {
    const p = scr(a), q = scr(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])))), cc = C(c);
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + 1.5;
      put(x, y, d, cc, depth);
      if (w > 1) put(x, y + 1, d, cc, depth);
    }
  }
  function path(pts, c, depth, w) { for (let i = 0; i < pts.length - 1; i++) line(pts[i], pts[i + 1], c, depth, w); }
  function puff(p, r, c, c2, depth) { // 丸い粒。c2 は右下側の陰色
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), R = Math.ceil(r), a = C(c), b = C(c2 || c);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      if (i * i + j * j > r * r + r * 0.6) continue;
      put(x + i, y + j, s[2] + 1.5, i + j > r * 0.5 ? b : a, depth);
    }
  }
  function star(p, r, c, core) {
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), a = C(c), w = C(core || "#ffffff");
    for (let k = 1; k <= r; k++) { put(x - k, y, 0, a); put(x + k, y, 0, a); put(x, y - k, 0, a); put(x, y + k, 0, a); }
    if (r > 2) { put(x - 1, y - 1, 0, a); put(x + 1, y - 1, 0, a); put(x - 1, y + 1, 0, a); put(x + 1, y + 1, 0, a); }
    put(x, y, 0, w);
  }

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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; xf();
    build(t, t / N * TAU);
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
    // 手前の部品の縁に濃い線、全体の外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (let j = 0; j < over.length; j += 4) {
      const i = over[j];
      if (over[j + 3] && col[i] && dep[i] > over[j + 1]) continue;
      px[i] = over[j + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function circ(cx, cy, r, n) { // 正n角形（円の近似）
    const out = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  function rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（aからbへ）
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    xf(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), a);
    cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat, pat);
    xf();
  }
  const ease = t => t * t * (3 - 2 * t);
  const noise = (a, b, c) => ((Math.imul(Math.floor(a) + 97, 374761393) ^ Math.imul(Math.floor(b) + 131, 668265263) ^ Math.imul(Math.floor(c || 0) + 53, 1274126177)) >>> 9) % 100;

const straw = ramp("#d4a838", 0.55), strawD = ramp("#a87c24", 0.55), strawL = ramp("#f2d262", 0.45), limb = ramp("#9a6446", 0.55), red = ramp("#ea4138", 0.5),
  white = ramp("#f4f1f8", 0.3), iris = ramp("#ee6420", 0.45), ink = flat("#251728"), mouth = flat("#4a0c1c"), tongue = ramp("#ff6a8a", 0.45), shadow = flat("#5a5478");
function build(f, ph) {
  const h = Math.abs(Math.sin(ph * 2)), lift = 10 * h, squash = h < 0.3 ? 1 : 0, lean = 3 * Math.sin(ph);
  const cz = 34 + lift - squash * 2, rx = 15 + squash * 2, rz = 23 - squash * 2;
  cyl(0, 0, -1.2, 0, 17 - lift / 2, 17 - lift / 2, shadow);
  // 脚
  for (const d of [-1, 1]) {
    const foot = [d * (11 + (lift > 4 ? 2 : 0)), 2, 2 + lift * (d * Math.sin(ph * 2) > 0 ? 0.8 : 0.35)];
    chain([[d * 6 + lean / 2, -2, cz - rz + 4], [d * 13, 2, (cz - rz + foot[2]) / 2 + 1], foot], 1.9, 1.6, limb);
    ell(foot[0] + d * 2, foot[1] + 1.5, foot[2], 4, 4.6, 2.2, limb);
  }
  // 腕
  for (const d of [-1, 1]) {
    const wave = 8 * Math.sin(ph * 4 + (d > 0 ? Math.PI : 0));
    const hand = [d * 28, 3, cz + 2 + wave];
    chain(curve([d * 12, -2, cz - 4], [d * 22, 0, cz - 10], hand, 12), 1.9, 1.5, limb);
    ell(hand[0], hand[1], hand[2], 2.8, 2.8, 2.8, limb);
    for (const [dx, dz] of [[3.6, 2.6], [1, 5], [-2.6, 4.6]]) chain([hand, [hand[0] + d * dx, hand[1], hand[2] + dz]], 1.1, 0.9, limb);
  }
  // 胴（わらぞうり）
  const off = z => lean * (z - cz) / rz;
  const sole = [];
  for (let i = 0; i < 28; i++) {
    const a = i * TAU / 28, c = Math.cos(a), s = Math.sin(a);
    const x = Math.sign(c) * rx * Math.pow(Math.abs(c), 0.7), z = cz + Math.sign(s) * rz * Math.pow(Math.abs(s), 0.82);
    sole.push([x + off(z), z]);
  }
  ypr(-5, 4, sole, straw, (x, y, z, nx, ny) => {
    const u = x - off(z), w = ((Math.round(z - cz) + Math.abs(((Math.round(u) + 80) % 8) - 4) + 80) % 4);
    if (ny > 0.5) return w === 0 ? strawD : w === 1 ? strawL : straw;
    return Math.floor(z - cz + 60) % 3 === 0 ? strawD : straw;
  });
  // ほつれ
  for (let i = 0; i < 5; i++) {
    const x = -8 + i * 4 + off(cz + rz);
    chain([[x, 0, cz + rz - 1], [x + (i - 2) * 1.8, 1, cz + rz + 3 + (i % 2) * 1.6]], 0.9, 0.7, straw);
  }
  chain([[-rx + off(cz - 8), 0, cz - 8], [-rx - 4 + off(cz - 8), 2, cz - 13]], 1, 0.7, strawD);
  // 鼻緒
  const sw = 2.4 * Math.sin(ph * 4), top = cz + rz - 4;
  for (const d of [-1, 1]) chain(curve([off(top), 5, top], [d * 8, 9.5, cz + 11], [d * (rx - 1.5) + sw, 5, cz - 1], 14), 2, 2, red, null, 0.9);
  ell(off(top), 5.4, top, 3, 2.6, 2.8, red);
  // 一つ目
  const ex = off(cz), ez = cz + 1;
  ell(ex, 4, ez, 8.6, 3.6, 8, white);
  if (f % 24 >= 21) {
    ell(ex, 4.4, ez, 9, 4.2, 8.4, strawL, (x, y, z) => (z > ez - 1 ? strawL : null));
    line([ex - 8, 8.8, ez - 1], [ex + 8, 8.8, ez - 1], "#251728", false, 2);
  } else {
    const look = 2 * Math.sin(ph);
    ell(ex + look, 7, ez - 0.6, 4.6, 1.8, 5, iris);
    ell(ex + look, 8.8, ez - 0.6, 2.4, 0.8, 2.8, ink);
    ell(ex + look - 1.6, 9.8, ez + 1.6, 1.4, 0.6, 1.4, flat("#ffffff"));
  }
  // 口と舌
  const mz = cz - 12, mx = off(mz);
  ell(mx, 4.2, mz, 8, 1.6, 3.6, mouth);
  chain([[mx + 1, 6, mz - 1], [mx + 3, 9, mz - 6], [mx + 6 + sw, 10, mz - 9]], 3, 2.6, tongue, null, 0.8);
  line([mx + 1, 9, mz - 1], [mx + 4 + sw / 2, 13, mz - 7], "#c23460", false);
  dot([mx - 4.5, 7, mz + 2], "#ffffff"); dot([mx + 4.5, 7, mz + 2], "#ffffff");
  // ぺたんの衝撃
  if (lift < 3) for (const d of [-1, 1]) {
    line([d * 21, -d * 4, 1], [d * 27, -d * 8, 3], "#8a7ac8", false, 2);
    line([d * 19, -d * 2, 5], [d * 23, -d * 5, 10], "#8a7ac8", false, 2);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bake_zori_iso;
},
function(){
const bookbinder_iso = (() => {
  // 製本職人　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 46.3, OY = 55.6, K = 0.695;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 軸：X＝右下手前、Y＝左下手前、Z＝上。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.56)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動判定）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) area += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  // 部品を回す。M を pivot 中心に適用し、move だけ平行移動する。引数なしで解除
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
    curM = M;
    curT = [0, 1, 2].map(r => p[r] + v[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]));
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function prism(axis, a0, a1, pts, mat, pat) { // axis 0:Z方向に伸びる(ptsはxy) 1:Y方向(ptsはxz) 2:X方向(ptsはyz)
    const at = (p, a) => axis === 0 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const cap = axis === 0 ? [0, 0, 1] : axis === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = polyPlanes(pts, axis).concat([cap[0], cap[1], cap[2], a1, -cap[0], -cap[1], -cap[2], -a0]);
    const [c, r] = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
    add(0, { pl, c, r, mat, pat });
  }
  const vpr = (z0, z1, pts, mat, pat) => prism(0, z0, z1, pts, mat, pat);
  const ypr = (y0, y1, pts, mat, pat) => prism(1, y0, y1, pts, mat, pat);
  const xpr = (x0, x1, pts, mat, pat) => prism(2, x0, x1, pts, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・ひも）
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
    }
  }
  function curve(a, b, c, n) { // 2次曲線の点列
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // ここから輪郭を付けない重ね描き（光・湯気・細い線）。depth=true なら立体の後ろは隠れる
  function scr(p) { const w = world(p[0], p[1], p[2]); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function put(x, y, d, c, depth) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) over.push(y * size + x, d, c, depth ? 1 : 0);
  }
  function dot(p, c, depth, ox, oy) {
    const s = scr(p);
    put(Math.round(s[0]) + (ox || 0), Math.round(s[1]) + (oy || 0), s[2] + 1.5, C(c), depth);
  }
  function line(a, b, c, depth, w) {
    const p = scr(a), q = scr(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])))), cc = C(c);
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + 1.5;
      put(x, y, d, cc, depth);
      if (w > 1) put(x, y + 1, d, cc, depth);
    }
  }
  function path(pts, c, depth, w) { for (let i = 0; i < pts.length - 1; i++) line(pts[i], pts[i + 1], c, depth, w); }
  function puff(p, r, c, c2, depth) { // 丸い粒。c2 は右下側の陰色
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), R = Math.ceil(r), a = C(c), b = C(c2 || c);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      if (i * i + j * j > r * r + r * 0.6) continue;
      put(x + i, y + j, s[2] + 1.5, i + j > r * 0.5 ? b : a, depth);
    }
  }
  function star(p, r, c, core) {
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), a = C(c), w = C(core || "#ffffff");
    for (let k = 1; k <= r; k++) { put(x - k, y, 0, a); put(x + k, y, 0, a); put(x, y - k, 0, a); put(x, y + k, 0, a); }
    if (r > 2) { put(x - 1, y - 1, 0, a); put(x + 1, y - 1, 0, a); put(x - 1, y + 1, 0, a); put(x + 1, y + 1, 0, a); }
    put(x, y, 0, w);
  }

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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; xf();
    build(t, t / N * TAU);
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
    // 手前の部品の縁に濃い線、全体の外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (let j = 0; j < over.length; j += 4) {
      const i = over[j];
      if (over[j + 3] && col[i] && dep[i] > over[j + 1]) continue;
      px[i] = over[j + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function circ(cx, cy, r, n) { // 正n角形（円の近似）
    const out = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  function rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（aからbへ）
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    xf(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), a);
    cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat, pat);
    xf();
  }
  const ease = t => t * t * (3 - 2 * t);
  const noise = (a, b, c) => ((Math.imul(Math.floor(a) + 97, 374761393) ^ Math.imul(Math.floor(b) + 131, 668265263) ^ Math.imul(Math.floor(c || 0) + 53, 1274126177)) >>> 9) % 100;

const skin = ramp("#f8c49c", 0.45), hair = ramp("#5c4448", 0.55), shirt = ramp("#e4e2f0", 0.45), apron = ramp("#9e5228", 0.55), cover = ramp("#2e6a98", 0.55), paper = ramp("#f4ead0", 0.35),
  wood = ramp("#bd6c34", 0.55), steel = ramp("#aab3cf", 0.55), gold = ramp("#ffc423", 0.55), red = ramp("#ea4138", 0.5), glass = flat("#4a3a5a"), ink = flat("#251728"), pink = flat("#ff8d86");
function build(f, ph) {
  const pull = 0.5 - 0.5 * Math.cos(ph * 2), nod = pull > 0.6 ? 1 : 0;
  // 胴と前掛け
  cyl(0, -14, 0, 32, 11, 9, shirt);
  cyl(0, -13.4, 0, 27, 11.2, 9.4, apron, (x, y, z) => (y > -10 ? apron : null));
  box(0, -3.8, 22, 5, 0.6, 3.4, apron, (x, y, z) => (Math.abs(z - 22) < 2 && Math.abs(x) < 3.8 ? ramp("#74381c", 0.5) : apron));
  ell(0, -14, 31, 12, 9, 5, shirt);
  // 頭
  const hz = 46 - nod;
  ell(0, -12, hz, 11, 10.6, 11, skin, (x, y, z) => (z > hz + 5.6 || y < -13 || (Math.abs(x) > 8.6 && z > hz - 3) ? hair : skin));
  ell(0, -16, hz + 11, 4.4, 4, 3.6, hair);
  for (const s of [-1, 1]) {
    const c = [s * 4.4, -1.4, hz - 0.5];
    const ring = [];
    for (let a = 0; a <= 12; a++) ring.push([c[0] + 3.2 * Math.cos(a * TAU / 12), c[1], c[2] + 3.2 * Math.sin(a * TAU / 12)]);
    path(ring, "#4a3a5a", true);
    if (f % 24 >= 22) line([c[0] - 1.6, -1.4, c[2]], [c[0] + 1.6, -1.4, c[2]], "#251728", true);
    else { dot([c[0], -1.4, c[2]], "#251728", true); dot([c[0], -1.4, c[2] - 1], "#251728", true); }
    dot([s * 7, -3, hz - 4], "#ff8d86", true); dot([s * 6, -2.6, hz - 4], "#ff8d86", true);
  }
  line([-1.2, -1.4, hz], [1.2, -1.4, hz], "#4a3a5a", true);
  line([-1.6, -1.6, hz - 5.6], [1.6, -1.6, hz - 5.6], "#8a3a2a", true);
  // 作業台
  box(0, 9, 14, 31, 13, 2.4, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.floor(y + 40) % 7 === 0 ? ramp("#8a4626", 0.55) : wood));
  for (const [x, y] of [[-27, 18], [27, 18], [27, 0], [-27, 0]]) box(x, y, 6, 2.6, 2.6, 6, wood);
  // 紙束と背
  box(-5, 10, 20.6, 11, 7.6, 4.2, paper, (x, y, z) => (Math.floor(z) % 2 === 0 ? ramp("#c4b494", 0.4) : paper));
  box(-5, 10, 25.8, 11.6, 8.2, 1, cover);
  const stitches = 1 + Math.floor((f % 48) / 12);
  for (let i = 0; i < 4; i++) box(-12.5 + i * 5, 17.8, 21, 0.7, 0.6, 4, i < stitches ? red : ramp("#a89878", 0.4));
  // 締め具
  box(23, 4, 18.4, 8, 8, 2, wood);
  box(23, 4, 25.6, 8, 8, 2, wood);
  cyl(23, 4, 26, 37, 2, 2, steel, (x, y, z) => (Math.floor(z + (f >> 2)) % 2 ? steel : ramp("#636b87", 0.5)));
  const a = f * TAU / 24;
  const h0 = [23 - 9 * Math.cos(a), 4 - 9 * Math.sin(a), 36.6], h1 = [23 + 9 * Math.cos(a), 4 + 9 * Math.sin(a), 36.6];
  chain([h0, h1], 1.3, 1.3, apron);
  ell(h0[0], h0[1], h0[2], 2.6, 2.6, 2.6, gold);
  ell(h1[0], h1[1], h1[2], 2.6, 2.6, 2.6, gold);
  // 押さえる手
  chain([[-9, -13, 30], [-21, -4, 24], [-17, 7, 22]], 3.8, 3, shirt);
  chain([[-20, -1, 23], [-17, 7, 22]], 3.4, 3, cover);
  ell(-15, 10, 21, 3.4, 3.4, 3, skin);
  // 針を引く手
  const hx = 8 + 4 * pull, hz2 = 29 + 12 * pull, hy = 17;
  chain([[9, -13, 30], [19 - 2 * pull, -1, 25 + 6 * pull], [hx + 4, hy - 3, hz2]], 3.8, 2.8, shirt);
  chain([[17 - 2 * pull, 3, 26 + 6 * pull], [hx + 4, hy - 3, hz2]], 3.4, 2.8, cover);
  ell(hx, hy, hz2, 3.4, 3.4, 3, skin);
  // 針と糸
  const nx = hx - 5, ny = hy + 2, nz = hz2 + 3;
  line([hx - 1, hy + 2, hz2 + 0.6], [nx, ny, nz], "#6a708e", false, 2);
  star([nx, ny, nz], 1, "#aab3cf");
  const s0 = [-12.5 + (stitches - 1) * 5, 18.6, 25];
  path(curve(s0, [(s0[0] + nx) / 2, 20, (s0[2] + nz) / 2 - 7 * (1 - pull)], [nx, ny, nz], 16), "#ea4138", false);
  if (pull > 0.9) star([nx - 2, ny, nz + 2], 2, "#ffb200", "#fff7c0");
  // 糸巻き
  cyl(-24, 14, 16, 18, 5, 5, wood);
  cyl(-24, 14, 18, 24, 3.8, 3.8, red);
  cyl(-24, 14, 24, 26, 5, 5, wood);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bookbinder_iso;
},
function(){
const evaporating_dish_iso = (() => {
  // 蒸発皿の食塩結晶　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 49.8, K = 0.75;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 軸：X＝右下手前、Y＝左下手前、Z＝上。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.56)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動判定）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) area += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  // 部品を回す。M を pivot 中心に適用し、move だけ平行移動する。引数なしで解除
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
    curM = M;
    curT = [0, 1, 2].map(r => p[r] + v[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]));
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function prism(axis, a0, a1, pts, mat, pat) { // axis 0:Z方向に伸びる(ptsはxy) 1:Y方向(ptsはxz) 2:X方向(ptsはyz)
    const at = (p, a) => axis === 0 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const cap = axis === 0 ? [0, 0, 1] : axis === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = polyPlanes(pts, axis).concat([cap[0], cap[1], cap[2], a1, -cap[0], -cap[1], -cap[2], -a0]);
    const [c, r] = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
    add(0, { pl, c, r, mat, pat });
  }
  const vpr = (z0, z1, pts, mat, pat) => prism(0, z0, z1, pts, mat, pat);
  const ypr = (y0, y1, pts, mat, pat) => prism(1, y0, y1, pts, mat, pat);
  const xpr = (x0, x1, pts, mat, pat) => prism(2, x0, x1, pts, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・ひも）
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
    }
  }
  function curve(a, b, c, n) { // 2次曲線の点列
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // ここから輪郭を付けない重ね描き（光・湯気・細い線）。depth=true なら立体の後ろは隠れる
  function scr(p) { const w = world(p[0], p[1], p[2]); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function put(x, y, d, c, depth) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) over.push(y * size + x, d, c, depth ? 1 : 0);
  }
  function dot(p, c, depth, ox, oy) {
    const s = scr(p);
    put(Math.round(s[0]) + (ox || 0), Math.round(s[1]) + (oy || 0), s[2] + 1.5, C(c), depth);
  }
  function line(a, b, c, depth, w) {
    const p = scr(a), q = scr(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])))), cc = C(c);
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + 1.5;
      put(x, y, d, cc, depth);
      if (w > 1) put(x, y + 1, d, cc, depth);
    }
  }
  function path(pts, c, depth, w) { for (let i = 0; i < pts.length - 1; i++) line(pts[i], pts[i + 1], c, depth, w); }
  function puff(p, r, c, c2, depth) { // 丸い粒。c2 は右下側の陰色
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), R = Math.ceil(r), a = C(c), b = C(c2 || c);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      if (i * i + j * j > r * r + r * 0.6) continue;
      put(x + i, y + j, s[2] + 1.5, i + j > r * 0.5 ? b : a, depth);
    }
  }
  function star(p, r, c, core) {
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), a = C(c), w = C(core || "#ffffff");
    for (let k = 1; k <= r; k++) { put(x - k, y, 0, a); put(x + k, y, 0, a); put(x, y - k, 0, a); put(x, y + k, 0, a); }
    if (r > 2) { put(x - 1, y - 1, 0, a); put(x + 1, y - 1, 0, a); put(x - 1, y + 1, 0, a); put(x + 1, y + 1, 0, a); }
    put(x, y, 0, w);
  }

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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; xf();
    build(t, t / N * TAU);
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
    // 手前の部品の縁に濃い線、全体の外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (let j = 0; j < over.length; j += 4) {
      const i = over[j];
      if (over[j + 3] && col[i] && dep[i] > over[j + 1]) continue;
      px[i] = over[j + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function circ(cx, cy, r, n) { // 正n角形（円の近似）
    const out = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  function rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（aからbへ）
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    xf(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), a);
    cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat, pat);
    xf();
  }
  const ease = t => t * t * (3 - 2 * t);
  const noise = (a, b, c) => ((Math.imul(Math.floor(a) + 97, 374761393) ^ Math.imul(Math.floor(b) + 131, 668265263) ^ Math.imul(Math.floor(c || 0) + 53, 1274126177)) >>> 9) % 100;

const china = ramp("#e6e6f6", 0.45), chinaIn = ramp("#d4d4ec", 0.4), blue = ramp("#4a76d0", 0.5), water = ramp("#4ab4ec", 0.42), waterL = ramp("#86d8ff", 0.35), salt = ramp("#eef0fc", 0.42);
function build(f, ph) {
  const lv = f < 40 ? 1 - f / 40 * 0.85 : 0.15 + (f - 40) / 8 * 0.85;
  cyl(0, 0, -3, 0, 19, 19, china);
  cyl(0, 0, 0, 2, 26, 27, chinaIn);
  // 縁の壁（分割した板を円に並べて、内側が見える浅皿にする）
  const n = 28;
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n, b = (i + 1) * TAU / n, P = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
    vpr(0, 10, [P(26, a), P(31, a), P(31, b), P(26, b)], china, (x, y, z, nx, ny, nz) => (nz > 0.5 ? salt : nx * x + ny * y > 0 && z > 3 && z < 6 ? blue : nx * x + ny * y < 0 ? chinaIn : china));
  }
  // 水
  const wr = 13 + 13 * lv;
  cyl(0, 0, 2, 2.6, wr, wr, water, (x, y) => (Math.floor(Math.hypot(x + 7, y + 7) - f / 4 + 48) % 9 === 0 ? waterL : water));
  // 結晶
  const cr = [[0, 0, 4], [-11, 5, 3.2], [9, -8, 3.6], [-5, -11, 3], [13, 7, 3], [-16, -6, 3], [2, -17, 2.4], [2, 12, 3.2], [17, -5, 2.2], [-6, 17, 2.8]];
  const count = f < 6 ? 0 : f < 42 ? Math.min(cr.length, 1 + Math.floor((f - 6) / 3.2)) : Math.max(0, cr.length - (f - 41) * 2);
  cr.slice(0, count).forEach(([x, y, s], i) => {
    box(x, y, 2.4 + s * 0.8, s, s, s * 0.8, salt);
    const u = (f + i * 7) % 20;
    if (u < 6) star([x, y, 3 + s * 1.8], u < 2 || u > 3 ? 1 : 2, "#4ab4ec", "#ffffff");
  });
  // 湯気
  [[-16, -2], [-4, -12], [6, 6], [14, -10]].forEach(([x, y], j) => {
    for (let k = 0; k < 24; k++) {
      if ((k - (f >> 1) + 48 + j * 3) % 12 >= 8) continue;
      const p = [x + 2.6 * Math.sin(k / 3 - ph * 3 + j * 1.7), y, 14 + k + (j % 2) * 3];
      dot(p, "#9c98c4", true); dot(p, "#c4c2e0", true, 1, 0);
      if (k < 12) dot(p, "#dddcee", true, 2, 0);
    }
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return evaporating_dish_iso;
},
function(){
const tap_shoes_iso = (() => {
  // 鳴らすタップシューズ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 43.6, K = 0.55;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 軸：X＝右下手前、Y＝左下手前、Z＝上。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.56)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動判定）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) area += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  // 部品を回す。M を pivot 中心に適用し、move だけ平行移動する。引数なしで解除
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
    curM = M;
    curT = [0, 1, 2].map(r => p[r] + v[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]));
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function prism(axis, a0, a1, pts, mat, pat) { // axis 0:Z方向に伸びる(ptsはxy) 1:Y方向(ptsはxz) 2:X方向(ptsはyz)
    const at = (p, a) => axis === 0 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const cap = axis === 0 ? [0, 0, 1] : axis === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = polyPlanes(pts, axis).concat([cap[0], cap[1], cap[2], a1, -cap[0], -cap[1], -cap[2], -a0]);
    const [c, r] = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
    add(0, { pl, c, r, mat, pat });
  }
  const vpr = (z0, z1, pts, mat, pat) => prism(0, z0, z1, pts, mat, pat);
  const ypr = (y0, y1, pts, mat, pat) => prism(1, y0, y1, pts, mat, pat);
  const xpr = (x0, x1, pts, mat, pat) => prism(2, x0, x1, pts, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・ひも）
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
    }
  }
  function curve(a, b, c, n) { // 2次曲線の点列
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // ここから輪郭を付けない重ね描き（光・湯気・細い線）。depth=true なら立体の後ろは隠れる
  function scr(p) { const w = world(p[0], p[1], p[2]); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function put(x, y, d, c, depth) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) over.push(y * size + x, d, c, depth ? 1 : 0);
  }
  function dot(p, c, depth, ox, oy) {
    const s = scr(p);
    put(Math.round(s[0]) + (ox || 0), Math.round(s[1]) + (oy || 0), s[2] + 1.5, C(c), depth);
  }
  function line(a, b, c, depth, w) {
    const p = scr(a), q = scr(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])))), cc = C(c);
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + 1.5;
      put(x, y, d, cc, depth);
      if (w > 1) put(x, y + 1, d, cc, depth);
    }
  }
  function path(pts, c, depth, w) { for (let i = 0; i < pts.length - 1; i++) line(pts[i], pts[i + 1], c, depth, w); }
  function puff(p, r, c, c2, depth) { // 丸い粒。c2 は右下側の陰色
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), R = Math.ceil(r), a = C(c), b = C(c2 || c);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      if (i * i + j * j > r * r + r * 0.6) continue;
      put(x + i, y + j, s[2] + 1.5, i + j > r * 0.5 ? b : a, depth);
    }
  }
  function star(p, r, c, core) {
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]), a = C(c), w = C(core || "#ffffff");
    for (let k = 1; k <= r; k++) { put(x - k, y, 0, a); put(x + k, y, 0, a); put(x, y - k, 0, a); put(x, y + k, 0, a); }
    if (r > 2) { put(x - 1, y - 1, 0, a); put(x + 1, y - 1, 0, a); put(x - 1, y + 1, 0, a); put(x + 1, y + 1, 0, a); }
    put(x, y, 0, w);
  }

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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; xf();
    build(t, t / N * TAU);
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
    // 手前の部品の縁に濃い線、全体の外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (let j = 0; j < over.length; j += 4) {
      const i = over[j];
      if (over[j + 3] && col[i] && dep[i] > over[j + 1]) continue;
      px[i] = over[j + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function circ(cx, cy, r, n) { // 正n角形（円の近似）
    const out = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  function rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（aからbへ）
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    xf(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), a);
    cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat, pat);
    xf();
  }
  const ease = t => t * t * (3 - 2 * t);
  const noise = (a, b, c) => ((Math.imul(Math.floor(a) + 97, 374761393) ^ Math.imul(Math.floor(b) + 131, 668265263) ^ Math.imul(Math.floor(c || 0) + 53, 1274126177)) >>> 9) % 100;

const lea = ramp("#2a2440", 0.6), leaHi = ramp("#4a4470", 0.55), steel = ramp("#aab3cf", 0.55), wood = ramp("#bd6c34", 0.55), sole = ramp("#8a4626", 0.55), sock = ramp("#f4f1f8", 0.4), red = ramp("#ea4138", 0.5), sh = flat("#6a3420");
function build(f, ph) {
  const beat = Math.floor(f / 6) % 4, air = [0.6, 0, 0, 0.35, 0.8, 1][f % 6];
  // 舞台の床
  box(0, 0, -3.5, 31, 29, 3.5, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.floor(y + 40) % 9 === 0 || (Math.floor(x + 40 + Math.floor((y + 40) / 9) * 7) % 23 === 0) ? sole : wood) : sole));
  const shoe = (ox, oy, mode) => {
    let ang = 0, lift = 0;
    if (mode === 0) { ang = -0.28 * (1 - air); lift = 7 * air; }
    if (mode === 1) { ang = 0.28 * (1 - air); lift = 7 * air; }
    const pv = [ox + (mode === 1 ? -13 : 17), oy, 0];
    cyl(ox, oy, 0, 0.4, 13 - lift / 2, 13 - lift / 2, sh);
    const R = Ry(ang);
    const T = (x, y, z) => {
      const d = [ox + x - pv[0], y, z - pv[2]];
      return [pv[0] + R[0] * d[0] + R[2] * d[2], oy + y, pv[2] + R[6] * d[0] + R[8] * d[2] + lift];
    };
    xf(R, pv, [0, 0, lift]);
    const X = x => ox + x;
    // 底と金具
    box(X(-9), oy, 2.2, 5, 6.6, 2.2, sole);
    box(X(-9), oy, 0.9, 5.4, 7, 0.9, steel);
    box(X(3), oy, 4.6, 14, 6.6, 1, sole);
    ell(X(12), oy, 3, 7, 6.6, 1.6, steel);
    // 甲とつま先
    ell(X(11), oy, 8, 9, 7, 4.6, lea, (x, y, z) => (z > 5.4 ? lea : null));
    box(X(1), oy, 8.6, 9, 6.6, 3.2, lea);
    ell(X(-7), oy, 11, 7.6, 7, 7, lea, (x, y, z) => (z > 5.4 ? lea : null));
    ell(X(14), oy + 2.6, 11, 2.6, 2, 1.4, leaHi);
    // 足首
    cyl(X(-7), oy, 13, 27, 5.2, 5.6, sock, (x, y, z) => (Math.abs(z - 23) < 1.2 ? red : sock));
    xf();
    // ひも
    for (let i = 0; i < 3; i++) line(T(-2 + i * 3, 5.6, 13 - i * 0.4), T(0 + i * 3, -5.6, 13 - i * 0.4), "#b0aacc", true);
    for (const s of [-1, 1]) {
      xf(R, pv, [0, 0, lift]);
      ell(X(-2 + s * 2.4), oy + 1 + s * 1.6, 14.4, 2.4, 2, 1.4, leaHi);
      xf();
    }
    const gl = -6 + ((f >> 1) % 12);
    dot(T(gl, 7.4, 9), "#ffffff", true); dot(T(gl + 1.4, 7.4, 9), "#b4b8ee", true);
    return mode === 1 ? T(-13, 0, 0) : T(16, 0, 1);
  };
  const back = beat >= 2 ? beat - 2 : -1, front = beat < 2 ? beat : -1;
  const a = shoe(-3, -12, back), b = shoe(-5, 12, front);
  // 音の輪
  const hit = front >= 0 ? b : a, t = f % 6;
  if (t >= 1 && t <= 4) {
    const r = 5 + t * 2.4, c = beat % 2 ? "#fff4b0" : "#d8fbff";
    for (const rr of [r, r + 1.6]) {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const g = i * TAU / 24; pts.push([hit[0] + rr * Math.cos(g), hit[1] + rr * Math.sin(g), 0.4]); }
      path(pts, c, true);
    }
    if (t < 3) star([hit[0] + 4, hit[1] + 6, 2], 2, "#ffb200", "#fff7c0");
  }
  // 音の粒
  [[-24, 0, 24, 0], [-2, -24, 24, 8], [26, -10, 14, 16]].forEach(n => {
    const k = (f + n[3]) % 24, p = [n[0], n[1], n[2] + k * 0.4];
    const c = "#7a58c8";
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, -1], [2, -2], [2, -3], [2, -4], [2, -5], [3, -5], [4, -4]]) dot(p, c, false, dx, dy);
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tap_shoes_iso;
},
function(){
const gulper_eel_iso = (() => {
  // 大口のフウセンウナギ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.986, OX = 31.6, OY = 56.3;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#4c4a70"), dark = ramp("#322e4a"), lip = ramp("#73739e"), mouth = ramp("#a3162a"), deep = flat("#3d1b52"), white = flat("#ffffff"), ink = flat("#1e1b2e");
  const lamp = ramp("#f0668a", 0.3);
  function build(t, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph), bob = Math.sin(ph) * 1.2;
    const pts = [];
    const base = [[0, -10, 19], [10, -19, 18], [21, -18, 13], [28, -9, 8], [28, 3, 5], [21, 10, 6]];
    for (let i = 0; i < base.length; i++) {
      const w = Math.sin(i * 1.3 - ph * 2) * 1.6 * i / 5;
      pts.push([base[i][0] + w * 0.6, base[i][1] + w * 0.6, base[i][2] + bob + w]);
    }
    S.chain(pts.slice(0, 3), 6, 2.2, body);
    S.chain(pts.slice(2), 2, 1.1, lip);
    // 袋状の下あご
    const low = 7 - 3 * o + bob;
    S.ell(0, 5, low, 12.5, 15, 6 + 4 * o, body, (x, y, z) => z > low + 3 + 2 * o && y > -3 ? mouth : ((x * 0.55 + 30) % 5 < 1 && z < low ? dark : body));
    // 口の中
    S.ell(0, 8, low + 7 + 3 * o, 10, 11.5, 3 + 4.5 * o, mouth, (x, y) => y < 6 ? deep : mouth);
    S.ell(0, 11, low + 5.5 + 2 * o, 5, 6, 2.4, ramp("#d02432"));
    // 上あごと頭
    const uz = 22 + 5 * o + bob;
    S.ell(0, -5, 20 + bob, 9, 9, 8, body);
    S.xf(Rax(1, 0, 0, 0.12 + 0.2 * o), [0, -8, 20 + bob]);
    S.ell(0, 5, uz, 11, 15.5, 4.8, body, (x, y, z) => z < uz - 2.5 ? lip : body);
    for (const sx of [-1, 1]) {
      S.ell(sx * 6.5, 9, uz + 3.2, 3.6, 3.6, 3.4, white);
      S.ell(sx * 6.9, 11.2, uz + 4.2, 1.8, 1.8, 2, ink);
      S.dot([sx * 6.9 - 0.5, 13, uz + 5.5], C("#ffffff"), true);
    }
    for (let i = -3; i <= 3; i++) {
      const x = i * 3, y = 5 + 15 * Math.sqrt(Math.max(0, 1 - (x / 11) * (x / 11))) - 1;
      S.cyl(x, y, uz - 7, uz - 2.6, 0.2, 1.1, flat("#d4f3ff"));
    }
    S.xf(null);
    for (let i = -2; i <= 2; i++) {
      const x = i * 4, y = 5 + 15 * Math.sqrt(Math.max(0, 1 - (x / 12.5) * (x / 12.5))) - 3;
      S.cyl(x, y, low + 2.5, low + 7, 1.1, 0.2, flat("#d4f3ff"));
    }
    // 尾の先の灯
    const tip = pts[pts.length - 1], glow = 0.5 + 0.5 * Math.sin(ph * 4);
    const L = [tip[0] - 3, tip[1] + 1, tip[2] + 1];
    S.ell(L[0], L[1], L[2], 2.8 + glow, 2.8 + glow, 2.8 + glow, lamp, () => lamp);
    S.spark(L, glow > 0.5 ? 5 : 2, C("#ffffff"), C("#f0668a"));
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 / N + k / 3) % 1;
      S.art([12 + k * 3, -12 - k * 3, 30 + a * 14 + k * 2], [".BB", "BqB", "BB."].map(r => r), C("#3f9ce0"), false);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gulper_eel_iso;
},
function(){
const plaster_trowel_iso = (() => {
  // 左官のこて板（アイソメトリック立体）
  const size = 80, N = 48, K = 1.015, OX = 46.6, OY = 52.7;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const brick = ramp("#9d5a2c"), mortar = ramp("#4a2418"), brickHi = ramp("#c98445"), plaster = ramp("#dde4f2", 0.4), arc = ramp("#ffffff", 0.3), arcS = ramp("#bcc6dc", 0.4);
  const steel = ramp("#8893b0"), steelHi = ramp("#bcc6dc"), steelDk = ramp("#5b6684"), wood = ramp("#c98445"), woodHi = ramp("#eab373");
  function build(t, ph) {
    const s = Math.sin(ph);
    const wall = (x, y, z) => {
      const row = Math.floor(z / 5), bx = ((x + (row & 1) * 6 + 120) % 12);
      if (((z % 5) + 5) % 5 < 1 || bx < 1) return mortar;
      return hash(Math.floor((x + (row & 1) * 6 + 120) / 12), row) > 0.6 ? brickHi : brick;
    };
    S.fpr(-6, 0, [[-22, 0], [22, 0], [23, 14], [20, 22], [23, 33], [12, 31], [4, 37], [-8, 33], [-19, 36], [-22, 24], [-24, 12]], brick, wall);
    S.fpr(0, 1.6, [[-18, 4], [-8, 2], [6, 5], [18, 3], [19, 15], [16, 27], [4, 30], [-9, 27], [-18, 28], [-16, 16]], plaster, (x, y, z) => {
      const r = Math.hypot(x, z + 22), band = Math.floor(r + 100) % 7;
      return band === 0 ? arcS : band === 1 ? arc : plaster;
    });
    const tx = 13 * s, tz = 18 + 8 * Math.cos(s * 1.45), tilt = s * 0.45;
    S.xf(Rax(0, 1, 0, -tilt), [tx, 8, tz]);
    S.fpr(7, 9, [[tx - 11, tz - 4], [tx + 10, tz - 4], [tx + 14, tz + 1], [tx + 9, tz + 4.5], [tx - 11, tz + 4.5]], steel, (x, y, z) => Math.abs((x - tx) + (z - tz) - 1) < 1.8 ? steelHi : z - tz < -3 ? steelDk : steel);
    for (const dx of [-5, 6]) S.rod([tx + dx, 9, tz + 2], [tx + dx, 14, tz + 2], 1.3, 1.3, steelDk);
    S.rod([tx - 9, 14.5, tz + 2], [tx + 10, 14.5, tz + 2], 3, 2.7, wood);
    S.rod([tx - 10, 14.5, tz + 2], [tx - 8, 14.5, tz + 2], 3.4, 3.4, woodHi);
    for (const [dx, r] of [[-10, 3], [-4, 4], [3, 3.2], [8, 2.2]]) S.ell(tx + dx, 9.5, tz - 5.5, r, r * 0.8, r * 0.7, plaster);
    S.xf(null);
    for (const [x, y, r] of [[-17, 7, 3.6], [-12, 9, 2.4], [16, 8, 2.8]]) S.ell(x, y, 0.5, r, r, r * 0.6, plaster);
    if (t % 12 < 6) S.spark([tx + 9, 10, tz + 3], t % 12 < 3 ? 1 : 2, C("#ffffff"), C("#d4f3ff"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return plaster_trowel_iso;
},
function(){
const filter_pitcher_iso = (() => {
  // 浄水ポット（アイソメトリック立体）
  const size = 80, N = 48, K = 0.986, OX = 33.1, OY = 61.2;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const glass = ramp("#cfe4f6", 0.3), glassHi = ramp("#ffffff", 0.2), water = ramp("#3f9ce0", 0.45), waterHi = ramp("#d4f3ff", 0.2), upperW = ramp("#83cdf5", 0.4);
  const white = ramp("#e8eefa", 0.45), seam = ramp("#8893b0"), blue = ramp("#2767b8"), blueHi = ramp("#3f9ce0"), cyan = ramp("#83cdf5");
  const oct = (rx, ry, c) => [[-rx + c, -ry], [rx - c, -ry], [rx, -ry + c], [rx, ry - c], [rx - c, ry], [-rx + c, ry], [-rx, ry - c], [-rx, -ry + c]];
  function build(t, ph) {
    const rise = 0.5 - 0.5 * Math.cos(ph);
    const lower = 9 + 9 * rise, upper = 38 - 6 * rise;
    S.vpr(-2, 1, oct(13, 13, 6), cyan);
    S.vpr(1, 40, oct(13.5, 13.5, 6), glass, (x, y, z, nx, ny, nz) => {
      const u = (x - y) * 0.707;
      if (nz < 0.5) {
        if (z > 18.5 && z < 38 && Math.abs(u) < (z < 23 ? 3.6 : 6)) {
          if (z > 27 && z < 30.5) return cyan;
          return (z % 4 < 1 || Math.abs(u) > (z < 23 ? 2.6 : 5)) ? seam : white;
        }
        if (Math.abs(u + 9.5) < 1 && z > 6 && z < 36) return glassHi;
        const w = lower + Math.sin(u * 0.5 + ph * 4) * 0.8;
        if (z < w) return z > w - 1.6 ? waterHi : water;
        if (z > 25 && z < upper) return z > upper - 1.6 ? waterHi : upperW;
      }
      return glass;
    });
    // ふた
    S.vpr(40, 43.5, oct(15, 15, 7), blue);
    S.vpr(43.5, 45, oct(12, 12, 6), blueHi);
    S.vpr(45, 48, oct(5, 5, 2), cyan);
    S.rod([-8, 8, 41], [-13, 13, 42], 4, 2, blue);
    // 取っ手
    S.chain([[9, -9, 37], [17, -17, 36], [18, -18, 22], [15, -15, 12], [9, -9, 10]], 2.8, 2.6, blue);
    const f = [9.8, 9.8];
    for (let k = 0; k < 2; k++) {
      const a = (t * 4 / N + k * 0.5) % 1;
      const z = 19 - (19 - lower) * a * a;
      if (a < 0.85) S.art([f[0], f[1], z], [".E.", ".D.", "DDD", ".D."].map(r => r), C("#2767b8"), false);
      else for (const d of [-3, -2, 2, 3]) S.dot([f[0] + d, f[1] - d, lower + (a > 0.92 ? 1 : 2.5)], C("#ffffff"), false);
    }
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 / N + k / 3) % 1, u = (k - 1) * 6;
      S.dot([9.8 + u * 0.7, 9.8 - u * 0.7, 3 + a * (lower - 4)], C("#ffffff"), false);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return filter_pitcher_iso;
},
function(){
const steam_burst_iso = (() => {
  // 噴き出す蒸気の一撃（アイソメトリック立体）
  const size = 80, N = 48, K = 0.708, OX = 40, OY = 57;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const gold = ramp("#e8a828"), goldHi = ramp("#ffcf3f", 0.45), hole = flat("#4a2418"), puff = ramp("#e4ebf8", 0.34), puffB = ramp("#c4cde4", 0.34), core = ramp("#ffffff", 0.2);
  function build(t, ph) {
    const sh = t % 2;
    S.box(0, 0, 2.5, 11, 11, 2.5, ramp("#8a5412"));
    S.cyl(0, 0, 5, 12, 8, 8, gold, (x, y, z) => (Math.atan2(y, x) * 8 / Math.PI + 16) % 4 < 0.7 ? ramp("#8a5412") : gold);
    S.cyl(0, 0, 12 + sh, 16 + sh, 12.5, 12.5, goldHi, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x, y) < 6.5 ? hole : goldHi);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5; S.ell(Math.cos(a) * 9.5, Math.sin(a) * 9.5, 16.5 + sh, 1.3, 1.3, 1.1, ramp("#fff6ae", 0.3)); }
    S.cyl(0, 0, 14, 25, 3.5, 6.5, core);
    for (let k = 0; k < 15; k++) {
      const age = (t / N * 2 + k / 15) % 1;
      const lane = (k * 7) % 5 - 2, ang = lane * 0.4 + Math.sin(k * 3.1) * 0.12;
      const dist = 3 + 33 * Math.pow(age, 0.75);
      const r = age < 0.7 ? 2.8 + age * 8.5 : 8.7 * (1 - age) / 0.3;
      const u = Math.sin(ang) * dist * 0.66, z = 17 + Math.cos(ang) * dist, d = ((k % 3) - 1) * 4;
      if (r >= 1.2) S.ell(u + d, -u + d, z, r, r, r * 0.92, age < 0.55 ? puff : puffB);
      if (age > 0.72) {
        const p = [u * 1.35, -u * 1.35, z - (age - 0.72) * 30];
        S.art(p, [".q.", "qqq", ".q."], C("#3f9ce0"), false);
        S.dot(p, C("#d4f3ff"), false);
      }
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return steam_burst_iso;
},
function(){
const ball_lightning_iso = (() => {
  // 漂う球電（アイソメトリック立体）
  const size = 80, N = 48, K = 0.782, OX = 39.6, OY = 57.6;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const b0 = C("#1d3a7a"), b1 = C("#2767b8"), b2 = C("#3f9ce0"), b3 = C("#83cdf5"), b4 = C("#d4f3ff"), w = C("#ffffff");
  const orb = [b0, b1, b2, b3, b4], orbHi = [b1, b2, b3, b4, w], haloIn = ramp("#d4f3ff", 0.2);
  function build(t, ph) {
    const c = [2 * Math.sin(ph) + 1.5 * Math.sin(ph * 2), -2 * Math.sin(ph) + 1.5 * Math.sin(ph * 2), 24 + 2.5 * Math.sin(ph * 2)];
    let R = 13 + Math.sin(ph * 6) * 0.8;
    const pop = t >= 36 && t < 42;
    if (pop) R = 0; else if (t >= 42) R = 4 + (t - 42) * 1.6;
    // 床に落ちる青い光
    const gr = 11 + Math.sin(ph * 6) + (pop ? 4 : 0);
    for (let k = 0; k < 48; k++) {
      const a = k * Math.PI / 24 + ph;
      S.dot([c[0] + Math.cos(a) * gr, c[1] + Math.sin(a) * gr, 0], b2, true);
      if (k % 2) S.dot([c[0] + Math.cos(a) * gr * 0.6, c[1] + Math.sin(a) * gr * 0.6, 0], b3, true);
    }
    const seed = t >> 1;
    const at = (a, b, r) => [c[0] + Math.cos(a) * Math.cos(b) * r, c[1] + Math.sin(a) * Math.cos(b) * r, c[2] + Math.sin(b) * r];
    function bolt(a, b, r0, r1, k) {
      let p = at(a, b, r0);
      for (let i = 1; i <= 4; i++) {
        const q = at(a + (hash(seed + k * 17, i) - 0.5) * 0.7, b + (hash(seed + k * 29, i) - 0.5) * 0.7, r0 + (r1 - r0) * i / 4);
        S.line([p[0], p[1], p[2] - 1], [q[0], q[1], q[2] - 1], b1, true);
        S.line(p, q, i < 3 ? b3 : b2, true);
        if (i === 2) S.line(q, at(a + 0.55, b - 0.3, r0 + (r1 - r0) * 0.8), b2, true);
        p = q;
      }
      S.dot(p, b1, true);
    }
    if (!pop) {
      const dirs = [[0.2, 0.9], [2.4, 0.1], [-0.8, 0.1], [1.57, -0.15], [3.6, 0.5], [0.3, -0.45], [-1.9, 0.4]];
      dirs.forEach(([a, b], k) => bolt(a + Math.sin(ph + k) * 0.25, b + (hash(seed, k) - 0.5) * 0.3, R - 1, R + 10 + hash(k, seed) * 6, k));
      S.ell(c[0], c[1], c[2], R, R, R, orb, (x, y, z) => {
        const dx = (x - c[0]) / R, dy = (y - c[1]) / R, dz = (z - c[2]) / R;
        const v = dx * 0.15 + dy * 0.45 + dz * 0.75;
        const swirl = Math.sin(dz * 7 + Math.atan2(dy, dx) * 3 - ph * 4);
        const set = swirl > 0.82 ? orbHi : orb;
        const i = v > 0.82 ? 4 : v > 0.55 ? 3 : v > 0.15 ? 2 : v > -0.25 ? 1 : 1;
        return [set[i], set[i], set[i], set[i], set[i]];
      });
      if (R > 8) S.spark([c[0] + R * 0.2, c[1] + R * 0.6, c[2] + R * 0.6], 2, w, b4);
    } else {
      const u = (t - 36) / 6;
      for (let k = 0; k < 22; k++) {
        const a = k * 2.399, b = Math.asin(2 * (k + 0.5) / 22 - 1) * 0.8;
        const r = 7 + u * 17 + (k % 2) * 3;
        S.line(at(a, b, r * 0.65), at(a, b, r), k % 2 ? b2 : b1, false);
        S.spark(at(a, b, r), 1, b3);
      }
      if (t < 39) { const rr = 8 - (t - 36) * 2; S.ell(c[0], c[1], c[2], rr, rr, rr, haloIn); }
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ball_lightning_iso;
}
]);
