window.pixelBatch("5701-iso",[
function(){
const laser_level_iso = (() => {
  // 墨出しレーザー器　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 46.6, OY = 61.6, K = 0.88;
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

const yel = ramp("#ffc423", 0.55), dk = ramp("#4a506c", 0.6), steel = ramp("#aab3cf", 0.55), lens = flat("#ff2a4d"), foot = ramp("#3e445c", 0.5);
function build(f, ph) {
  const hub = [0, 0, 27];
  for (const [fx, fy] of [[19, 3], [3, 19], [-15, -15]]) {
    chain([hub, [fx, fy, 2]], 1.9, 1.5, steel);
    box(fx, fy, 1.4, 2.6, 2.6, 1.4, foot);
  }
  chain([[0, 0, 12], hub], 1.4, 1.4, dk);
  cyl(0, 0, 26, 30, 6.5, 6.5, dk);
  const a = Math.sin(ph) * 0.32;
  xf(Rz(a), hub);
  box(0, 0, 41, 10, 9, 11, yel, (x, y, z) => (z < 33.5 ? dk : yel));
  box(0, 0, 53.5, 7.5, 6.5, 1.6, dk);
  ell(0, 0, 56, 3.5, 3.5, 2.4, dk);
  ell(0, 9, 43, 4.6, 1.4, 4.6, dk);
  ell(0, 10.2, 43, 2.4, 1.2, 2.4, lens);
  box(10.2, 1, 46, 0.6, 4, 2.4, dk);
  const t = ease(Math.min(1, (f % 24) / 10));
  const c = f % 4 < 2 ? "#ff2a4d" : "#ff5a74";
  const L = 10 + 20 * t, V = 8 + 16 * t;
  line([-L, 12, 43], [L, 12, 43], c);
  line([0, 12, 43 - V], [0, 12, 43 + V], c);
  for (let k = 7; k < L; k += 6) if ((k + f) % 12 < 3) { dot([-k, 12, 43], "#ffc4cc"); dot([k, 12, 43], "#ffc4cc"); }
  star([0, 12, 43], f % 12 < 6 ? 2 : 3, "#ff9aa6");
  xf();
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return laser_level_iso;
},
function(){
const gearwork_room_iso = (() => {
  // 時計塔の歯車部屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40.6, OY = 52.5, K = 0.611;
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

const wallA = ramp("#6e3f54", 0.55), wallB = ramp("#5c344a", 0.55), floorC = ramp("#8a5030", 0.55), brass = ramp("#dda032", 0.55),
  copper = ramp("#cd6f38", 0.55), steel = ramp("#aab3cf", 0.55), dial = flat("#ffe9a8"), dialIn = flat("#fff6cf"), tick = flat("#8a4a22"), hand = flat("#4a2418");
const brick = (m) => (u, z) => ((Math.floor(z / 5) * 5 === Math.floor(z) || Math.floor(u + (Math.floor(z / 5) % 2) * 5) % 10 === 0) ? flat("#3a2034") : m);
const bA = brick(wallA), bB = brick(wallB);
function gear(axis, at, u, v, R, n, rot, mat) { // axis 1:奥の右壁(Y一定) 2:奥の左壁(X一定)
  const P = axis === 1 ? ypr : xpr;
  P(at, at + 3, circ(u, v, R, 24), mat, (x, y, z) => {
    const a = (axis === 1 ? x : y) - u, b = z - v, d = Math.hypot(a, b), t = Math.atan2(b, a) - rot;
    if (d < R - 2.6 && d > R * 0.34 && Math.abs(Math.sin(t * 2)) * d > 1.5) return null;
    return mat;
  });
  for (let i = 0; i < n; i++) {
    const a = rot + i * TAU / n, w = Math.PI / n * 0.55;
    const p = (r, t) => [u + r * Math.cos(t), v + r * Math.sin(t)];
    P(at, at + 3, [p(R - 0.6, a - w * 1.2), p(R + 2.6, a - w * 0.6), p(R + 2.6, a + w * 0.6), p(R - 0.6, a + w * 1.2)], mat);
  }
  P(at, at + 5, circ(u, v, Math.max(1.8, R * 0.2), 10), steel);
}
function build(f, ph) {
  const t = f / N;
  box(2, 2, -2, 26, 26, 2, floorC, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.floor(y) % 8 === 0) ? flat("#5a2a1c") : floorC));
  box(-25.5, 2, 24, 1.5, 26, 24, wallA, (x, y, z, nx) => (nx > 0.5 ? bA(y, z) : wallA));
  box(1, -25.5, 24, 25, 1.5, 24, wallB, (x, y, z, nx, ny) => (ny > 0.5 ? bB(x, z) : wallB));
  // 裏返しの文字盤
  ypr(-24, -23, circ(1, 29, 16, 28), brass);
  ypr(-24, -22.4, circ(1, 29, 13, 28), dial, (x, y, z) => {
    const a = x - 1, b = z - 29, d = Math.hypot(a, b);
    if (d > 9 && Math.abs(Math.sin(Math.atan2(b, a) * 6)) < 0.28) return tick;
    return d < (f % 24 < 12 ? 7 : 8) ? dialIn : dial;
  });
  line([1, -22, 29], [-7, -22, 33], "#4a2418", true, 2);
  line([1, -22, 29], [1, -22, 40], "#4a2418", true);
  gear(2, -24, 10, 30, 11, 12, t * TAU / 4, brass);
  gear(2, -23, -3, 17, 7, 8, -t * TAU / 4 + 0.2, copper);
  gear(2, -24, -13, 36, 7, 8, t * TAU / 4, copper);
  gear(1, -23, 18, 14, 9, 10, -t * TAU / 3, copper);
  gear(1, -24, -13, 10, 8, 10, t * TAU / 4, brass);
  // 振り子
  const s = 0.42 * Math.sin(ph);
  const top = [-10, 0, 46], end = [-10, Math.sin(s) * 30, 46 - Math.cos(s) * 30];
  chain([top, end], 1.1, 1.1, steel);
  ell(end[0] + 1, end[1], end[2], 2.6, 6.5, 6.5, brass);
  ell(end[0] + 3.4, end[1], end[2], 1, 2.5, 2.5, copper);
  box(-12, 0, 47, 12, 2, 2, floorC);
  gear(1, 6, -18, 6, 5, 8, -t * TAU / 4, brass);
  for (let i = 0; i < 5; i++) {
    const z = 4 + ((i * 11 + f) % 48) * 0.8;
    dot([-4 + i * 4 + 2 * Math.sin(ph + i), -12 + i * 6, 44 - z * 0.9], "#ffe9a8");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gearwork_room_iso;
},
function(){
const glowworm_cave_iso = (() => {
  // 土ボタルの光る洞窟　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 52.6, K = 0.55;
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

const rock = ramp("#4a4468", 0.6), rock2 = ramp("#5e5782", 0.6), water = ramp("#174a6a", 0.5), deep = ramp("#12344f", 0.5);
const stone = (m) => (x, y, z) => (noise(x / 3, y / 3, z / 3) < 30 ? rock : m);
function build(f, ph) {
  // 水面（奥行きのある台）
  box(0, 0, -3, 28, 28, 3, water, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return deep;
    const d = Math.hypot(x + 8, y + 8);
    return Math.floor(d - f / 6 + 48) % 8 === 0 ? flat("#2b6d86") : water;
  });
  // 奥の二面の岩壁
  for (let i = 0; i < 6; i++) {
    const p = -22 + i * 9.4;
    ell(-26, p, 14 + (i % 2) * 5, 6, 7, 18 + (i * 7) % 6, rock, stone(rock2));
    ell(p, -26, 16 - (i % 2) * 4, 7, 6, 19 + (i * 5) % 7, rock, stone(rock));
  }
  // 天井のひさし
  const roof = [[-24, -24, 44, 13], [-24, -10, 45, 11], [-10, -24, 45, 11], [-24, 4, 43, 9], [4, -24, 43, 9], [-12, -12, 47, 11], [-24, 17, 40, 8], [17, -24, 40, 8], [-2, -16, 47, 8], [-16, -2, 47, 8]];
  for (const [x, y, z, r] of roof) ell(x, y, z, r, r, r * 0.55, rock, stone(rock2));
  for (const [x, y, z] of [[-22, -18, 38], [-18, -22, 37], [-6, -20, 40], [-20, -6, 40]]) cyl(x, y, z - 7, z + 3, 0.4, 3.2, rock2);
  for (const [x, y, r] of [[-17, 19, 5], [19, -16, 4.5]]) ell(x, y, 0, r, r, r * 0.8, rock2);
  // 光る糸
  const th = [[-20, 18, 39, 22], [-21, 5, 42, 28], [-16, -2, 43, 18], [-19, -13, 40, 26], [-8, -10, 43, 33], [-11, -20, 39, 17], [-2, -14, 43, 24], [3, -21, 39, 27], [11, -20, 40, 17], [18, -21, 38, 23], [-3, -4, 43, 15], [-11, 8, 42, 22]];
  th.forEach(([x, y, z, l], i) => {
    const sway = Math.sin(ph + i);
    const tip = [x + sway, y, z - l];
    path(curve([x, y, z], [x, y, z - l * 0.5], tip, 6), "#3b8f9e", false);
    [1, 0.6, 0.25].forEach((k, j) => {
      const p = [x + sway * k * k, y, z - l * k];
      const w = Math.sin(ph * 2 - (x - y) * 0.11 - j);
      const c = w > 0.5 ? "#e8fff6" : w > -0.3 ? "#5ff5cf" : "#2fb5ad";
      dot(p, c);
      if (j === 0) { if (w > 0.4) star(p, 1, "#5ff5cf"); else dot(p, c, false, 0, -1); }
      // 水面の映り込み
      if (j < 2) {
        const r = [p[0] + 9, p[1] + 9, 0.2];
        const jit = Math.round(Math.sin(ph * 2 + i + j));
        dot(r, w > 0.3 ? "#8ff0dc" : "#2f9aa0", true, jit, 0);
        if (w > -0.2) dot(r, "#2f9aa0", true, jit + 1, 0);
      }
    });
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return glowworm_cave_iso;
},
function(){
const lucky_rake_iso = (() => {
  // 酉の市の縁起熊手　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 41.5, OY = 59.9, K = 0.767;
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

const bam = ramp("#dcb848", 0.55), bam2 = ramp("#b08a2c", 0.55), pine = ramp("#2f9648", 0.55), red = ramp("#ea4138", 0.5), white = ramp("#f4f1f8", 0.4),
  skin = ramp("#fde0ca", 0.4), hair = ramp("#3a2a48", 0.5), gold = ramp("#ffc423", 0.5), ink = flat("#251728"), pink = flat("#ff8d86"), orange = flat("#e0a020");
function build(f, ph) {
  chain([[0, 0, -13], [0, 0, 18]], 3, 3, bam, (x, y, z) => (Math.floor(z + 24) % 7 === 0 ? bam2 : bam));
  const rim = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 - i / 12); rim.push([27 * Math.cos(a), -2, 33 + 25 * Math.sin(a)]); }
  ypr(-4, 0, rim.map(p => [p[0], p[2]]).concat([[8, 16], [-8, 16]]), bam, (x, y, z, nx, ny) => (ny > 0.5 && Math.floor(Math.atan2(z - 10, x) * 11 + 60) % 2 ? bam2 : bam));
  chain(rim, 2, 2, bam);
  rim.forEach((p, i) => {
    if (i % 2) return;
    const s = (i - 6) / 6;
    chain([p, [p[0] + s * 3, 0, p[2] + 3.6 - Math.abs(s)], [p[0] + s * 4.5, 3, p[2] + 1]], 1.2, 1, bam);
  });
  for (const [x, z, r] of [[-15, 35, 6], [15, 35, 6], [-11, 45, 4.5], [11, 45, 4.5]]) ell(x, 1, z, r, 2.6, r * 0.8, pine);
  ypr(0, 2, [[0, 40], [-17, 50], [-7, 57]], red, (x, y, z) => (Math.floor(Math.atan2(z - 40, x) * 9) % 2 ? red : white));
  ypr(0, 2, [[0, 40], [7, 57], [17, 50]], white, (x, y, z) => (Math.floor(Math.atan2(z - 40, x) * 9) % 2 ? white : red));
  // 鶴
  const w = Math.sin(ph * 2) * 1.8;
  ypr(1, 3, [[-2, 50], [-14, 59 + w], [-9, 49]], white, (x) => (x < -10 ? hair : white));
  ypr(1, 3, [[2, 50], [14, 59 + w], [9, 49]], white, (x) => (x > 10 ? hair : white));
  ell(0, 3, 51, 5, 4, 5, white);
  chain([[0, 4, 53], [-1.5, 4, 58], [0.5, 4.5, 62]], 1.7, 1.5, white);
  ell(1, 4.5, 63, 3, 2.8, 2.8, white);
  ell(1, 4.5, 66, 1.8, 1.8, 1.4, red);
  chain([[3.5, 5.5, 62.5], [8, 6.5, 61]], 0.9, 0.6, orange);
  dot([2.4, 7.4, 63.5], "#251728", true);
  // お多福
  ell(0, 4, 33, 11, 6.5, 11.5, skin);
  ell(0, 2.5, 37, 12, 6.2, 9.5, hair, (x, y, z) => (z < 38.5 + 2 * Math.cos(x / 3.5) && Math.abs(x) < 9.5 ? null : hair));
  for (const s of [-1, 1]) {
    path([[s * 6.4, 10.6, 33], [s * 4.2, 10.8, 34.6], [s * 2, 11, 33]], "#251728", false);
    ell(s * 6.2, 8.8, 29, 2.4, 1.6, 1.8, pink);
  }
  ell(0, 10.3, 27, 2.6, 1.2, 1.8, red);
  dot([0, 11, 31], "#d9a98e");
  // 小判
  [[-20, 26, 0], [20, 26, 1.6], [-13, 17, 3], [13, 17, 4.4]].forEach(([x, z, s]) => {
    const d = 2.4 * Math.sin(ph * 2 + s);
    line([x, 4, z + 9], [x + d, 6, z + 5], "#bd2233", false);
    ypr(5, 8, [[x + d - 2.5, z - 6], [x + d + 2.5, z - 6], [x + d + 4.6, z - 3], [x + d + 4.6, z + 3], [x + d + 2.5, z + 6], [x + d - 2.5, z + 6], [x + d - 4.6, z + 3], [x + d - 4.6, z - 3]], gold,
      (px0, y, pz, nx, ny) => (ny > 0.5 && Math.abs(px0 - x - d) < 2.6 && Math.abs(pz - z) < 4.5 && Math.floor(pz - z + 12) % 3 === 0 ? bam2 : gold));
  });
  // 俵と紅白ひも
  xf(Ry(Math.PI / 2), [0, 6, 17]);
  cyl(0, 6, 8.5, 25.5, 5.6, 5.6, gold, (x, y, z) => (Math.abs(Math.abs(z - 17) - 4.5) < 1.4 ? red : gold));
  xf();
  ell(0, 12, 17, 2.8, 1.4, 2.8, white);
  ell(0, 13.2, 17, 1.2, 0.8, 1.2, red);
  [[-28, 56], [28, 58], [-22, 16], [24, 8], [-10, 8], [20, 64]].forEach(([x, z], i) => {
    const t = (f + i * 8) % 24;
    if (t < 8) star([x, 4, z], t < 2 || t > 5 ? 1 : 2, "#ffb200", "#fff7c0");
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lucky_rake_iso;
},
function(){
const shofar_iso = (() => {
  // 羊の角笛ショファル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 38.3, OY = 60.5, K = 0.695;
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

const amb = ramp("#d28a2c", 0.6), amb2 = ramp("#a25a1c", 0.55), hi = ramp("#ffe29a", 0.4), hole = flat("#3b1a10"), inner = flat("#6b3414");
function build(f, ph) {
  const bob = Math.sin(ph) * 1.2;
  const seg = curve([-24, 6, 34 + bob], [-20, 12, -4 + bob], [2, 6, 6 + bob], 30)
    .concat(curve([2, 6, 6 + bob], [24, 0, 16 + bob], [18, -14, 40 + bob], 34).slice(1));
  const n = seg.length, lit = Math.floor((f % 24) / 2);
  seg.forEach((p, i) => {
    const k = i / (n - 1), r = 2.2 + 7.6 * k * k * 0.55 + 7.6 * k * 0.45;
    const band = i > 3 && i < n - 4 && i % 5 < 2;
    const m = band ? (Math.floor(i / 5) - 1 === lit ? hi : amb2) : amb;
    ell(p[0], p[1], p[2], r, r, r, m);
  });
  // 先端の開口
  const e = seg[n - 1], d = seg[n - 2], u = [e[0] - d[0], e[1] - d[1], e[2] - d[2]], l = Math.hypot(...u);
  const at = k => [e[0] + u[0] / l * k, e[1] + u[1] / l * k, e[2] + u[2] / l * k];
  rod(at(0), at(7), 9.8, 11.5, amb, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return amb;
    const r = Math.hypot(x - e[0], y - e[1]);
    return r < 6 ? hole : r < 9 ? inner : hi;
  });
  // 吹き口
  const m = seg[0];
  ell(m[0], m[1], m[2] + 1, 3.4, 3.4, 2, amb2);
  dot([m[0], m[1], m[2] + 3.4], "#3b1a10");
  // 音の扇形（口元から左上へ）
  const cols = ["#ff7a18", "#ffab1f", "#e2557a"];
  for (let i = 0; i < 3; i++) {
    const t = ((f + i * 4) % 12) / 12, r = 5 + (i + t) * 4.4;
    const pts = [];
    for (let a = -0.75; a <= 0.76; a += 0.15) {
      const th = 1.95 + a;
      const sx = Math.cos(th) * r, sz = Math.sin(th) * r;
      pts.push([m[0] + sx * 0.5, m[1] - sx * 0.5, m[2] + 3 + sz]);
    }
    path(pts, cols[i], false, 2);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return shofar_iso;
},
function(){
const blinking_lashes_iso = (() => {
  // ぱちぱちまつげ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 42.1, OY = 44.6, K = 0.835;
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

const skin = ramp("#ffc9ad", 0.45), white = ramp("#f4f1ff", 0.3), iris = ramp("#7a4ccc", 0.55), iris2 = flat("#c9a2ff"), pupil = flat("#160c28"),
  lash = ramp("#35203f", 0.55), brow = ramp("#8e5044", 0.5), blush = flat("#ff8f9c"), shine = flat("#ffffff");
function build(f, ph) {
  let shut = 0;
  for (const s of [14, 32]) { const t = f - s; if (t >= 0 && t < 6) shut = [0.55, 1, 1, 1, 0.6, 0.25][t]; }
  // 顔の厚い板
  ypr(-9, -1, [[-28, -16], [-22, -22], [22, -22], [28, -16], [28, 22], [22, 28], [-22, 28], [-28, 22]], skin);
  for (const side of [-1, 1]) {
    const cx = side * 13;
    ell(cx, -1, 0, 11.5, 4.5, 10, white);
    ell(cx, 2.8, -0.5, 6.2, 2.2, 7, iris, (x, y, z) => (z < -3.5 ? iris2 : iris));
    ell(cx, 4.6, 0, 3.2, 1.2, 3.8, pupil);
    ell(cx - 2.4, 5.8, 3, 1.8, 0.9, 1.8, shine);
    ell(cx + 2.4, 5.8, -3, 1, 0.8, 1, shine);
    // まぶた（上から閉じる）
    const edge = x => { const u = (x - cx) / 11.5, top = 9 - 1; const k = Math.max(0, 1 - u * u); return shut < 1 ? -1 + (top * k + 1) - shut * (top * k + 5 * k) : -5 + 4 * u * u; };
    if (shut > 0) ell(cx, -1, 0, 12.2, 7.8, 10.6, skin, (x, y, z) => (z > edge(x) ? skin : null));
    const depth = x => { const u = (x - cx) / 12; return -1 + (shut > 0 ? 7.6 : 5.4) * Math.sqrt(Math.max(0, 1 - u * u * 0.8)); };
    const lid = [];
    for (let i = 0; i <= 12; i++) { const x = cx - 11.5 + i * 23 / 12; const z = shut > 0 ? edge(x) : 8 * (1 - Math.pow((x - cx) / 11.5, 2)) + 0.5; lid.push([x, depth(x), z]); }
    chain(lid, 1.5, 1.5, lash);
    // まつげ
    const tips = [];
    for (let i = 0; i < 4; i++) {
      const root = lid[side < 0 ? 1 + i * 3 : 11 - i * 3];
      const flick = f % 24 < 12 ? 0 : 1.4;
      const open = shut < 0.8;
      const end = open ? [root[0] + side * [8, 5, 3, 1][i], root[1] + 5, root[2] + [5, 9, 10, 9][i] + flick * (i % 2)]
        : [root[0] + side * [5, 3, 1, 0][i], root[1] + 4, root[2] - [4, 6, 6, 5][i]];
      chain(curve(root, [root[0] + side, root[1] + 5, root[2] + (open ? 2 : -2)], end, 6), 1.2, 0.7, lash);
      tips.push(end);
    }
    if (shut < 0.8) for (let i = 0; i < 3; i++) {
      const x = cx + side * (2 + i * 3.4), z = -9 * Math.sqrt(1 - Math.pow((x - cx) / 12, 2));
      line([x, 2.5, z], [x + side * 2.4, 3, z - 4], "#251728", true, 2);
    }
    const up = shut > 0 ? 1.5 : 0;
    chain(curve([cx - 9, 0, 18 + up + (side < 0 ? -2 : 0)], [cx, 0, 24 + up], [cx + 9, 0, 18 + up + (side > 0 ? -2 : 0)], 8), 1.6, 1.6, brow);
    [0, 2].forEach((i, j) => {
      const t = (f + j * 9 + (side > 0 ? 5 : 0)) % 16, hop = 3 * Math.sin(Math.PI * t / 16), p = tips[i];
      star([p[0] + side, p[1], p[2] + 3 + hop], t > 3 && t < 12 ? 2 : 1, j ? "#ff6fae" : "#ffb200", "#fff7c0");
    });
    ell(cx + side * 5, -1, -15, 5.5, 1.6, 2.8, blush);
    line([cx + side * 5 - 2, 1, -14], [cx + side * 5 - 3, 1, -16], "#ffc4c4", true);
    line([cx + side * 5 + 1, 1, -14], [cx + side * 5, 1, -16], "#ffc4c4", true);
  }
  if (f % 24 < 14) star([0, 0, -15 - (f % 24) * 0.25], 1, "#ff6fae", "#ffffff");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return blinking_lashes_iso;
},
function(){
const kagome_circle_iso = (() => {
  // かごめかごめの輪　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 46.7, K = 0.702;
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

const ground = ramp("#d9b46a", 0.5), soil = ramp("#8a5a30", 0.55), skin = ramp("#ffd0ac", 0.45), hair = ramp("#3a2744", 0.5), red = ramp("#ea4138", 0.5),
  gold = ramp("#ffc423", 0.5), ink = flat("#251728"), pink = flat("#ff8d86"), wood = ramp("#8a4626", 0.5), white = flat("#ffffff");
const kim = [red, ramp("#3e8fe0", 0.55), ramp("#f4b92a", 0.55), ramp("#38b56e", 0.55), ramp("#d45cc4", 0.55), ramp("#f4892a", 0.55)];
function build(f, ph) {
  const moving = f < 36, rot = moving ? f / 36 * TAU : 0;
  cyl(0, 0, -4, 0, 33, 33, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(Math.hypot(x, y) - 26) < 0.8 ? soil : ground) : soil));
  const list = [];
  for (let i = 0; i < 6; i++) {
    const a = rot + i * TAU / 6 + 0.3, hop = moving && ((f >> 1) + i) % 2 ? 1.6 : 0;
    list.push({ i, a, x: 24 * Math.cos(a), y: 24 * Math.sin(a), hop });
  }
  list.forEach(k => {
    const { x, y, hop, i } = k, m = kim[i], fx = -Math.cos(k.a), fy = -Math.sin(k.a);
    for (const s of [-1, 1]) {
      const lx = x - fy * s * 2, ly = y + fx * s * 2;
      cyl(lx, ly, hop, 5 + hop, 1.2, 1.2, skin);
      ell(lx + fx, ly + fy, 0.8 + hop, 1.9, 1.9, 1, wood);
    }
    cyl(x, y, 3 + hop, 13 + hop, 5.6, 3.2, m, (px0, py0, z) => {
      if (Math.abs(z - 9.5 - hop) < 1.2) return i === 2 ? red : gold;
      return noise(px0 / 1.5, py0 / 1.5, (z - hop) / 1.5) < 7 ? flat("#ffffff") : m;
    });
    ell(x, y, 18 + hop, 5.2, 5.2, 5.2, skin, (px0, py0, z) => {
      const front = (px0 - x) * fx + (py0 - y) * fy;
      return z > 20.4 + hop || front < -0.4 ? hair : skin;
    });
    const face = (a, z) => [x + fx * 5 - fy * a, y + fy * 5 + fx * a, z + hop];
    for (const s of [-1, 1]) { dot(face(s * 2, 18.5), "#251728", true); dot(face(s * 3, 16.5), "#ff8d86", true); }
    if (i % 2) box(x - fy * 3, y + fx * 3, 23 + hop, 1.6, 1.6, 1.2, m);
  });
  for (let i = 0; i < 6; i++) {
    const a = list[i], b = list[(i + 1) % 6];
    const am = (a.a + b.a + (i === 5 ? TAU : 0)) / 2;
    const mid = [24.5 * Math.cos(am), 24.5 * Math.sin(am), 8];
    chain([[a.x, a.y, 11.5 + a.hop], mid, [b.x, b.y, 11.5 + b.hop]], 1.1, 1.1, skin);
  }
  // 中央のしゃがんだ子（両手で顔を隠す）
  ell(0, 0, 4.5, 8, 8, 4.8, ramp("#7a76a8", 0.55), (x, y, z) => (Math.abs(z - 4.5) < 1 ? red : ramp("#7a76a8", 0.55)));
  ell(0, 0, 12.5, 6.4, 6.4, 6, hair);
  ell(4.5, 1.5, 10, 2.6, 2.6, 2.6, skin);
  ell(1.5, 4.5, 10, 2.6, 2.6, 2.6, skin);
  box(0, 0, 18.6, 2.6, 2.6, 1, red);
  ell(8.5, 4, 1.5, 3, 3, 1.8, skin);
  ell(4, 8.5, 1.5, 3, 3, 1.8, skin);
  if (!moving) {
    const t = f - 36;
    [[-28, 4, 26], [4, -28, 26], [-20, -20, 24], [30, -4, 10], [-4, 30, 10], [14, 14, 30], [0, 0, 30]].forEach((s, i) => {
      const u = (t + i * 2) % 8;
      star(s, u < 2 ? 1 : u < 6 ? 3 : 2, "#ffb200", "#fff7c0");
    });
  } else {
    for (let k = 0; k < 2; k++) {
      const pts = [];
      for (let j = 0; j <= 8; j++) { const a = rot + k * Math.PI - 0.3 + j * 0.07; pts.push([31 * Math.cos(a), 31 * Math.sin(a), 0.5]); }
      path(pts, "#8a7ac8", true);
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kagome_circle_iso;
},
function(){
const standing_desk_iso = (() => {
  // 昇降式の立ち机　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 57.4, K = 0.579;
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

const wood = ramp("#bd6c34", 0.55), steel = ramp("#aab3cf", 0.55), dk = ramp("#4a506c", 0.6), leaf = ramp("#38b56e", 0.55), leaf2 = ramp("#218556", 0.55),
  pot = ramp("#d8683c", 0.55), blue = ramp("#3e8fe0", 0.55), coffee = flat("#6a3420"), rug = ramp("#8e86c0", 0.45);
function build(f, ph) {
  const up = f < 6 ? 0 : f < 20 ? ease((f - 6) / 14) : f < 30 ? 1 : f < 44 ? 1 - ease((f - 30) / 14) : 0;
  const top = 29 + 13 * up;
  box(0, 0, -1, 31, 19, 1, rug);
  for (const x of [-21, 21]) {
    box(x, 0, 2, 3.6, 15, 2, dk);
    box(x, -2, 12, 3, 3, 10, dk);
    box(x, -2, (20 + top) / 2, 2, 2, (top - 20) / 2, steel);
  }
  box(0, -5, 14, 20, 1.2, 1.6, dk);
  box(0, 0, top + 2, 28, 15, 2.4, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.floor(y + 30) % 7 === 0 && noise(x / 9, y) < 70 ? ramp("#a0582a", 0.55) : wood));
  const moving = (f >= 6 && f < 20) || (f >= 30 && f < 44);
  box(16, 14, top - 2.6, 8, 2.2, 2.4, dk);
  box(13.5, 16.3, top - 2.4, 3.4, 0.5, 1.4, flat(moving && f % 4 < 2 ? "#d8fbff" : "#4fd6f0"));
  dot([20, 17, top - 2], f >= 6 && f < 20 ? "#8dff7a" : "#2f7a46", true);
  dot([22.5, 17, top - 2], f >= 30 && f < 44 ? "#ff8a5a" : "#8a3a2a", true);
  // 植物
  const z = top + 4.4, s = Math.sin(ph * 2);
  cyl(-18, -5, z, z + 8, 4, 6, pot);
  cyl(-18, -5, z + 7, z + 9, 6.6, 6.6, pot, (x, y, pz, nx, ny, nz) => (nz > 0.5 && Math.hypot(x + 18, y + 5) < 5 ? coffee : pot));
  for (const [dx, dy, h, m] of [[-6, 1, 17, leaf], [6, -2, 18, leaf], [0, -5, 23, leaf2], [2, 6, 15, leaf2]]) {
    const e = [-18 + dx + s, -5 + dy, z + h];
    chain([[-18, -5, z + 8], [-18 + dx * 0.5, -5 + dy * 0.5, z + h - 3], e], 1, 1, leaf2);
    ell(e[0], e[1], e[2], 3.6, 3.2, 2.6, m);
  }
  // マグ
  cyl(15, 2, z, z + 10, 5, 5, blue, (x, y, pz, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x - 15, y - 2) < 3.6 ? coffee : blue) : Math.abs(pz - z - 6) < 1 ? flat("#f4f1f8") : blue));
  chain([[19, 0, z + 8], [23, -2.5, z + 5], [19, 0, z + 2]], 1.2, 1.2, blue);
  for (let k = 0; k < 6; k++) {
    const h = (k * 2 + (f >> 1)) % 12;
    dot([15 + 1.6 * Math.sin(k + ph * 3), 2, z + 12 + h], "#9a98bc", true);
  }
  // 昇降の矢印
  if (moving) {
    const dir = f < 20 ? 1 : -1, o = (f % 6) >> 1;
    for (const d of [0, 5]) {
      const p = [-2, 4, top + 11 + d + dir * o];
      path([[p[0] - 3, p[1] + 3, p[2] - dir * 3], p, [p[0] + 3, p[1] - 3, p[2] - dir * 3]], "#2aa8d8", true, 2);
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return standing_desk_iso;
},
function(){
const sbiten_iso = (() => {
  // 蜂蜜香るスビテン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 35, OY = 52.3, K = 0.667;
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

const cop = ramp("#de7132", 0.6), gold = ramp("#ffbb2a", 0.55), steel = ramp("#aab3cf", 0.55), honey = ramp("#e08a10", 0.45), wood = ramp("#8a4626", 0.55), red = ramp("#bd2233", 0.5), hi = flat("#ffd2a0");
function build(f, ph) {
  box(8, 0, -2, 28, 19, 2, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.floor(y + 40) % 9 === 0 ? ramp("#6a321c", 0.55) : wood));
  cyl(-7, 0, 0, 4, 12, 11, cop);
  cyl(-7, 0, 3, 9, 8, 7, cop);
  ell(-7, 0, 22, 17, 17, 15, cop, (x, y, z) => (Math.abs(z - 27) < 1.2 || Math.abs(z - 15) < 1.2 ? gold : Math.hypot(x + 7 + 5, y - 13, z - 25) < 3.6 ? hi : cop));
  cyl(-7, 0, 34, 38, 11, 9, cop);
  cyl(-7, 0, 37.5, 39, 10, 10, gold);
  ell(-7, 0, 40, 6, 6, 3.5, cop);
  ell(-7, 0, 45, 3.2, 3.2, 3.2, gold);
  chain([[-20, 6, 31], [-27, 10, 29], [-28, 10, 20], [-20, 7, 15]], 1.7, 1.7, gold);
  // 蛇口
  chain([[8, 0, 20], [17, 0, 20], [19, 0, 16]], 2.6, 2.2, gold);
  cyl(14, 0, 22, 27, 1.2, 1.2, gold);
  box(14, 0, 28, 1.4, 4.2, 1.1, gold);
  // 杯
  cyl(20, 0, 0, 10, 5.6, 7.6, gold, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x - 20, y) < 5.8 ? honey : gold) : Math.abs(z - 5) < 1.3 ? red : gold));
  chain([[26, -4, 8], [31, -8, 7], [30, -7, 3], [25, -3, 2]], 1.3, 1.3, steel);
  // 注がれる流れ
  for (let z = 10; z <= 15; z++) {
    const p = [19.5, 0, z];
    dot(p, "#ffbb2a", true); dot(p, "#e08a10", true, 1, 0);
    if (Math.sin(z * 1.3 + f * TAU / 8) > 0) dot(p, "#ffe37a", true, -1, 0);
  }
  const sp = f % 8;
  dot([17 - sp * 0.4, 2, 11 + sp * 0.6], "#ffbb2a");
  dot([23 + sp * 0.4, -2, 11 + sp * 0.6], "#ffbb2a");
  [[24, 1, 0], [18, 4, 2.6]].forEach(s => star([s[0] + Math.sin(ph * 2 + s[2]), s[1], 13 + Math.sin(ph * 4 + s[2])], 1, "#8a3a14", "#d8782c"));
  [[20, -12, 24, 0], [8, -14, 40, 16], [26, 4, 20, 32]].forEach(s => {
    const t = (f + s[3]) % 48;
    if (t < 30) star([s[0] + Math.sin(t / 5), s[1], s[2] + t * 0.3], t % 10 < 5 ? 2 : 1, "#c25a18", "#ffd45a");
  });
  // 湯気
  [[20, -1, 14, 0], [-7, 0, 49, 5]].forEach(s => {
    for (let k = 0; k < 16; k++) {
      if ((k - (f >> 1) + 48 + s[3]) % 12 >= 8) continue;
      const p = [s[0] + 2.2 * Math.sin(k / 2.5 - ph * 3 + s[3]) - (s[3] ? 0 : k * 0.2), s[1], s[2] + k];
      dot(p, "#9c98c4", true); dot(p, "#c4c2e0", true, 1, 0);
    }
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sbiten_iso;
},
function(){
const sock_monkey_iso = (() => {
  // 靴下で作ったおさるさん　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 42, OY = 56.7, K = 0.815;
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

const sock = ramp("#946248", 0.55), sock2 = ramp("#b98a68", 0.5), cream = ramp("#f4e8d2", 0.4), red = ramp("#ea4138", 0.5), white = ramp("#f4f1f8", 0.4), ink = flat("#251728"), shine = flat("#ffffff"), dark = flat("#5a0c1c");
const tweed = (m) => (x, y, z) => { const n = noise(x * 0.9, y * 0.9, z * 0.9); return n < 13 ? sock2 : n < 17 ? cream : m; };
const knit = tweed(sock);
function build(f, ph) {
  const s = Math.sin(ph), s2 = Math.sin(ph * 2), bob = s2 * 0.9, sway = 4 * s;
  xf(Rz(-0.5));
  // しっぽ
  const tail = curve([0, -8, 8], [sway, -30, 2], [sway + 8, -20, 30 + bob], 16);
  chain(tail, 2.6, 2.1, sock, knit);
  ell(sway + 8, -20, 30 + bob, 3.2, 3.2, 3.2, red);
  // 脚
  for (const d of [-1, 1]) {
    const foot = [d * 14 + 2.6 * Math.sin(ph + d), 17 + d * s2 * 1.6, 3];
    chain(curve([d * 6, 2, 9 + bob], [d * 13, 8, 10], foot, 10), 3.6, 3.2, sock, knit);
    ell(foot[0], foot[1] + 2, 3, 4.2, 4.6, 3, cream);
    cyl(foot[0], foot[1] - 0.6, 1, 5.4, 4, 4, red);
  }
  // 胴
  ell(0, 0, 15 + bob, 11, 10, 12, sock, knit);
  ell(0, 5.6, 13 + bob, 6.8, 5.4, 7.6, cream);
  dot([0, 11.4, 16 + bob], "#bd2233", true); dot([0, 11.4, 12 + bob], "#bd2233", true);
  // 腕
  for (const d of [-1, 1]) {
    const hand = [d * 24 + 2 * Math.sin(ph * 2 + d), 6, 14 + 5 * Math.sin(ph + (d > 0 ? Math.PI : 0))];
    chain(curve([d * 8, 1, 22 + bob], [d * 20, 3, 25 + bob], hand, 12), 3.1, 2.7, sock, knit);
    ell(hand[0], hand[1], hand[2] - 2, 3.8, 3.8, 3.8, cream);
    cyl(hand[0], hand[1], hand[2] + 0.4, hand[2] + 2.6, 3.4, 3.4, red);
  }
  // 耳
  for (const d of [-1, 1]) {
    ell(d * 15, 0, 38 + bob, 6.4, 3.6, 7, sock, knit);
    ell(d * 15.6, 3, 38 + bob, 3.4, 1.4, 4, cream);
  }
  // 頭と帽子
  ell(0, 0, 37 + bob, 14, 12.5, 13, sock, knit);
  ell(0, -0.6, 47 + bob, 9.6, 9, 6, white, (x, y, z) => (Math.floor((z - bob) / 2) % 2 ? red : white));
  ell(0, -1, 55 + bob, 3.2, 3.2, 3.2, red);
  // 口元（赤いかかと）
  ell(0, 10, 32 + bob, 10, 6.4, 7, cream);
  ell(0, 12.6, 30 + bob, 8, 5, 4.6, red);
  path([[-7.4, 17, 30.6 + bob], [-3, 18, 29.6 + bob], [3, 18, 29.6 + bob], [7.4, 17, 30.6 + bob]], "#5a0c1c", false);
  dot([-2.5, 16.6, 36 + bob], "#4a2c22", true); dot([2.5, 16.6, 36 + bob], "#4a2c22", true);
  // ボタンの目
  const blink = f % 24 > 21;
  for (const x of [-6, 6]) {
    ell(x, 11, 41.5 + bob, 3.8, 2, 3.8, cream);
    if (blink) line([x - 2.6, 13.4, 41.5 + bob], [x + 2.6, 13.4, 41.5 + bob], "#251728", false);
    else { ell(x, 12.6, 41.5 + bob, 2.2, 1.2, 2.2, ink); dot([x - 0.8, 14.2, 42.4 + bob], "#ffffff"); }
  }
  xf();
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sock_monkey_iso;
}
]);
