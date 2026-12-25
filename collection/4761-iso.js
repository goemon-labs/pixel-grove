window.pixelBatch("4761-iso",[
function(){
const cartesian_diver_iso = (() => {
  // 浮沈子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 65, K = 0.874;
  const water = ramp("#74c0f4", 0.4), waterT = ramp("#bfe8ff", 0.3), glass = ramp("#d8f2ff", 0.3), base = ramp("#3f8be0", 0.4), cap = ramp("#d02432"), capD = ramp("#a3162a");
  const doll = ramp("#e8343a"), dollD = ramp("#b3162a"), face = ramp("#bfe8ff", 0.3), skin = ramp("#f5bf94", 0.45), nail = ramp("#ffe0c0", 0.3), white = flat("#ffffff");
  
  function build(t, S) {
    const ph = t / N, u = (ph + 0.05) % 1;
    const sq = ease(u, 0.1, 0.25) - ease(u, 0.58, 0.72);
    const sink = ease(u, 0.2, 0.52) - ease(u, 0.66, 0.96);
    const R = 14, W = R - sq * 3.2;
    const streak = m => (x, y) => (Math.abs(Math.atan2(y, x) - 1.75) < 0.13 ? white : m);
    // ボトル（中ほどがへこむ）
    S.cyl(0, 0, 0, 4, R - 1.5, R, base);
    S.cyl(0, 0, 4, 21, R, W, water, streak(water));
    S.cyl(0, 0, 21, 38, W, R, water, streak(water));
    S.cyl(0, 0, 38, 44, R, R, glass, (x, y, z, nx, ny, nz) => (z < 40 && nz < 0.5 ? waterT : Math.abs(Math.atan2(y, x) - 1.75) < 0.13 ? white : glass));
    S.cyl(0, 0, 44, 50, R, 6.6, glass);
    S.cyl(0, 0, 50, 52.6, 8.6, 8.6, glass);
    S.cyl(0, 0, 52.4, 59, 7.6, 7.6, cap, (x, y, z, nx, ny, nz) => (nz < 0.5 && (Math.floor((Math.atan2(y, x) + 4) * 6) & 1) ? capD : cap));
    // 浮沈子（水越しに手前へ描く）
    const z = 31 - sink * 19 + Math.sin(ph * TAU * 3) * (1 - sq);
    const c = Math.sin(ph * TAU * 2);
    S.front(40);
    const x = c * 0.7, y = -c * 0.7;
    S.cyl(x, y, z - 4, z + 2, 4.6, 3.6, doll);
    for (const d of [-1, 1]) {
      S.chain([[x + d * 2, y - d * 2, z - 4], [x + d * 3.4, y - d * 3.4, z - 9]], 1.8, 1.8, dollD, null, 1);
      S.chain([[x + d * 3, y - d * 3, z], [x + d * 6, y - d * 6, z + 1 + sink * 2]], 1.4, 1.4, d < 0 ? doll : dollD, null, 1);
    }
    S.front(44);
    S.ell(x, y, z + 6, 5.6, 5.6, 5.6, doll);
    S.front(48);
    S.ell(x + 2.6, y + 2.6, z + 6, 3, 3, 3.2, face);
    S.dot([x + 6.2, y + 3.4, z + 6.4], "#251728", 6); S.dot([x + 3.4, y + 6.2, z + 6.4], "#251728", 6);
    // 泡
    for (let i = 0; i < 6; i++) {
      const q = (ph * 2 + i / 6) % 1;
      const a = -0.5 + (i * 7 % 16) / 8 + Math.sin(q * 9 + i) * 0.1;
      const bx = Math.cos(a + 0.785) * 10, by = Math.sin(a + 0.785) * 10, bz = 6 + q * 32;
      S.dot([bx, by, bz], "#ffffff", 30);
      if (i % 2 === 0) { S.dot([bx + 0.8, by - 0.8, bz], "#eef1fa", 30); S.dot([bx, by, bz - 1], "#3f8be0", 30); }
    }
    S.front(0);
    // 押す指（画面の左右から）
    for (const d of [-1, 1]) {
      const tip = 15 - sq * 3.6 + (1 - sq) * 2;
      const at = (r, z0) => [d * r * 0.707, -d * r * 0.707, z0];
      S.chain([at(tip + 2.4, 22), at(tip + 7, 20)], 3.2, 3.8, skin, null, 1.2);
      S.chain([at(tip + 6, 14), at(tip + 8, 13)], 2.8, 3, skin, null, 1.2);
      S.ell(...at(tip + 1, 23), 2, 2, 1.8, nail);
      if (sq > 0.3 && sq < 0.99) {
        S.line(at(tip + 4, 31), at(tip + 7, 35), "#f5bc32", 8);
        S.line(at(tip + 3, 8), at(tip + 6, 4), "#f5bc32", 8);
      }
    }
    S.spark([-2, 12, 36], Math.max(0, Math.sin(ph * TAU) * 3), "#bfe8ff");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cartesian_diver_iso;
},
function(){
const neck_collar_iso = (() => {
  // 頸椎カラー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 38.5, OY = 58.7, K = 0.911;
  const foam = ramp("#f5bf94", 0.45), inner = ramp("#dc9670", 0.45), trim = ramp("#ffe0c0", 0.4), seam = ramp("#dc9670", 0.4), vent = flat("#87492a");
  const pad = ramp("#9aa0bc"), hook = ramp("#6f7393"), strap = ramp("#6f7393"), strapL = ramp("#c6cce0"), ok = ramp("#329a52"), idle = ramp("#c6cce0"), white = flat("#ffffff");
  
  function build(t, S) {
    const ph = t / N, u = (ph + 0.6) % 1;
    const close = ease(u, 0.12, 0.45) - ease(u, 0.86, 0.99);
    const good = u > 0.47 && u < 0.86;
    const bob = Math.sin(ph * TAU);
    const F = Math.PI / 4; // 手前の向き
    const Ro = 24, Ri = 15, n = 48;
    const P = (r, a, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    const near = a => Math.atan2(Math.sin(a - F), Math.cos(a - F));
    // 首を囲む厚いクッション（手前はあごを受ける形）
    for (let k = 0; k < n; k++) {
      const a0 = k / n * TAU, a1 = (k + 1.15) / n * TAU, am = (a0 + a1) / 2, d = near(am);
      const c = Math.abs(d) < 0.75 ? Math.cos(d / 0.75 * Math.PI / 2) : 0;
      const z0 = 4 - c * 4 + bob, z1 = 20 - c * 6 + bob + (Math.abs(near(am + Math.PI)) < 0.8 ? 3 : 0);
      S.vpr(z0, z1, [[Math.cos(a0) * Ri, Math.sin(a0) * Ri], [Math.cos(a0) * Ro, Math.sin(a0) * Ro], [Math.cos(a1) * Ro, Math.sin(a1) * Ro], [Math.cos(a1) * Ri, Math.sin(a1) * Ri]], foam, (x, y, z, nx, ny, nz) => {
        const r = Math.hypot(x, y);
        if (nz > 0.5) return r > Ro - 2.6 || r < Ri + 2.6 ? trim : foam;
        if (r < Ri + 2) return inner;
        if (z > z1 - 2.2) return trim;
        if (z < z0 + 2.4) return seam;
        if ((k % 4 === 0) && (Math.abs(z - z0 - 5) < 1 || Math.abs(z - z1 + 5) < 1)) return seam;
        if (Math.abs(near(am) - 0.95) < 0.1 && Math.abs(z - (z0 + z1) / 2) < 3) return vent;
        if (Math.abs(near(am) - 1.3) < 0.1 && Math.abs(z - (z0 + z1) / 2) < 3) return vent;
        return foam;
      });
    }
    // 面ファスナーの受け面
    const arc = (a0, a1, r, z0, z1, m, pat) => {
      const m2 = 8;
      for (let k = 0; k < m2; k++) {
        const b0 = a0 + (a1 - a0) * k / m2, b1 = a0 + (a1 - a0) * (k + 1.15) / m2;
        S.vpr(z0, z1, [[Math.cos(b0) * (r - 2), Math.sin(b0) * (r - 2)], [Math.cos(b0) * r, Math.sin(b0) * r], [Math.cos(b1) * r, Math.sin(b1) * r], [Math.cos(b1) * (r - 2), Math.sin(b1) * (r - 2)]], m, pat);
      }
    };
    arc(F - 0.55, F + 0.1, Ro + 1.2, 3 + bob, 13 + bob, pad, (x, y, z) => ((Math.floor(z) + Math.floor((x - y) * 0.7)) & 1 ? hook : pad));
    // 帯：端が持ち上がった状態から巻きついて留まる
    const end = F - 0.95 + close * 0.95, lift = (1 - close) * 10, sw = (1 - close) * 5;
    arc(F - 1.45, end, Ro + 2.4, 4 + bob, 12 + bob, strap, (x, y, z) => (z > 10.6 + bob || z < 5.4 + bob ? strapL : strap));
    if (close < 0.98) S.chain([P(Ro + 2, end, 8 + bob), P(Ro + 2 + sw, end + 0.12, 8 + lift * 0.5 + bob), P(Ro + 2 + sw * 1.6, end + 0.2, 8 + lift + bob)], 3.6, 3.2, strap, null, 1.2);
    else arc(end, end + 0.3, Ro + 2.8, 3.4 + bob, 12.6 + bob, strapL);
    // 確認の光
    if (good) {
      const s = ease(u, 0.47, 0.56);
      S.ell(-7, -7, 37, 7.5 * s + 0.5, 7.5 * s + 0.5, 7.5 * s + 0.5, ok);
      if (s > 0.8) {
        const q = S;
        for (const d of [0, 1]) {
          q.line([-9.4, -1.6, 39 - d], [-7, -4, 36.6 - d], "#ffffff", 20);
          q.line([-7, -4, 36.6 - d], [-1.6, -9.4, 42 - d], "#ffffff", 20);
        }
      }
      const r = 9.5 + ((u * 6) % 1) * 2;
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU;
        S.dot([-7 + Math.cos(a) * r * 0.85, -7 - Math.cos(a) * r * 0.85, 39 + Math.sin(a) * r], "#a8e66e", 20);
      }
      S.spark(P(Ro + 4, F, 15), u < 0.6 ? 3 : 0);
    } else S.ell(-7, -7, 37, 4, 4, 4, idle);
    S.spark(P(Ro, F + 1.2, 24), Math.max(0, Math.sin(ph * TAU * 2) * 2));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return neck_collar_iso;
},
function(){
const bronchial_tree_iso = (() => {
  // 気管支の樹　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 39.9, OY = 65.3, K = 0.728;
  const tube = ramp("#e8708a", 0.5), tubeL = ramp("#ffb0bc", 0.4), ringC = ramp("#eef1fa", 0.4), sac = ramp("#d0506e"), air = "#3f8be0";
  
  function build(t, S) {
    const ph = t / N;
    const br = Math.sin(ph * TAU) * 0.6;
    const segs = [], tips = [], paths = [];
    // 横方向は画面の左右、奥行きは手前(+)と奥(-)
    const P = (l, dp, z) => [(l * 0.86 + dp) * 0.707, (dp - l * 0.86) * 0.707, z];
    const grow = (l, dp, z, a, len, w, depth, trail) => {
      const l1 = l + Math.sin(a) * len, z1 = z - Math.cos(a) * len, d1 = dp + (depth === 2 ? 0 : (depth % 2 ? 4 : -4) * (Math.sin(a * 5 + depth) > 0 ? 1 : -1));
      segs.push([P(l, dp, z), P(l1, d1, z1), w]);
      const tr = trail.concat([P(l1, d1, z1)]);
      if (depth === 0) { tips.push(P(l1, d1, z1)); paths.push(tr); return; }
      const s = depth === 3 ? 0.66 : depth === 2 ? 0.56 : 0.5;
      grow(l1, d1, z1, a * 0.6 - s + br * 0.04, len * 0.87, w * 0.72, depth - 1, tr);
      grow(l1, d1, z1, a * 0.6 + s - br * 0.04, len * 0.87, w * 0.72, depth - 1, tr);
    };
    for (const d of [-1, 1]) grow(0, 0, 41, d * 0.92, 12 + br * 0.4, 3.8, 3, [P(0, 0, 59), P(0, 0, 41)]);
    for (const [a, b, w] of segs) S.chain([a, b], w, Math.max(1.2, w * 0.75), w > 2.4 ? tube : tubeL, null, 1);
    // 気管と軟骨の輪
    S.cyl(0, 0, 40, 60, 5.4, 5.4, tube, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y) < 3.4 ? sac : ringC) : (z % 4) < 2 ? ringC : tube));
    // 枝先の肺胞
    for (const p of tips) {
      const r = 2.7 + br * 0.4;
      S.ell(p[0], p[1], p[2], r, r, r, sac);
      S.ell(p[0] + 1.6, p[1] + 1.6, p[2] - 1.4, r * 0.7, r * 0.7, r * 0.7, tubeL);
      S.dot([p[0] + 0.4, p[1] + 2, p[2] + 2], "#ffffff", 6);
    }
    // 空気の粒
    paths.forEach((p, i) => {
      if (i % 2 && i % 3) return;
      const q = ((ph * 2 + i * 0.137) % 1) * (p.length - 1);
      const s = Math.floor(q), f = q - s;
      const a = [0, 1, 2].map(k => p[s][k] + (p[s + 1][k] - p[s][k]) * f);
      for (const [dl, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) S.dot([a[0] + dl * 0.6, a[1] - dl * 0.6, a[2] + dz], dl || dz ? air : "#bfe8ff", 16);
    });
    for (let i = 0; i < 3; i++) {
      const q = (ph * 3 + i / 3) % 1;
      const a = [(i - 1) * 2, -(i - 1) * 2, 69 - q * 8];
      S.line(a, [a[0], a[1], a[2] - 1], air, 4);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bronchial_tree_iso;
},
function(){
const mud_dumpling_iso = (() => {
  // ぴかぴか泥団子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 56, K = 0.93;
  const leaf = ramp("#329a52"), leafD = ramp("#1f6b45"), vein = flat("#a8e66e"), vein2 = flat("#62c45a");
  const mud = ramp("#5e3220", 0.6), speck = ramp("#3d2018"), rim = ramp("#87492a"), g1 = flat("#d99a5c"), g2 = flat("#f0c58c"), g3 = flat("#ffffff"), band = flat("#b26c3a");
  
  function build(t, S) {
    const ph = t / N, bob = Math.sin(ph * TAU);
    // 葉
    const rot = Math.PI * 0.75;
    S.xf(Rz(-0.12), [0, 0, 0]);
    S.vpr(0, 2.4, [[-25, 0], [-19, -13], [-7, -20], [8, -18], [20, -10], [28, 0], [20, 10], [8, 18], [-7, 20], [-19, 13]], leaf, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return leafD;
      if (Math.abs(y) < 0.9) return vein;
      const v = ((x - Math.abs(y) * 0.8) % 11 + 11) % 11;
      if (v < 1.3 && Math.abs(y) < 16) return vein2;
      return y > 0 ? leaf : leafD;
    });
    S.chain([[-24, 0, 1.6], [-29, 3, 1.4]], 1.6, 1.2, leafD, null, 1);
    S.xf(null);
    // 泥団子
    const z = 21 + bob, r = 18.5;
    S.ell(0, 0, 3, 11, 11, 1.2, leafD);
    const a = Math.sin(ph * TAU) * 0.5;
    const norm = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
    const h = norm([0.25 - a * 0.7, 0.62 + a * 0.7, 0.75]);
    S.ell(0, 0, z, r, r, r, mud, (x, y, zz, nx, ny, nz) => {
      const d = nx * h[0] + ny * h[1] + nz * h[2];
      if (d > 0.985) return g3;
      if (d > 0.955) return g2;
      if (d > 0.91) return g1;
      if (nz > -0.62 && nz < -0.45 && nx + ny > 0.3) return band;
      if (((Math.floor(x) * 7 + Math.floor(y) * 13 + Math.floor(zz) * 5) % 31 + 31) % 31 === 0) return speck;
      if (d > 0.82) return rim;
      return mud;
    });
    S.spark([-18, 6, 40], Math.max(0, Math.sin(ph * TAU * 2) * 4));
    S.spark([12, -16, 34 + bob], Math.max(0, Math.sin(ph * TAU * 2 + 2.5) * 3));
    S.spark([-6, -14, 46], Math.max(0, Math.sin(ph * TAU * 2 + 4.5) * 2));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mud_dumpling_iso;
},
function(){
const steam_cleaner_iso = (() => {
  // スチームクリーナー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 35.7, OY = 55.1, K = 0.861;
  const tank = ramp("#3f8be0"), tankD = ramp("#2c56b0"), trim = ramp("#eef1fa"), grey = ramp("#9aa0bc"), greyD = ramp("#6f7393"), orange = ramp("#f58a24"), tire = ramp("#2a2438"), hub = ramp("#c6cce0");
  const steam = ramp("#eef1fa", 0.3), dirt = "#87492a", red = "#d02432", white = flat("#ffffff");
  
  function build(t, S) {
    const ph = t / N, push = Math.round(Math.sin(ph * TAU) * 2);
    // 丸い水槽の本体と車輪
    const bx = -10, by = -4;
    for (const d of [-1, 1]) {
      S.xf(Rx(Math.PI / 2), [bx - 4, by + d * 12, 6]);
      S.cyl(bx - 4, by + d * 12, 3.5, 8.5, 6, 6, tire, (x, y, z, nx, ny, nz) => (Math.abs(nz) > 0.5 && Math.hypot(x - bx + 4, y - by - d * 12) < 2.6 ? hub : tire));
      S.xf(null);
    }
    S.ell(bx, by, 17, 14.5, 14.5, 13.5, tank, (x, y, z, nx, ny, nz) => {
      if (z < 14 && z > 11) return trim;
      if (z < 11) return tankD;
      if (nx * 0.3 + ny * 0.62 + nz * 0.72 > 0.975) return white;
      return tank;
    });
    S.cyl(bx, by, 28, 32.5, 6.4, 6, grey);
    S.cyl(bx, by, 32, 35.5, 4, 4, orange);
    // 圧力計
    S.front(4);
    S.ell(bx + 8.6, by + 8.6, 20, 4, 4, 4, trim);
    const a = ph * TAU;
    S.line([bx + 11.5, by + 11.5, 20], [bx + 11.5 + Math.cos(a) * 2, by + 11.5 - Math.cos(a) * 2, 20 + Math.sin(a) * 2.6], red, 6);
    S.front(0);
    // ホース
    const pts = [[bx, by - 4, 31], [bx - 1, by - 8, 43], [-1, -10, 48], [10, -2, 45], [15 + push, 5, 35]];
    S.chain(pts, 2.3, 2.3, greyD, (x, y, z) => ((Math.floor((x + y + z) * 0.55) & 1) ? grey : greyD), 1.2);
    // 柄と噴射ブラシ
    const hx = 15 + push, hy = 5;
    S.chain([[hx, hy, 35], [hx + 3, hy + 3, 16]], 2.9, 2.7, orange, null, 1.1);
    S.ell(hx + 0.6, hy + 3, 28, 1.6, 1.6, 2.6, tire);
    S.cyl(hx + 3.5, hy + 3.5, 9, 17, 5.6, 3, grey);
    S.box(hx + 4, hy + 4, 7, 7, 8, 2.4, tankD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? tank : z > 8 ? trim : tankD));
    for (let i = -5; i <= 5; i += 3) for (let j = -6; j <= 6; j += 3) if (Math.abs(i) > 3 || Math.abs(j) > 4) S.box(hx + 4 + i, hy + 4 + j, 2.6, 0.9, 0.9, 2, orange);
    // 蒸気
    for (let i = 0; i < 7; i++) {
      const q = (ph * 3 + i / 7) % 1;
      const ang = [-0.5, 2.1, 0.1, 1.5, -0.2, 1.8, 0.75][i];
      const r = 7 + q * 12;
      const s = 1.6 + q * 2.4 * (1 - q * 0.4);
      S.ell(hx + 4 + Math.cos(ang) * r, hy + 4 + Math.sin(ang) * r, 4 + q * (5 + (i % 3) * 6), s, s, s * 0.9, steam);
    }
    // 浮く汚れ
    for (let i = 0; i < 4; i++) {
      const q = (ph * 2 + i / 4) % 1;
      if (q > 0.8) continue;
      const p = [1 + i * 5 + Math.sin(q * 7 + i) * 2, 20 - i * 1.5, 2 + q * 20];
      S.dot(p, dirt, 8); S.dot([p[0] + 1, p[1], p[2]], "#5e3220", 8); S.dot([p[0], p[1], p[2] - 1], "#5e3220", 8);
    }
    S.spark([10, -14, 34], Math.max(0, Math.sin(ph * TAU * 2) * 3), "#74c0f4");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return steam_cleaner_iso;
},
function(){
const akashiso_juice_iso = (() => {
  // 赤じそジュース　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 30.1, OY = 66.1, K = 0.957;
  const juice = ramp("#9c2f8c", 0.5), juiceD = ramp("#6a2074", 0.5), surf = ramp("#d0559e", 0.4), glass = ramp("#d8f2ff", 0.28), rim = ramp("#ffffff", 0.3), base = ramp("#bfe8ff", 0.4);
  const ice = ramp("#f7b8e0", 0.3), iceL = ramp("#ffe3f2", 0.2), straw = ramp("#eef1fa"), stripe = ramp("#d02432"), leaf = ramp("#6a2074", 0.5), leafL = ramp("#9c2f8c"), white = flat("#ffffff");
  
  function build(t, S) {
    const ph = t / N, roll = Math.sin(ph * TAU);
    const R = 16;
    // グラス
    S.cyl(0, 0, 0, 5, 13, 13.8, base);
    S.cyl(0, 0, 5, 38, 13.8, R, juice, (x, y, z, nx, ny) => {
      const a = Math.atan2(y, x);
      if (Math.abs(a - 1.8) < 0.11) return iceL;
      if (Math.abs(a + 0.15) < 0.07 && z > 12) return surf;
      return z < 14 ? juiceD : juice;
    });
    S.cyl(0, 0, 38, 46, R, R + 0.9, glass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        return r > R - 1 ? rim : r > 0 && Math.abs(Math.hypot(x - roll * 2, y + roll * 2) - 9) < 0.8 ? iceL : surf;
      }
      if (z > 44.6) return rim;
      return Math.abs(Math.atan2(y, x) - 1.8) < 0.11 ? white : glass;
    });
    // 氷（液の中と表面）
    S.front(36);
    const cube = (x, y, z, s, a) => {
      S.xf(Rz(a), [x, y, z]);
      S.box(x, y, z, s, s, s, ice, (p, q, w, nx, ny, nz) => (Math.abs(p - x) > s - 1.1 && Math.abs(q - y) > s - 1.1 || (nz > 0.5 && (Math.abs(p - x) > s - 1 || Math.abs(q - y) > s - 1)) ? iceL : ice));
      S.xf(null);
    };
    cube(2, 10, 30 + roll, 4.2, 0.4 + roll * 0.3);
    cube(11, 0, 23 - roll, 4, 1.0 + roll * 0.25);
    cube(5, 8, 15 + Math.cos(ph * TAU), 3.4, 0.2 - roll * 0.3);
    S.front(0);
    cube(-5, 3, 46 + roll, 4.6, 0.5 + roll * 0.35);
    cube(4, -4, 46.5 - roll, 4.4, 1.1 + roll * 0.3);
    // 泡
    for (let i = 0; i < 5; i++) {
      const q = (ph * 2 + i / 5) % 1;
      const a = 0.1 + (i * 9 % 13) / 8;
      S.dot([Math.cos(a) * 15, Math.sin(a) * 15, 8 + q * 27], "#ffd3e0", 40);
    }
    // ストロー
    S.chain([[2, -2, 42], [-3, -8, 55]], 1.7, 1.7, straw, (x, y, z) => ((Math.floor(z / 4) & 1) ? stripe : straw), 0.8);
    // 縁のしそ葉
    const sw = roll;
    S.xf(mul(Rz(-0.75), Ry(-0.45)), [12, -11, 44]);
    const pts = [[12, -11], [14, -15], [17, -14], [18, -17], [21, -15], [24, -16 + sw], [24, -13], [28, -11 + sw], [24, -9], [24, -6 + sw], [21, -7], [18, -5], [17, -8], [14, -7]];
    for (let i = 0; i < pts.length; i++) {
      S.vpr(43, 45, [[19, -11], pts[i], pts[(i + 1) % pts.length]], leaf, (x, y, z) => {
        const d = y + 11;
        if (Math.abs(d) < 0.7 && x < 26) return surf;
        if (Math.abs(((x - Math.abs(d)) % 5 + 5) % 5) < 0.9 && x < 27 && x > 15) return leafL;
        return leaf;
      });
    }
    S.xf(null);
    // 水滴
    for (let i = 0; i < 4; i++) {
      const q = (ph * (i % 2 + 1) + i * 0.27) % 1;
      const a = [2.3, -0.1, 1.45, 0.55][i];
      const x = Math.cos(a) * 16.6, y = Math.sin(a) * 16.6, z = 36 - i * 3 - q * q * 18;
      S.dot([x, y, z + 1], "#ffffff", 40); S.dot([x, y, z], "#bfe8ff", 40); S.dot([x + 0.7, y - 0.7, z], "#74c0f4", 40);
    }
    S.spark([8, 15, 33], Math.max(0, Math.sin(ph * TAU * 2) * 3), "#ffd3e0");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return akashiso_juice_iso;
},
function(){
const heraldic_banner_iso = (() => {
  // 獅子紋章の吊り旗　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 65.6, K = 0.947;
  const cloth = ramp("#d02432"), clothD = ramp("#a3162a"), clothL = ramp("#ec3d3c"), gold = ramp("#f5bc32"), goldD = ramp("#c8861c"), goldL = ramp("#ffe36a"), shine = flat("#ffffff"), ink = flat("#6e0f1e");
  const lion = [
    "..........ooo.........", "........ooppoo........", "...oo..oppppKpo.......", "...ooo.oppppppppo.....", "....oo.oopppppooo.....", "......oopppppo........", "..oo..opppppppooooo...",
    ".ooo...oppppppppppoo..", ".oo....opppppoooooop..", ".oo.....oppppo........", ".oo....opppppppo......", ".oo...ppppppppppo.....", "..oo.opppppooooppoo...", "...ooopppppo....ooop..",
    ".....opppppo..........", ".....oppoppoo.........", "....oppo..oppo........", "....opo....oppo.......", "...oppoo....oppoo.....", "...popop.....popop...."
  ];
  
  function build(t, S) {
    const ph = t / N;
    const shineAt = -10 + ((ph + 0.4) % 1) * 90;
    // 布（横の帯ごとに前後へ波打つ）
    for (let z0 = 0; z0 < 46; z0 += 2) {
      const zc = z0 + 1;
      const amp = clamp((44 - zc) / 30, 0, 1);
      const w = Math.sin(zc * 0.17 + ph * TAU) * 3 * amp, f = Math.sin(zc * 0.17 + ph * TAU + 1.2);
      const notch = z0 < 12 ? (12 - zc) * 1.3 : 0;
      const paint = (x, y, z) => {
        const ax = Math.abs(x);
        if (ax > 15.6 || (notch > 0 && ax < notch + 2.6) || z < 1.4) return gold;
        if (Math.abs(ax - 13) < 0.7) return goldD;
        const i = Math.floor(x + 11), j = Math.floor(36 - z);
        if (j >= 0 && j < 20 && i >= 0 && i < 22 && lion[j][i] !== ".") {
          const c = lion[j][i];
          if (c === "K") return ink;
          const v = i + j - shineAt + 14;
          if (v >= 0 && v < 5) return c === "o" ? goldL : shine;
          return c === "o" ? gold : goldL;
        }
        return f > 0.6 ? clothL : f > -0.4 ? cloth : clothD;
      };
      const half = x0 => S.box(x0.c, w, zc, x0.h, 1, 1.15, cloth, paint);
      if (notch > 0) { const h = (17 - notch) / 2; half({ c: -notch - h, h }); half({ c: notch + h, h }); }
      else half({ c: 0, h: 17 });
    }
    // 飾り棒
    S.chain([[-22, 0, 47], [22, 0, 47]], 2.2, 2.2, gold, null, 1);
    for (const x of [-23, 23]) S.ell(x, 0, 47, 3.6, 3.6, 3.6, gold);
    for (const x of [-12, 12]) S.cyl(x, 0, 45, 48.6, 2.7, 2.7, goldD);
    // 吊り紐
    S.line([-18, 0, 48], [0, 0, 58], "#f5bc32"); S.line([0, 0, 58], [18, 0, 48], "#f5bc32");
    S.line([-18, 0, 49], [0, 0, 59], "#c8861c"); S.line([0, 0, 59], [18, 0, 49], "#c8861c");
    S.ell(0, 0, 59, 2.8, 2.8, 2.8, gold);
    S.spark([-23, 0, 49], Math.max(0, Math.sin(ph * TAU * 2) * 3));
    S.spark([10, 5, 32], Math.max(0, -Math.sin(ph * TAU * 2) * 3));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return heraldic_banner_iso;
},
function(){
const book_cover_leather_iso = (() => {
  // 革のブックカバー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 47, OY = 57.3, K = 0.84;
  const leather = ramp("#2a7a4a"), leatherD = ramp("#1f6b45"), stitch = ramp("#62c45a"), emb = ramp("#62c45a"), embD = ramp("#123f33"), embL = ramp("#a8e66e");
  const paper = ramp("#fff3d4", 0.36), edge = ramp("#f4dfa8", 0.42), ink = ramp("#dcbc7c"), band = ramp("#c8861c"), ribbon = ramp("#b26c3a"), inside = ramp("#f0c58c", 0.4);
  
  function build(t, S) {
    const ph = t / N, u = (ph + 0.02) % 1;
    const open = ease(u, 0.2, 0.4) - ease(u, 0.78, 0.97);
    // 裏表紙と頁の束
    S.box(0, 0, 2, 15, 18, 2, leatherD);
    S.box(1, 0, 8, 13, 16.5, 4, paper, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return x > -8 && x < 11 && ((y + 40) % 5) < 1.2 && Math.abs(y) < 13 ? ink : paper;
      return (Math.floor(z * 0.9) & 1) ? edge : paper;
    });
    S.box(-14, 0, 7, 2.4, 18, 7, leather, (x, y, z) => (Math.abs(Math.abs(y) - 12) < 1.6 ? band : leather));
    // しおり紐
    const sw = Math.sin(ph * TAU) * 1.6;
    S.chain([[5, -13, 12.4], [6, 6, 12.4], [7, 17, 12], [8 + sw, 20, 5], [10 + sw * 2, 23, 1]], 1.6, 1.6, ribbon, null, 0.9);
    // ぱらぱらめくれる頁
    if (open > 0.7 && u > 0.4 && u < 0.76) {
      for (let k = 0; k < 3; k++) {
        const q = (u * 6 + k / 3) % 1;
        S.xf(Ry(-q * Math.PI), [-11, 0, 12.6]);
        S.box(0, 0, 12.6 + k * 0.2, 11, 16, 0.5, paper, (x, y) => (x > -6 && x < 8 && ((y + 40) % 5) < 1.2 && Math.abs(y) < 12 ? ink : Math.abs(x - 10.4) < 0.8 || Math.abs(y) > 15 ? edge : paper));
        S.xf(null);
      }
    }
    // 表紙（背を軸に開く）
    S.xf(Ry(-open * Math.PI * 0.56), [-13, 0, 13]);
    S.box(1, 0, 13.4, 14, 18, 1.4, leather, (x, y, z, nx, ny, nz) => {
      if (nz < -0.5) return Math.abs(y) > 16 || x > 13 ? leather : inside;
      if (nz < 0.5) return leatherD;
      if ((Math.abs(Math.abs(y) - 15.5) < 0.7 || Math.abs(x - 12.5) < 0.7) && (Math.floor((x + y) / 2) & 1)) return stitch;
      // 型押しの葉（葉脈は縦）
      const a = x - 1, b = y - 1;
      const w = 7 * Math.cos(clamp(b / 11, -1, 1) * Math.PI / 2);
      if (Math.abs(b) < 11 && Math.abs(a) < w) {
        if (Math.abs(a) < 0.8) return embD;
        if (Math.abs(((b - Math.abs(a) * 0.8) % 7 + 7) % 7) < 1.2) return embD;
        return a < 0 ? embL : emb;
      }
      if (Math.abs(a) < 0.9 && b > 0 && b < 14) return embD;
      return leather;
    });
    S.xf(null);
    if (open < 0.05) S.spark([9, -10, 17], Math.max(0, Math.sin(u * TAU * 3) * 3), "#a8e66e");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return book_cover_leather_iso;
},
function(){
const equestrian_jump_iso = (() => {
  // 馬術の障害バー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 39.5, OY = 60.4, K = 0.973;
  const coat = ramp("#b26c3a"), coatD = ramp("#87492a"), mane = ramp("#4a2416"), hoof = ramp("#2a2438"), muzzle = ramp("#87492a"), saddle = ramp("#2c56b0"), leather = ramp("#3d2018"), gold = ramp("#f5bc32"), white = ramp("#eef1fa"), red = ramp("#d02432");
  const post = ramp("#eef1fa"), green = ramp("#329a52"), pink = ramp("#f7a0c4"), yellow = ramp("#ffe36a"), sand = ramp("#dcbc7c"), ink = flat("#16121f");
  
  function build(t, S) {
    const ph = t / N, u = (ph + 0.5) % 1;
    const k = ease(u, 0.04, 0.96);
    const air = Math.sin(clamp((u - 0.12) / 0.76, 0, 1) * Math.PI);
    // 支柱・横木・花飾り
    for (const y of [-19, 19]) {
      S.box(0, y, 1.2, 4.5, 3, 1.4, saddle);
      S.box(0, y, 11, 2, 2, 10, post, (x, yy, z) => ((Math.floor(z / 4) & 1) ? red : post));
      S.ell(0, y, 23, 2.8, 2.8, 2.8, red);
      for (const [dx, dy, dz, m] of [[5, 0, 1.4, pink], [3.5, 3.5, 2, yellow], [0, 5 * Math.sign(y), 1.6, red], [5, -4, 1, green], [-1, 4 * Math.sign(y), 1, green]]) S.ell(dx, y + dy, dz + 1, 2.6, 2.6, 2.2, m);
    }
    for (const z of [7, 15]) S.box(0, 0, z, 1.6, 17, 1.6, post, (x, y) => ((Math.floor((y + 18) / 5) & 1) ? red : post));
    // 馬
    const tilt = clamp((0.5 - u) * 1.2, -0.3, 0.3) * (air > 0.05 ? 1 : 0);
    const cx = -7 + k * 12, cz = 24 + air * 10;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const P = (dx, dy, dz) => [cx + dx * c - dz * s, dy, cz + dx * s + dz * c];
    const limb = (pts, r0, r1, m) => S.chain(pts.map(p => P(...p)), r0, r1, m, null, 1.1);
    const fold = air;
    for (const sg of [-1, 1]) {
      const off = sg * 1.6, m = sg < 0 ? coatD : coat;
      const fk = [10 + off + fold * 4, sg * 4.6, -9 + fold * 4], ff = [10 + off - fold * 2, sg * 4.6, -18 + fold * 8];
      limb([[8 + off, sg * 4, -2], fk], 2.8, 1.9, m);
      limb([fk, ff], 1.8, 1.4, m);
      limb([ff, [ff[0] + 1.4, ff[1], ff[2] - 2]], 2, 2.2, hoof);
      const bk = [-13 + off - fold * 3, sg * 4.6, -9 + fold * 3], bf = [-11 + off - fold * 10, sg * 4.6, -18 + fold * 8];
      limb([[-9 + off, sg * 4, -1], bk], 3.6, 2, m);
      limb([bk, bf], 1.8, 1.4, m);
      limb([bf, [bf[0] + 1.4, bf[1], bf[2] - 2]], 2, 2.2, hoof);
    }
    const flow = Math.sin(ph * TAU * 3) * 2;
    limb([[-13, 0, 3], [-19, 0, 3 + flow * 0.5], [-22, 0, -5 + flow]], 3.4, 1.2, mane);
    // 胴・首・頭
    limb([[-8, 0, 0], [6, 0, 0]], 7, 6.6, coat);
    limb([[6, 0, 2], [13, 0, 12]], 5.4, 3.4, coat);
    limb([[13, 0, 14], [20, 0, 9]], 4.2, 2.6, coat);
    limb([[19.4, 0, 9], [21, 0, 8]], 2.7, 2.5, muzzle);
    for (const sg of [-1, 1]) {
      limb([[12, sg * 2.6, 17], [11, sg * 3.4, 21]], 1.8, 0.7, coatD);
      const e = P(15.6, sg * 4, 14.4);
      S.ell(e[0], e[1], e[2], 1.1, 1.1, 1.3, ink);
      S.dot([e[0] + 0.6, e[1] + sg * 0.6, e[2] + 1], "#ffffff", 4);
    }
    limb([[17.4, 0, 14], [20.4, 0, 11.5]], 1.2, 1, white);
    limb([[12, 0, 17], [8, 0, 11], [3, 0, 7 + flow * 0.4]], 2.4, 1.8, mane);
    // 鞍
    const sd = P(-1.5, 0, 5.6);
    S.ell(sd[0], sd[1], sd[2], 6.4, 7.4, 3.2, saddle);
    limb([[-4, 0, 8], [1, 0, 8.4]], 2.6, 2.2, leather);
    limb([[-1, 7.4, 3], [-1, 7.4, -5]], 0.8, 0.8, leather);
    limb([[-1, 7.6, -5], [1, 7.6, -5]], 1.2, 1.2, gold);
    if (u > 0.88) for (let i = 0; i < 4; i++) S.ell(14 + i * 2, -9 + i * 6, 2, 2, 2, 1.8, sand);
    S.spark([0, -19, 29], Math.max(0, Math.sin(ph * TAU * 2) * 2));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equestrian_jump_iso;
},
function(){
const urushi_barrel_iso = (() => {
  // 漆の桶と刷毛　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 39.5, OY = 62.9, K = 0.973;
  const wood = ramp("#b26c3a"), woodD = ramp("#87492a"), woodL = ramp("#d99a5c"), hoop = ramp("#c8861c"), black = ramp("#2a2438"), blackL = ramp("#6a5e80"), red = ramp("#d02432"), redL = ramp("#ff7a5c");
  const paper = ramp("#f4dfa8", 0.36), fibre = ramp("#dcbc7c"), cord = ramp("#c8861c"), bristle = ramp("#2a2438"), bristleL = ramp("#6a5e80"), white = flat("#ffffff");
  
  function build(t, S) {
    const ph = t / N;
    const tub = (cx, cy, r, h, lac, hi, ripple) => {
      S.cyl(cx, cy, 0, h, r - 2, r, wood, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) {
          const d = Math.hypot(x - cx, y - cy);
          if (d > r - 1.6) return woodL;
          if (d > r - 3) return woodD;
          if (Math.abs(d - ripple * (r - 4)) < 0.7) return hi;
          if (Math.hypot((x - cx + 4) * 0.9, (y - cy - 1) * 1.6) < 3) return hi;
          return lac;
        }
        if ((z > 3 && z < 6) || (z > h - 6 && z < h - 3)) return hoop;
        return ((Math.floor(Math.atan2(y - cy, x - cx) * 6 + 20)) % 3 === 0) ? woodD : wood;
      });
    };
    // 和紙の蓋（奥に立てかけ）
    S.xf(mul(Rz(-Math.PI / 4), Rx(-0.2)), [-10, -18, 17]);
    S.ell(-10, -18, 17, 2, 13, 13, paper);
    S.xf(null);
    S.line([-13, -12, 27], [-4, -21, 17], "#c8861c", 14);
    S.line([-11, -14, 14], [-6, -19, 26], "#c8861c", 14);
    tub(10, -7, 13.5, 20, red, redL, (ph * 2 + 0.5) % 1);
    tub(-5, 11, 13.5, 23, black, blackL, (ph * 2) % 1);
    // 刷毛（黒漆の上へ持ち上げる）
    const lift = Math.sin(ph * TAU) * 2.5;
    const bz = 36 + lift;
    S.box(-5, 11, bz, 5.4, 2, 3.6, bristle, (x, y, z) => ((Math.floor(x * 0.8) & 1) ? bristleL : bristle));
    S.box(-5, 11, bz + 5, 6, 2.6, 2, woodL, (x, y, z) => (z < bz + 4.4 ? cord : woodL));
    S.chain([[-5, 11, bz + 8], [-1, 3, bz + 17]], 2.6, 2, woodL, null, 1);
    // 糸を引く漆
    const q = (ph * 2) % 1;
    const zb = bz - 4;
    S.chain([[-5, 11, zb], [-5, 11, 23]], 0.7, 0.9, black, null, 0.7);
    const dz = zb - ease(q, 0, 0.7) * (zb - 25);
    S.ell(-5, 11, dz, 2, 2, 2.6, black);
    S.dot([-4, 13.5, dz + 1], "#c6cce0", 5);
    // 縁から垂れる朱
    const d = Math.sin(ph * TAU) * 2;
    const rx = 10 + 9.6, ry = -7 + 9.6;
    S.chain([[rx - 1, ry - 1, 20.6], [rx, ry, 17], [rx - 0.1, ry - 0.1, 12 - d]], 1.9, 1.3, red, null, 0.8);
    S.ell(rx, ry, 11 - d, 2.3, 2.3, 2.8, red);
    S.dot([rx + 0.5, ry + 2.4, 12 - d], "#ffffff", 4);
    S.spark([-12, 20, 25], Math.max(0, Math.sin(ph * TAU * 2) * 3), "#c6cce0");
    S.spark([16, -2, 23], Math.max(0, -Math.sin(ph * TAU * 2) * 2), "#ff7a5c");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return urushi_barrel_iso;
}
]);
