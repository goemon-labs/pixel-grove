window.pixelBatch("5711-iso",[
function(){
const steeplechase_iso = (() => {
  // 水濠を跳ぶ障害走　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 38.1, OY = 51.1, K = 0.635;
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

const skin = ramp("#dc9064", 0.5), skinB = ramp("#b56a44", 0.55), shirt = ramp("#ea4138", 0.55), navy = ramp("#2e5cb0", 0.55), shoe = ramp("#f4f1f8", 0.4),
  hair = ramp("#6e3a30", 0.55), white = flat("#ffffff"), ink = flat("#251728"), wood = ramp("#bd6c34", 0.55), bark = ramp("#8a4626", 0.55), end = ramp("#eec07a", 0.4),
  water = ramp("#39aee8", 0.45), foam = flat("#9be4ff"), track = ramp("#d0663a", 0.55), curb = ramp("#eee4d8", 0.4);
const mixL = (a, b, t) => a + (b - a) * t;
function build(f, ph) {
  // 走路と水濠
  box(-23, 0, -3, 11, 15, 3, track, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.abs(y) - 8) < 0.9 ? curb : track));
  box(13, 0, -4, 22, 15, 3, water, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.floor(x + Math.sin(y / 3) * 2 - f / 3 + 96) % 8 === 0 ? foam : water));
  for (const y of [-16, 16]) box(13, y, -2, 22, 1.4, 2.4, curb);
  box(36, 0, -2, 1.4, 17.4, 2.4, curb);
  // 太い木の障害
  for (const y of [-14, 14]) box(-9, y, 6, 3, 2.4, 6.5, wood);
  xpr(-13, -5, circ(0, 14, 4.8, 14).map(p => [p[0], p[1]]), bark);
  box(-9, 0, 14, 4, 17, 4, bark, (x, y, z, nx, ny, nz) => (noise(x / 2, y / 6, z / 2) < 22 ? wood : bark));
  box(-9, 17.6, 14, 3, 0.8, 3, end);
  // 走者
  let x, z, pose;
  if (f < 10) { x = mixL(-28, -21, f / 10); z = mixL(20, 27, f / 10); pose = "run"; }
  else if (f < 18) { x = mixL(-21, -8, (f - 10) / 8); z = mixL(30, 34, (f - 10) / 8); pose = "step"; }
  else if (f < 30) { const t = (f - 18) / 12; x = mixL(-8, 14, t); z = mixL(34, 17, t) + 11 * Math.sin(Math.PI * t); pose = "air"; }
  else if (f < 42) { x = mixL(14, 19, (f - 30) / 12); z = 16 + Math.round((f - 30) / 4); pose = "land"; }
  else { const t = (f - 42) / 6; x = mixL(19, -28, t); z = 19 + 13 * Math.sin(Math.PI * t); pose = "air"; }
  const sw = Math.sin(f * TAU / 8);
  const Z = 1.35, P = (dx, dy, dz) => [x + dx * Z, dy * Z, z + dz * Z];
  let legF, legB, armF, armB;
  if (pose === "run") {
    legF = [P(0, 3, -5), P(4 + 3 * sw, 3, -11), P(1 + 8 * sw, 3, -18)];
    legB = [P(0, -3, -5), P(-3 - 3 * sw, -3, -12), P(-6 - 6 * sw, -3, -16)];
    armF = [P(1, 6, 7), P(-4 * sw, 8, 1), P(4 - 7 * sw, 8, 2)];
    armB = [P(1, -6, 7), P(4 + 3 * sw, -8, 2), P(6 + 6 * sw, -8, 6)];
  } else if (pose === "step") {
    legF = [P(0, 3, -5), P(7, 3, -6), [Math.min(x + 9, -9), 4, 21]];
    legB = [P(0, -3, -5), P(-6, -3, -11), P(-12, -3, -11)];
    armF = [P(1, 6, 7), P(7, 8, 4), P(10, 8, 9)];
    armB = [P(1, -6, 7), P(-5, -8, 6), P(-8, -8, 2)];
  } else if (pose === "air") {
    legF = [P(0, 3, -5), P(8, 3, -7), P(14, 3, -11)];
    legB = [P(0, -3, -5), P(-7, -3, -9), P(-12, -3, -5)];
    armF = [P(1, 6, 7), P(7, 9, 9), P(11, 9, 14)];
    armB = [P(1, -6, 7), P(-6, -9, 9), P(-9, -9, 4)];
  } else {
    legF = [P(0, 3, -5), P(6, 3, -9), P(4, 3, -17)];
    legB = [P(0, -3, -5), P(-6, -3, -10), P(-7, -3, -16)];
    armF = [P(1, 6, 7), P(7, 9, 4), P(11, 9, 0)];
    armB = [P(1, -6, 7), P(-4, -9, 11), P(-6, -9, 15)];
  }
  const leg = (l, m) => {
    chain(l, 3.6, 2.6, m);
    ell(l[2][0] + 2, l[2][1], l[2][2], 5, 3.4, 3, shoe);
  };
  leg(legB, skinB);
  chain(armB, 2.6, 2.2, skinB);
  ell(x, 0, z - 5, 6.4, 7.4, 5, navy);
  chain([P(0, 0, -2), P(2.6, 0, 8)], 6.4, 7.4, shirt, (px0, py0, pz, nx, ny) => (ny > 0.6 && Math.abs(px0 - x - 1.4) < 3.4 && Math.abs(pz - z - 4) < 3.2 ? white : shirt));
  leg(legF, skin);
  chain(armF, 2.7, 2.2, skin);
  ell(x + 5, 0, z + 20, 7.2, 7.2, 7.2, skin, (px0, py0, pz) => (pz > z + 22 || px0 < x + 2.4 ? hair : pz > z + 20 ? white : skin));
  dot([x + 10, 5, z + 19], "#251728", true); dot([x + 10, 5, z + 18], "#251728", true); dot([x + 12, 3, z + 16], "#8a3a2a", true);
  // しぶき
  if (f >= 28 && f < 46) {
    const t = (f - 28) / 17, h = Math.sin(Math.PI * Math.min(1, t * 1.15));
    if (h > 0.15) {
      for (const [dx, dy, k] of [[-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1], [-1, 1, 0.6], [1, -1, 0.6]]) {
        chain([[19 + dx * 4, dy * 4, 0], [19 + dx * (6 + 5 * t), dy * (6 + 5 * t), h * 17 * k]], 2.4 * h + 0.5, 0.8, water);
      }
      ell(19, 0, 0, 10 * h + 2, 10 * h + 2, 2.4 * h + 1, water);
    }
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, v = 24 + (i * 7) % 11;
      const p = [19 + Math.cos(a) * 17 * t, Math.sin(a) * 17 * t, 2 + v * t * 1.6 - 26 * t * t];
      dot(p, "#39aee8"); dot(p, "#9be4ff", false, 1, 0); dot(p, "#1f7fc4", false, 0, 1);
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return steeplechase_iso;
},
function(){
const yorkshire_pudding_iso = (() => {
  // ふくらむヨークシャープディング　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 52.2, K = 0.611;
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

const dough = ramp("#e89a2a", 0.6), dough2 = ramp("#c06a18", 0.6), gold = ramp("#ffc850", 0.45), tin = ramp("#8a93b0", 0.55), gravy = ramp("#a85422", 0.55),
  white = ramp("#f4f1f8", 0.4), blue = flat("#3e78d0");
function build(f, ph) {
  const rise = f < 18 ? ease(f / 18) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
  const top = 17 + 10 * rise, R = 13 + 2 * rise;
  // 型
  box(0, 0, -1.5, 27, 27, 1.5, tin, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.max(Math.abs(x), Math.abs(y)) > 24 ? ramp("#aab3cf", 0.5) : tin));
  cyl(0, 0, 0, 10, 14, 18, tin, (x, y, z) => (Math.floor(Math.atan2(y, x) * 9 + 40) % 3 === 0 ? ramp("#737b9c", 0.55) : tin));
  cyl(0, 0, 9, 11, 19, 19, tin);
  // 生地（ふくらんだ縁と中空）
  cyl(0, 0, 10, top - 3, 15, R + 1, dough, (x, y, z) => (noise(x / 2, y / 2, z / 2) < 12 ? gold : dough));
  cyl(0, 0, top - 3, top - 2.4, 9, 9, dough2);
  for (let i = 0; i < 14; i++) {
    const a = i * TAU / 14, k = (i * 5) % 3;
    const x = R * Math.cos(a), y = R * Math.sin(a);
    ell(x, y, top - 1.5 + k * 1.2 * rise, 5.6, 5.6, 4.6 + k * 0.8, i % 3 === 0 ? gold : dough, (px0, py0, pz) => (noise(px0 / 1.6, py0 / 1.6, pz / 1.6) < 14 ? dough2 : i % 3 === 0 ? gold : dough));
  }
  const lv = Math.max(0, Math.min(1, (f - 12) / 24)) * (f < 42 ? 1 : (48 - f) / 6);
  if (lv > 0.05) cyl(0, 0, top - 2.4, top - 2 + lv * 1.2, 5 + 4.4 * lv, 5 + 4.4 * lv, gravy, (x, y) => (Math.hypot(x + 3, y - 2) < 1.8 ? ramp("#d8843c", 0.4) : gravy));
  // 肉汁の器
  const pour = f >= 12 && f < 36;
  const gx = -13, gy = -8, gz = pour ? top + 17 : top + 19;
  xf(Ry(pour ? 0.55 : 0), [gx, gy, gz]);
  ell(gx, gy, gz, 10, 7, 6, white, (x, y, z) => (Math.abs(z - gz + 1) < 1 ? blue : z > gz + 3.2 ? gravy : white));
  chain([[gx + 7, gy, gz + 1], [gx + 14, gy, gz + 4]], 2.6, 1.4, white);
  chain([[gx - 8, gy, gz + 3], [gx - 14, gy, gz + 2], [gx - 13, gy, gz - 3], [gx - 7, gy, gz - 3]], 1.3, 1.3, white);
  xf();
  if (pour) {
    const a = [gx + 14, gy, gz - 3], pts = curve(a, [-1, -4, a[2] - 3], [-1, -1, top - 1], 14);
    pts.forEach((p, i) => {
      dot(p, "#a85422"); dot(p, "#4a1e10", false, 1, 0);
      if (Math.sin(i * 1.1 - f * TAU / 6) > 0.2) dot(p, "#d8843c", false, -1, 0);
    });
    path(pts, "#a85422", false);
    dot([-4 - (f % 3), 0, top + (f % 3)], "#a85422"); dot([3 + (f % 3), 0, top + (f % 2)], "#a85422");
  }
  // 湯気
  [[6, -8, 0], [9, 4, 2], [-2, 10, 4]].forEach(s => {
    for (let k = 0; k < 11; k++) {
      if ((k + (f >> 1) + s[2]) % 7 >= 5) continue;
      const p = [s[0] + 2 * Math.sin(k / 2 - ph * 3 + s[2]), s[1], top + 6 + k + s[2]];
      dot(p, "#b4b0d0", true); dot(p, "#d8d6ea", true, 1, 0);
    }
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yorkshire_pudding_iso;
},
function(){
const season_reward_track_iso = (() => {
  // 段階報酬の季節道　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 38.4, OY = 47.7, K = 0.641;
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

const panel = ramp("#3f4a94", 0.6), edge = ramp("#6270c4", 0.45), on = ramp("#34d696", 0.55), off = ramp("#7a82a0", 0.55), gold = ramp("#ffc423", 0.55), red = ramp("#ea4138", 0.55),
  blue = ramp("#3ec6f4", 0.5), pink = ramp("#d45cc4", 0.55), white = ramp("#f4f1f8", 0.4), wood = ramp("#bd6c34", 0.5), dk = flat("#262a3c"), ink = flat("#251728");
function build(f, ph) {
  const prog = Math.min(1, f / 32), end = -28 + 45 * prog;
  box(0, 0, -3, 36, 13, 3, panel, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) > 33.5 || Math.abs(y) > 10.5) ? edge : panel));
  // 後ろの飾り旗
  for (const x of [-20, 4]) cyl(x, -11, 0, 36, 1.3, 1.3, gold);
  box(-8, -11, 30, 15, 1.4, 6, red, (x, y, z) => (Math.abs(z - 30) > 4 ? ramp("#ff7d62", 0.5) : red));
  const sp = [];
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * TAU / 10, r = i % 2 ? 3 : 7.4; sp.push([-8 + r * Math.cos(a), 30 + r * Math.sin(a)]); }
  for (let i = 0; i < 10; i++) ypr(-9.6, -8, [[-8, 30], sp[i], sp[(i + 1) % 10]], gold);
  // 進み具合の線
  box(-6, 2, 1, 24, 2.6, 1.2, off, (x) => (x <= end ? on : off));
  if (prog < 1) star([end, 2, 3.5], 2, "#b4ffd4");
  [-27, -12, 3].forEach((x, i) => {
    const lit = end >= x, t = f - Math.ceil((x + 28) / 45 * 32), pop = lit && t >= 0 && t < 4 ? 1 : 0;
    cyl(x, 2, 0, 3.4 + pop, 6.6 + pop, 6.6 + pop, lit ? gold : off, (px0, py0, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(px0 - x, py0 - 2) < 4 ? (lit ? on : ramp("#3e445c", 0.5)) : lit ? gold : off));
    if (lit) path([[x - 2.4, 2, 6], [x, 3.6, 6], [x + 2.6, 0.4, 6]], "#ffffff", false);
    if (lit && t >= 0 && t < 8) for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8, r = 8 + t * 0.5;
      dot([x + r * Math.cos(a), 2 + r * Math.sin(a), 5], "#ffe477", true);
    }
    const z = 15 + (lit ? 2.6 * Math.abs(Math.sin(ph * 2 + i)) : 0);
    if (i === 0) {
      ypr(0.5, 3.5, circ(x, z, 6, 16), gold, (px0, y, pz, nx, ny) => (ny > 0.5 && Math.abs(px0 - x) < 1.2 && Math.abs(pz - z) < 3.4 ? ramp("#8a5412", 0.3) : gold));
    } else if (i === 1) {
      ypr(0, 4, [[x, z - 6], [x + 6.6, z + 1], [x + 3.4, z + 5], [x - 3.4, z + 5], [x - 6.6, z + 1]], blue, (px0, y, pz) => (pz > z + 1.4 ? ramp("#b8f4ff", 0.3) : blue));
    } else {
      ell(x, 2, z - 1, 5, 5, 5, pink);
      cyl(x, 2, z + 2.5, z + 7, 2.2, 2.2, white);
      cyl(x, 2, z + 6.6, z + 9, 2.6, 2.6, wood);
    }
    line([x, 2, 7.5], [x, 2, 9.5], lit ? "#ffc423" : "#555b78", true, 1);
  });
  // 宝箱
  const open = f >= 33, shake = !open && f >= 27 ? (f % 2 ? 0.8 : -0.8) : 0, cx = 25 + shake;
  const band = (m) => (px0, y, z, nx, ny, nz) => (Math.abs(Math.abs(px0 - cx) - 5.4) < 1.2 ? gold : m);
  box(cx, 0, 6, 9, 9, 6, red, (px0, y, z, nx, ny, nz) => (z > 9.6 ? gold : Math.abs(Math.abs(px0 - cx) - 5.4) < 1.2 ? gold : red));
  if (open) box(cx, 0, 12.4, 7.6, 7.6, 0.6, gold);
  const lift = f < 35 && open ? 0.5 : 1;
  xf(Rx(open ? 1.9 * lift : 0), [cx, -9, 12]);
  xpr(cx - 9, cx + 9, [[-9, 12], [9, 12], [9, 15], [5, 18.6], [0, 19.6], [-5, 18.6], [-9, 15]], red, band(red));
  xf();
  if (!open) box(cx, 9.6, 11.5, 2.6, 0.8, 3, gold);
  if (open) {
    const t = f - 33;
    for (let k = 0; k < 7; k++) {
      const a = (k + 0.5) * Math.PI / 7, r = 6 + (t % 8) * 1.1;
      star([cx + Math.cos(a) * r, 2 - Math.cos(a) * r * 0.5, 14 + Math.sin(a) * r], k % 3 === 0 ? 1 : 0, "#ffc423", "#fff09a");
    }
  }
  for (let i = 0; i < 7; i++) box(-22 + i * 7, 9, 0.4, 1.8, 1, 0.6, flat(i <= prog * 6 ? "#ffcb3d" : "#2c3470"));
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return season_reward_track_iso;
},
function(){
const golden_spurs_iso = (() => {
  // 金の拍車　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 38.3, OY = 44.8, K = 0.68;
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

const gold = ramp("#ffc423", 0.6), lea = ramp("#93492a", 0.55), lea2 = ramp("#c06e3e", 0.5), steel = ramp("#aab3cf", 0.55), hole = flat("#3e1c14"), cloth = ramp("#4f5aa8", 0.55), trim = ramp("#8a94d0", 0.45);
function build(f, ph) {
  const t = f / N;
  [[-6, -18, 1], [4, 18, -1]].forEach(([ox, oy, dir]) => {
    const z = 5;
    // かかと金具（U字）
    const U = curve([ox - 17, oy - 10, z], [ox + 3, oy - 13, z], [ox + 7, oy, z], 10).concat(curve([ox + 7, oy, z], [ox + 3, oy + 13, z], [ox - 17, oy + 10, z], 10).slice(1));
    chain(U, 2.5, 2.5, gold);
    for (const s of [-1, 1]) { ell(ox - 17, oy + s * 10, z, 3.6, 3.6, 3.2, gold); dot([ox - 16, oy + s * 10, z + 4], "#3e1c14", true); }
    // 革帯
    chain(curve([ox - 11, oy - 11.5, z], [ox - 9, oy, z + 25], [ox - 11, oy + 11.5, z], 18), 2.2, 2.2, lea, (x, y, pz) => (Math.floor(y - oy + 40) % 6 === 0 ? lea2 : lea));
    // 尾錠
    box(ox - 10, oy + 7, z + 10, 2.4, 2.8, 2.8, steel, (x, y, pz, nx, ny, nz) => (Math.abs(y - oy - 7) < 1.2 && Math.abs(pz - z - 10) < 1.2 ? hole : steel));
    // 軸と歯車
    const cx = ox + 24, cz = z + 7;
    chain([[ox + 8, oy, z], [ox + 15, oy, z + 1], [cx, oy, cz]], 2.4, 1.8, gold);
    const rot = dir * t * TAU / 3;
    for (let i = 0; i < 8; i++) {
      const a = rot + i * TAU / 8, P = (r, b) => [cx + r * Math.cos(b), cz + r * Math.sin(b)];
      ypr(oy - 1.2, oy + 1.2, [P(2, a - 1.2), P(13, a), P(2, a + 1.2)], gold);
    }
    ypr(oy - 2.2, oy + 2.2, circ(cx, cz, 5, 16), gold);
    ypr(oy - 3, oy + 3, circ(cx, cz, 1.9, 10), steel);
  });
  // 音の輪と光
  const k = f % 12;
  if (k < 6) for (const [ox, oy] of [[19, -15], [27, 14]]) {
    for (const [a0, a1] of [[-0.3, 0.5], [2.4, 3.2]]) {
      const pts = [];
      for (let a = a0; a <= a1 + 0.01; a += 0.16) pts.push([ox + (13 + k * 0.7) * Math.cos(a) * 0.7, oy, 12 + (13 + k * 0.7) * Math.sin(a)]);
      path(pts, "#e89a10", false);
    }
  }
  [[18, -15, 27, 0], [26, 14, 27, 12], [-16, -24, 18, 24], [-18, 22, 14, 36], [22, -26, 8, 30], [-24, 2, 26, 6]].forEach(s => {
    const u = (f + s[3]) % 24;
    if (u < 8) star([s[0], s[1], s[2]], u < 2 || u > 5 ? 1 : 3, "#ffb200", "#fff7c0");
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return golden_spurs_iso;
},
function(){
const cochlear_implant_iso = (() => {
  // 人工内耳の体外機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 43, OY = 61.2, K = 0.985;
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

const shell = ramp("#b4bdda", 0.58), dk = ramp("#565d80", 0.55), dk2 = ramp("#3e445c", 0.5), hookC = ramp("#d8def0", 0.45), mat = ramp("#f2c9b0", 0.45);
const led = flat("#5ff5ff");
function build(f, ph) {
  const b = Math.sin(ph);
  // 本体（耳かけ型）
  const body = curve([-12, 0, 36 + b], [7, 0, 28 + b], [-7, 0, 9 + b], 20);
  chain(body, 6.4, 6, shell, (x, y, z) => (Math.abs(z - 16 - b) < 1 ? dk : shell), 1.1);
  chain([[-7, 0, 9 + b], [-12, 0, 4.6]], 5.8, 4.6, dk);
  box(-1.5, 6, 23 + b, 1.8, 1, 4, dk);
  box(-1.5, 7, 25.4 + b, 1.4, 0.6, 1.4, led);
  ell(-11, 4.6, 36 + b, 1.8, 1.8, 1.8, dk2);
  dot([-10, 6.4, 7], "#8dff7a");
  // 耳かけフック
  chain(curve([-12, 0, 37 + b], [-26, 0, 48 + b], [-27, 0, 28 + b], 18), 3, 1.4, hookC, null, 0.8);
  // ケーブル
  const cable = curve([-9, -2, 39 + b], [2, -6, 58], [15, 0, 39], 14).concat(curve([15, 0, 39], [21, 2, 33], [18, 4, 26], 8).slice(1));
  chain(cable, 1.4, 1.4, dk2);
  // 送信コイル
  const cx = 17, cz = 15;
  ypr(2, 7, circ(cx, cz, 13, 30), shell);
  ypr(7, 8.2, circ(cx, cz, 10, 28), dk, (x, y, z) => (Math.hypot(x - cx, z - cz) < 4.6 ? shell : dk));
  ypr(8, 9.4, circ(cx, cz, 3.4, 16), shell);
  box(cx, 4.5, cz + 13, 3.4, 2.5, 2, dk);
  const step = Math.floor((f % 24) / 3);
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 2 - i * TAU / 8;
    const p = [cx + 7.3 * Math.cos(a), 9.6, cz + 7.3 * Math.sin(a)];
    const on = i === step, near = i === (step + 7) % 8;
    puff(p, 1.4, on ? "#d8fbff" : near ? "#3ec6f4" : "#1c4a7a", null, true);
    if (on) star(p, 2, "#3ec6f4");
  }
  dot([cx, 9.6, cz], step < 4 ? "#3ec6f4" : "#1f78c8");
  // 音の波
  for (let i = 0; i < 2; i++) {
    const t = ((f % 16) / 16 + i / 2) % 1, r = 17 - t * 11;
    const pts = [];
    for (let a = -0.8; a <= 0.81; a += 0.16) pts.push([-10 - r * Math.cos(a), 8, 18 + r * Math.sin(a)]);
    path(pts, t > 0.6 ? "#1f78c8" : "#3ea6f4", false, 2);
  }
  // 信号の点
  const k = Math.floor((f % 16) / 16 * cable.length);
  star([cable[k][0], cable[k][1] + 2, cable[k][2] + 1], 1, "#3ec6f4");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cochlear_implant_iso;
},
function(){
const peat_block_iso = (() => {
  // 切り出した泥炭の塊　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 41.3, OY = 51, K = 0.647;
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

const peat = ramp("#53342a", 0.55), peatL = ramp("#75503a", 0.5), peatD = ramp("#37211a", 0.5), fiber = flat("#c99a62"), moss = ramp("#5aa036", 0.6), moss2 = ramp("#35702a", 0.55),
  root = ramp("#d4a870", 0.5), soil = ramp("#6e6488", 0.45);
const tex = (seed) => (x, y, z) => {
  const n = noise((x + y) / 3.4 + seed, z / 1.1, (x - y) / 5);
  if (noise(x * 1.3 + seed, y * 1.3, z * 1.3) < 3) return fiber;
  return n < 26 ? peatD : n > 80 ? peatL : peat;
};
function build(f, ph) {
  box(-12, 9, 7, 13, 14, 7.6, peat, tex(3));
  box(14, -9, 6.4, 11, 15, 7, peat, tex(11));
  xf(Rz(0.18), [-2, -1, 21]);
  box(-2, -1, 21, 15, 13, 7, peat, tex(23));
  xf();
  // 苔
  for (const [x, y, z, r] of [[-8, -6, 28, 6], [-2, -8, 28.4, 5], [-11, 0, 28, 4], [5, -5, 27.6, 3], [-20, 18, 14.8, 4.4], [20, -18, 13.6, 4], [23, -13, 13.4, 3]]) {
    ell(x, y, z, r, r, r * 0.5, moss, (px0, py0, pz) => (noise(px0, py0, pz) < 30 ? moss2 : moss));
  }
  for (const [x, y, z, h] of [[-9, 23, 14, 4], [1, 18, 14, 3], [25, -14, 13, 4], [-3, 13, 27, 3]]) chain([[x, y, z], [x, y + 0.6, z - h]], 1.2, 0.8, moss2);
  // 芽
  const s = Math.sin(ph);
  chain([[-5, -5, 30], [-4 + s, -5, 40]], 1.1, 1, moss2);
  ell(-8 + s, -4, 41, 3.8, 2.4, 1.8, moss);
  ell(0 + s, -6, 43, 4.2, 2.6, 2, moss);
  // 根
  chain([[13, 4, 25], [18, 9, 20 + s], [23, 11, 21 + s]], 1.1, 0.7, root);
  chain([[18, 9, 20 + s], [19, 12, 15 + s]], 0.8, 0.6, root);
  chain([[-17, 23, 8], [-22, 25, 11 + s], [-25, 27, 9 + s]], 1.1, 0.7, root);
  chain([[0, 23.4, 9], [3, 24.4, 4], [1, 25, 1]], 0.9, 0.6, root);
  // 水滴
  const drop = (x, y, z, floor, off) => {
    const t = (f + off) % 24;
    if (t < 12) {
      puff([x, y, z - (t > 5 ? 1 : 0)], t > 5 ? 2 : 1.3, "#5ac8f4", "#2a86c8", true);
      dot([x, y, z], "#e8fbff");
    } else if (t < 19) {
      const k = t - 12, h = z - 2 - (z - 2 - floor) * k * k / 36;
      puff([x, y, h], 1.4, "#5ac8f4", "#2a86c8", true);
      dot([x, y, h + 2], "#9be4ff");
    } else {
      const k = t - 19;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot([x + dx * (2 + k), y + dy * (2 + k), floor + (k < 2 ? 1 : 0)], "#5ac8f4", true);
      dot([x, y, floor], "#2a86c8", true);
    }
  };
  drop(13, 13, 24, 0, 0);
  drop(27, -3, 11, 0, 9);
  drop(-18, 25, 12, 0, 17);
  [[8, 8, 29], [-2, 24, 12], [26, 2, 14]].forEach((p, i) => { if ((f + i * 16) % 48 < 8) star(p, 1, "#9be4ff"); });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return peat_block_iso;
},
function(){
const traction_engine_iso = (() => {
  // 蒸気のけん引自動車　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 41.1, OY = 58.1, K = 0.725;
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

const blk = ramp("#4a4a68", 0.6), iron = ramp("#868cac", 0.58), red = ramp("#ea4138", 0.55), gold = ramp("#ffc423", 0.55), dark = flat("#262236"), smoke = ramp("#d8d6e8", 0.3), steel = ramp("#aab3cf", 0.55), ground = ramp("#a8926a", 0.5);
const along = (cx, cy, cz, x0, x1, r, mat, pat) => { rod([x0, cy, cz], [x1, cy, cz], r, r, mat, pat); };
function build(f, ph) {
  const t = f / N, vib = (f >> 1) % 2 ? 0.8 : 0;
  // 煙
  for (let i = 0; i < 3; i++) {
    const k = ((f % 24) / 24 + i / 3) % 1;
    const x = 23 - k * 30, z = 50 + 9 * k, r = 3 + k * 4;
    ell(x, 0, z, r, r, r * 0.85, smoke);
    ell(x - r * 0.6, r * 0.5, z - 1, r * 0.65, r * 0.65, r * 0.6, smoke);
  }
  // ボイラー
  const bz = 20 + vib;
  along(0, 0, bz, -12, 25, 9, blk, (x, y, z) => (Math.abs(z - 2) < 1 || Math.abs(z - 14) < 1 || Math.abs(z - 27) < 1 ? gold : blk));
  along(0, 0, bz, 25, 29, 9.6, iron);
  along(0, 0, bz, 29, 30, 5, blk);
  cyl(23, 0, bz + 6, bz + 24, 3.6, 3.6, blk);
  cyl(23, 0, bz + 23, bz + 27, 4, 5.6, gold);
  ell(6, 0, bz + 9, 4.6, 4.6, 4.6, gold);
  cyl(6, 0, bz + 12, bz + 15, 1.4, 1.4, gold);
  // 運転台と屋根
  box(-18, 0, 17 + vib, 8, 10, 9, red, (x, y, z) => (Math.abs(z - 22 - vib) < 0.9 || Math.abs(z - 12 - vib) < 0.9 ? gold : red));
  for (const [x, y] of [[-25, 9], [-25, -9], [-11, 9], [-11, -9]]) cyl(x, y, 25, 41 + vib, 1.1, 1.1, iron);
  box(-18, 0, 42.4 + vib, 11, 13, 1.8, red, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(y) < 9 ? red : gold) : gold));
  const wheel = (cx, cy, R, rot, spokes, lugs) => {
    const cz = R;
    const w = (x, y, z) => {
      const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx) + rot;
      if (d > R - 2.8) return lugs && Math.cos(a * lugs) > 0.5 && d > R - 1.4 ? blk : iron;
      if (d > R - 4) return dark;
      if (Math.abs(Math.sin(a * spokes / 2)) * d < 1.5) return red;
      return null;
    };
    ypr(cy - 2, cy + 2, circ(cx, cz, R, 26), iron, w);
    ypr(cy - 2.6, cy + 2.8, circ(cx, cz, R * 0.24, 12), gold);
  };
  for (const s of [-1, 1]) {
    wheel(-15, s * 14, 16, t * TAU * 5 / 8, 8, 16);
    wheel(21, s * 12, 9.5, t * TAU * 8 / 6, 6, 10);
  }
  // はずみ車と連接棒
  const fx = 1, fz = bz + 13, a = -t * TAU * 8;
  ypr(8.5, 11, circ(fx, fz, 9, 24), iron, (x, y, z) => {
    const dx = x - fx, dz = z - fz, d = Math.hypot(dx, dz);
    if (d > 6.8) return iron;
    return Math.abs(Math.sin((Math.atan2(dz, dx) + t * TAU * 8 / 4) * 2)) * d < 1.3 ? red : null;
  });
  ypr(8, 11.6, circ(fx, fz, 2, 10), gold);
  chain([[fx + 4 * Math.cos(a), 12, fz + 4 * Math.sin(a)], [18, 10, bz + 7]], 1.3, 1.3, steel);
  // 蒸気
  for (let i = 0; i < 4; i++) {
    const u = (f + i * 3) % 12;
    if (u < 8) { const p = [31 + u * 0.6, 4 + i, 12 + u * 0.5]; dot(p, "#b4b2cc"); dot(p, "#d8d6e8", false, 1, -1); }
    if (u < 7 && f % 24 < 14) puff([6 - u * 0.8 + i, 0, bz + 16 + u * 1.4], 1.2, "#e8e8f6", "#a7a4c8", true);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return traction_engine_iso;
},
function(){
const maple_sugar_shack_iso = (() => {
  // 楓蜜の煮詰め小屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 49.4, K = 0.55;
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

const cab = ramp("#b4482a", 0.55), cabD = ramp("#8a3020", 0.55), snow = ramp("#dcebff", 0.36), wood = ramp("#bd6c34", 0.55), trunk = ramp("#8a6048", 0.55), trunkD = ramp("#624034", 0.5),
  leaf = ramp("#ee6420", 0.5), leaf2 = ramp("#c43c18", 0.5), steel = ramp("#aab3cf", 0.55), steam = ramp("#eeeefa", 0.24), syrup = ramp("#d8860e", 0.4), stone = flat("#8ea6d0");
function build(f, ph) {
  box(2, 2, -2.5, 30, 30, 2.5, snow, (x, y, z, nx, ny, nz) => (nz > 0.5 && noise(x / 3, y / 3) < 14 ? ramp("#c2d6f4", 0.36) : nz > 0.5 ? snow : ramp("#9ab0d8", 0.4)));
  // 小屋
  const logs = (m) => (x, y, z) => (Math.floor(z) % 4 === 0 ? cabD : m);
  box(-6, -5, 10, 17, 13, 10, cab, logs(cab));
  const glow = flat(f % 16 < 8 ? "#ffe066" : "#ffcf3a");
  // 戸と明かり
  box(11.4, -5, 7, 0.6, 4.6, 7, wood, (x, y, z) => (Math.abs(y + 5) < 0.6 ? cabD : wood));
  dot([12.4, -2.4, 7], "#fff09a", true);
  box(-9, 8.6, 11, 6, 0.8, 5, wood);
  box(-9, 9.6, 11, 4.4, 0.6, 3.4, glow, (x, y, z) => (Math.abs(x + 9) < 0.7 || Math.abs(z - 11) < 0.6 ? cabD : glow));
  box(-9, 10, 5.6, 7, 1.6, 1, snow);
  // 屋根
  xpr(-25, 13, [[-21, 19], [11, 19], [-5, 34]], cab, (x, y, z, nx) => (nx > 0.5 ? (z > 29.5 - Math.abs(y + 5) * 0.2 ? snow : Math.floor(y + 40) % 4 === 0 ? cabD : cab) : snow));
  for (const [x, l] of [[-20, 5], [-13, 3], [3, 4], [10, 3]]) chain([[x, 11.4, 19], [x, 11.6, 19 - l]], 1, 0.6, stone);
  // 換気の小屋根
  box(-11, -5, 34, 7, 5, 4, cab, (x, y, z) => (Math.floor(z) % 2 === 0 && z < 37 ? cabD : cab));
  xpr(-19.5, -2.5, [[-12, 37.6], [2, 37.6], [-5, 43.6]], snow, (x, y, z, nx) => (nx > 0.5 ? cabD : snow));
  // 湯気
  for (let i = 0; i < 4; i++) {
    const k = ((f % 24) / 24 + i / 4) % 1;
    const x = -10 + k * 14, y = -4 - k * 8, z = 45 + k * 15, r = 2.6 + k * 4.4;
    ell(x, y, z, r, r, r * 0.8, steam);
    ell(x - r * 0.6, y + r * 0.5, z - 1.5, r * 0.6, r * 0.6, r * 0.5, steam);
  }
  // 楓
  cyl(19, -20, 0, 32, 4, 3, trunk, (x, y, z) => (noise(Math.atan2(y + 20, x - 19) * 5, z / 4) < 30 ? trunkD : trunk));
  for (const [x, y, z, r, m] of [[19, -20, 37, 8.5, leaf], [24, -16, 33, 5.6, leaf2], [14, -22, 33, 5.6, leaf2], [22, -23, 42, 5, leaf]]) ell(x, y, z, r, r, r * 0.8, m, (px0, py0, pz) => (noise(px0 / 1.5, py0 / 1.5, pz / 1.5) < 22 ? ramp("#ffa23a", 0.4) : m));
  // 注ぎ口と桶
  chain([[19, -17, 19], [20, -10, 18]], 1.3, 1.3, steel);
  cyl(20, -10, 0, 10, 5.6, 7, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x - 20, y + 10) < 5.2 ? syrup : wood) : Math.abs(z - 2.5) < 0.9 || Math.abs(z - 8) < 0.9 ? steel : wood));
  const u = f % 12;
  if (u < 9) {
    const z = 17 - u * u * 0.11;
    puff([20, -10, z], 1.4, "#f0a014", "#a86008", true);
    dot([20, -10, z + 2], "#ffd45a");
  } else {
    dot([17 - (u - 9), -10, 12.5], "#ffc423"); dot([23 + (u - 9), -10, 12.5], "#ffc423"); dot([20, -10, 11], "#ffe37a");
  }
  // 降る雪
  for (let i = 0; i < 11; i++) {
    const z = 56 - ((i * 17 + f) % 48);
    const x = -22 + (i * 23) % 50 + Math.sin(ph * 2 + i), y = -8 + (i * 31) % 34;
    dot([x, y, z], "#8fb4e8", true); dot([x, y, z], "#ffffff", true, 0, -1);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return maple_sugar_shack_iso;
},
function(){
const ems_ab_belt_iso = (() => {
  // 腹筋を刺激する電気ベルト　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 39.4, OY = 43.3, K = 0.6;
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

const sheet = ramp("#2e2c46", 0.55), rim = ramp("#60647e", 0.45), pad = ramp("#777e9e", 0.55), padOn = ramp("#39aee8", 0.45), padIn = ramp("#565c7c", 0.45), glow = ramp("#d8fbff", 0.2), unit = ramp("#aab3cf", 0.55), screen = ramp("#2e5cb0", 0.45), white = flat("#ffffff"), towel = ramp("#e6e2f0", 0.4);
function build(f, ph) {
  const step = Math.floor((f % 24) / 4), row = step % 3, tw = f % 4 < 2 ? 1 : -0.6;
  // 下敷き（厚み）
  // 蝶形のシート
  const Z = (u, v) => [u, v];
  for (const d of [-1, 1]) {
    const q = pts => vpr(0, 4, pts.map(p => [d * p[0], p[1]]), sheet);
    q([Z(0, -14), Z(9, -27), Z(23, -28), Z(30, -20), Z(26, -12), Z(16, -8), Z(0, -6)]);
    q([Z(0, -10), Z(18, -10), Z(31, -6), Z(31, 6), Z(18, 10), Z(0, 10)]);
    q([Z(0, 6), Z(15, 8), Z(25, 14), Z(27, 24), Z(19, 29), Z(8, 26), Z(0, 14)]);
  }
  box(0, 0, 2, 2.4, 18, 2, sheet);
  // 六つのパッド
  for (let r = 0; r < 3; r++) for (const d of [-1, 1]) {
    const on = r === row;
    const x = d * ([17, 22, 16][r] + (on ? tw : 0)), y = [-19, 0, 19][r], z = on ? 5.6 + (tw > 0 ? 1.4 : 0) : 5;
    cyl(x, y, 3.6, z, 7.4, 7.4, on ? padOn : pad);
    cyl(x, y, z - 0.2, z + 0.6, 4.2, 4.2, on ? glow : padIn);
    line([x - 2.4, y, z + 1.4], [x + 2.4, y, z + 1.4], on ? "#1f7fc4" : "#a6aecb", true);
    if (on) {
      const e = (f % 4) >> 1;
      for (const k of [-1, 1]) line([x + d * 6, y + k * 7, 7], [x + d * (9 + e), y + k * (10 + e), 9], "#2a9ae8", false, 2);
    }
    // パッドへ伝う青い波
    const a = [d * 6, [-4, 0, 4][r]], b = [x - d * 7, y];
    const n = 16;
    for (let i = 0; i <= n; i++) {
      const k = i / n, w = ((i - f) % 8 + 8) % 8;
      const p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(i * 1.4) * 0.8, 4.4];
      dot(p, on && w < 5 ? "#5ff5ff" : "#2a6aaa", true);
      if (on && w < 5) dot(p, "#1f7fc4", true, 0, 1);
    }
  }
  // 中央の操作器
  vpr(3, 9, circ(0, 0, 1, 20).map(p => [p[0] * 7.6, p[1] * 11]), unit);
  vpr(8, 10, circ(0, 0, 1, 18).map(p => [p[0] * 5.4, p[1] * 8.4]), screen);
  path([[-2.6, -4.5, 11], [2.6, -4.5, 11]], "#ffffff", false);
  path([[0, -7, 11], [0, -2, 11]], "#ffffff", false);
  path([[-2.6, 5, 11], [2.6, 5, 11]], "#ffffff", false);
  puff([0, 0.6, 11], 1.6, f % 8 < 4 ? "#5ff5ff" : "#2a9ae8", null, false);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ems_ab_belt_iso;
},
function(){
const glitter_glue_iso = (() => {
  // きらきらラメのり　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 46.5, K = 0.569;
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

const card = ramp("#f0ecf8", 0.4), glue = ramp("#ee74cc", 0.5), glass = ramp("#b8dcff", 0.4), glassD = ramp("#86b4e8", 0.5), cap = ramp("#d45cc4", 0.55), white = flat("#ffffff");
function build(f, ph) {
  const prog = f < 36 ? f / 35 : 1;
  box(0, 0, -2.4, 31, 27, 2, card);
  const way = [];
  for (let i = 0; i <= 60; i++) { const t = i / 60; way.push([-25 + 48 * t, 13 + 7 * Math.sin(t * TAU * 1.5), 2.2]); }
  const n = Math.max(2, Math.round(prog * 60)), tip = way[n];
  chain(way.slice(0, n + 1), 3.3, 3.3, glue, null, 1);
  for (let i = 3; i < n; i += 5) {
    const p = way[i], k = (i + (f >> 2)) % 3;
    dot([p[0] + (i % 3) - 1, p[1], p[2] + 3.6], ["#ffe066", "#ffffff", "#6ff0ff"][k]);
    if ((i * 7 + f) % 24 < 6) star([p[0], p[1], p[2] + 5], 2, "#ffc423", "#ffffff");
  }
  // チューブ（先端を線の先に合わせて斜めに持つ）
  const u = [-0.2 - 0.25 * (1 - prog), -0.62, 0.76], l = Math.hypot(...u);
  const at = d => [tip[0] + u[0] / l * d, tip[1] + u[1] / l * d, tip[2] + 2.4 + u[2] / l * d];
  const squeeze = f < 36 ? (f % 8 < 4 ? 0 : 0.8) : 0;
  rod(at(0), at(7), 1, 3, cap);
  rod(at(6), at(10), 4, 4, cap);
  const flecks = [];
  for (let i = 0; i < 18; i++) flecks.push([12 + ((i * 13) % 20) - (f < 36 ? ((f + i * 3) % 12) / 4 : 0), ((i * 7) % 11) - 5 + Math.sin(ph + i), i % 2 === 0]);
  rod(at(9), at(16), 4.2, 7.6 - squeeze, glass);
  rod(at(16), at(33), 7.6 - squeeze, 7.4, glass);
  rod(at(33), at(38), 8.4, 8.4, cap);
  for (let i = 0; i < flecks.length; i++) {
    const [d, s, gold] = flecks[i], p = at(d), q = [p[0] + s * 0.7, p[1] + 6, p[2] + 2 + s * 0.3];
    dot(q, gold ? "#f4ae10" : "#8e94b8"); dot(q, gold ? "#ffe066" : "#ffffff", false, 1, 0);
    if ((i * 5 + f) % 24 < 4) star(q, 1, gold ? "#ffc423" : "#8e94b8");
  }
  const a = at(15), b = at(30);
  line([a[0] - 3, a[1] + 5, a[2] + 4], [b[0] - 3, b[1] + 5, b[2] + 4], "#ffffff", false);
  if (f < 36) star([tip[0], tip[1], tip[2] + 3], 1, "#ffffff", "#ffe066");
  else [[-22, -8], [-4, -2], [26, 0], [-12, 23], [16, 23]].forEach((s, i) => {
    const k = (f + i * 3) % 12;
    star([s[0], s[1], 5], k < 4 ? 1 : k < 8 ? 2 : 0, i % 2 ? "#e040b0" : "#ffb200", "#fff7c0");
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return glitter_glue_iso;
}
]);
