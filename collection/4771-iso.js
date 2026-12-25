window.pixelBatch("4771-iso",[
function(){
const ear_pick_iso = (() => {
  // 梵天の耳かき　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 38.1, OY = 58.7, K = 0.828;
  const bamboo = ramp("#d99a5c"), bambooD = ramp("#b26c3a"), knot = ramp("#87492a"), hollow = ramp("#c8861c"), cord = ramp("#d02432"), charm = ramp("#f5bc32"), charmD = ramp("#c8861c");
  const down = ramp("#eef1fa", 0.3), downS = ramp("#c6cce0", 0.3), white = flat("#ffffff");
  
  function build(t, S) {
    const ph = t / N, a = ph * TAU;
    const puff = Math.sin(a * 2) * 1.1, sway = Math.sin(a) * 1.8;
    const A = [-13, 15, 7], B = [7, -7, 33];
    const L = k => [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * k);
    // 竹の柄とさじ
    S.chain([A, B], 2.6, 2.8, bamboo, null, 1);
    S.ell(-15.5, 17.5, 5, 4.4, 4.4, 2.8, bamboo, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x + 15.5, y - 17.5) < 2.8 ? hollow : bamboo));
    for (const k of [0.24, 0.48]) S.chain([L(k - 0.025), L(k + 0.025)], 3.4, 3.4, knot, null, 0.8);
    // 結び紐と飾り
    S.chain([L(0.56), L(0.68)], 3.8, 3.8, cord, null, 0.8);
    const p = L(0.62);
    S.chain([p, [p[0] + 6, p[1] + 6 + sway * 0.4, p[2] - 9]], 0.9, 0.9, cord, null, 0.7);
    const cx = p[0] + 6 + sway * 0.7, cy = p[1] + 6 - sway * 0.7, cz = p[2] - 13;
    S.ell(cx, cy, cz, 4.4, 4.4, 4.4, charm, (x, y, z) => (Math.abs(z - cz) < 0.8 ? charmD : charm));
    for (const d of [-2, 0, 2]) S.chain([[cx, cy, cz - 4], [cx + d + sway * 0.5, cy - d - sway * 0.5, cz - 12]], 0.8, 0.9, cord, null, 0.7);
    // 梵天（くるくる回ってふくらむ）
    const c = [11, -11, 37], R = 11.5 + puff;
    const fur = (x, y, z) => {
      const ang = Math.atan2(z - c[2], (x - c[0]) - (y - c[1]));
      const r = Math.hypot(x - c[0], y - c[1], z - c[2]);
      return (((ang * 7 / TAU + r * 0.22 - ph * 7) % 1) + 1) % 1 < 0.22 ? downS : down;
    };
    S.ell(c[0], c[1], c[2], R, R, R, down, fur);
    for (let i = 0; i < 14; i++) {
      const b = i / 14 * TAU + a / 14 * 3;
      const r = R - 0.6 + (i % 2) * 1.4;
      const w = Math.cos(b) * r * 0.707, v = Math.sin(b) * r;
      S.ell(c[0] + w, c[1] - w, c[2] + v, 3.2, 3.2, 3.2, down, fur);
    }
    S.spark([-14, 4, 36], Math.max(0, Math.sin(a * 2) * 3));
    S.spark([14, -4, 10], Math.max(0, -Math.sin(a * 2) * 3));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ear_pick_iso;
},
function(){
const trajectory_aim_iso = (() => {
  // 投てきの放物線予測　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 41.3, OY = 48.7, K = 0.73;
  const red = ramp("#ec3d3c"), redD = ramp("#b3162a"), gold = ramp("#ffe36a"), dot = ramp("#eef1fa", 0.3), ball = ramp("#f58a24"), skin = ramp("#f5bf94", 0.45), cuff = ramp("#2c56b0"), band = ramp("#f5bc32");
  const white = flat("#ffffff");
  
  function build(t, S) {
    const ph = t / N, pulse = Math.sin(ph * TAU * 2);
    // 着地点の輪
    const tx = 17, ty = -2;
    const r1 = 14.5 + pulse * 1.6, r0 = r1 - 4.6;
    S.cyl(tx, ty, 0, 3, r1, r1, red, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - tx, y - ty) < r0 ? null : nz > 0.5 ? red : redD));
    S.cyl(tx, ty, 0, 3.4, 4.6, 4.6, red);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const e = r1 + 2;
      S.vpr(1, 4, [[tx + dx * e, ty + dy * e], [tx + dx * (e + 5) + dy * 3, ty + dy * (e + 5) + dx * 3], [tx + dx * (e + 5) - dy * 3, ty + dy * (e + 5) - dx * 3]], gold);
    }
    // 手元の手と玉
    const hx = -17, hy = 9, hz = 17;
    S.chain([[hx - 7, hy + 9, 2], [hx - 3, hy + 4, 9]], 4.6, 4.2, cuff, null, 1.2);
    S.chain([[hx - 3.4, hy + 4.4, 8.4], [hx - 2.6, hy + 3.6, 9.6]], 5, 5, band, null, 0.8);
    S.ell(hx, hy, 12, 7.4, 7.4, 4, skin);
    S.chain([[hx - 3, hy + 5, 13], [hx - 6, hy + 3, 20]], 2.4, 1.8, skin, null, 1);
    for (const [dx, dy] of [[7, 0], [6, -4.6], [3, -7.6]]) S.chain([[hx + dx * 0.5, hy + dy * 0.5, 11], [hx + dx, hy + dy, 13], [hx + dx + 0.6, hy + dy - 0.2, 18]], 2.1, 1.7, skin, null, 1);
    S.ell(hx, hy, hz + 3, 7, 7, 7, ball, (x, y, z, nx, ny, nz) => (nx * 0.1 + ny * 0.5 + nz * 0.85 > 0.95 ? white : ball));
    // 点線の弧
    const curve = q => [hx + (tx - hx) * q, hy + (ty - hy) * q, (1 - q) * (1 - q) * 28 + 2 * q * (1 - q) * 58 + q * q * 4];
    for (let i = 0; i < 8; i++) {
      const q = (i + (ph * 4) % 1) / 8.6 + 0.05;
      if (q > 0.93) continue;
      const p = curve(q);
      S.ell(p[0], p[1], p[2], 2.3, 2.3, 2.3, dot);
    }
    S.spark([18, -18, 26], Math.max(0, Math.sin(ph * TAU * 2 + 1) * 3));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return trajectory_aim_iso;
},
function(){
const spoonbill_iso = (() => {
  // ヘラサギ　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 38.1, OY = 58, K = 0.947;
  const water = ramp("#74c0f4", 0.4), deep = ramp("#3f8be0", 0.4), ripple = ramp("#eef1fa", 0.25), white = ramp("#eef1fa", 0.34), wing = ramp("#d7dcec", 0.4), feather = ramp("#c6cce0", 0.4);
  const bill = ramp("#2a2438"), billL = ramp("#6a5e80"), leg = ramp("#3a3050"), ink = flat("#16121f"), gold = flat("#f5bc32"), pink = flat("#f7a0c4");
  
  function build(t, S) {
    const ph = t / N, sw = Math.sin(ph * TAU);
    const bob = Math.abs(sw) * 1.4;
    const bx = 19, by = sw * 7;
    // 浅瀬と水の輪
    S.cyl(2, 0, 0, 3, 24, 25, deep, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return deep;
      const d = Math.hypot(x - bx, y - by);
      for (let k = 0; k < 2; k++) {
        const q = (ph * 2 + k / 2) % 1;
        if (Math.abs(d - (4 + q * 12)) < 0.8) return q < 0.6 ? ripple : water;
      }
      return Math.hypot(x - 2, y) > 20 ? deep : water;
    });
    // 脚
    for (const [x, y] of [[-7, -4], [-2, 4]]) {
      S.chain([[x + 1, y, 23], [x - 3, y, 13], [x + 1, y, 3.6]], 1.3, 1.2, leg, null, 0.9);
      for (const d of [-3, 0, 3]) S.chain([[x + 1, y, 3.8], [x + 5.5, y + d, 3.6]], 0.9, 0.8, leg, null, 0.9);
    }
    // 尾と胴と翼
    const z = 27 + bob * 0.5;
    S.chain([[-11, 0, z], [-20, 0, z + 5]], 4.6, 1.2, feather, null, 1.1);
    S.ell(-4, 0, z, 13, 8.6, 9, white);
    for (const sg of [-1, 1]) {
      S.ell(-7, sg * 7, z + 1, 10, 3, 6, wing, (x, y, zz) => (x < -6 && (Math.abs(zz - z - 1) < 0.6 || Math.abs(zz - z + 2) < 0.6) ? feather : wing));
      S.chain([[-13, sg * 7, z], [-21, sg * 4, z + 1]], 2.4, 0.8, wing, null, 1);
    }
    // 首と頭
    const hx = 13 + sw * 0.6, hy = sw * 2.4, hz = 47 + bob * 1.4;
    S.chain([[4, 0, z + 2], [11, 0, z + 6], [8 + sw * 0.4, hy * 0.5, z + 13], [hx - 2, hy, hz]], 3.2, 2.6, white, null, 0.9);
    S.ell(hx, hy, hz, 5.8, 5.2, 5.2, white);
    // 冠羽
    S.chain([[hx - 3, hy, hz + 3], [hx - 9, hy, hz + 7 + sw]], 1.8, 0.7, white, null, 0.8);
    S.chain([[hx - 4, hy, hz + 1], [hx - 11, hy, hz + 2]], 1.5, 0.6, white, null, 0.8);
    // へら状の長いくちばし
    const tip = [bx + 1, by, 9 + bob];
    const mid = [hx + 9, hy + (by - hy) * 0.4, hz - 14];
    S.chain([[hx + 4.6, hy, hz - 0.6], mid, tip], 2.6, 1.5, bill, null, 0.8);
    S.ell(tip[0] + 1, tip[1], tip[2] - 1.4, 5, 4.4, 2, bill, (x, y, zz, nx, ny, nz) => (nz > 0.75 && Math.hypot(x - tip[0] - 1, y - tip[1]) < 2.2 ? billL : bill));
    S.dot([tip[0] + 3, tip[1] + 1, tip[2] + 1], "#f5bc32", 4);
    // 目
    for (const sg of [-1, 1]) {
      S.ell(hx + 2.6, hy + sg * 4.6, hz + 1.2, 1.2, 1.2, 1.4, ink);
      S.dot([hx + 3.2, hy + sg * 5.4, hz + 2.2], "#ffffff", 4);
      S.dot([hx + 2.4, hy + sg * 5, hz - 1.4], "#f7a0c4", 3);
    }
    S.spark([-10, 19, 8], Math.max(0, Math.sin(ph * TAU * 2) * 2), "#bfe8ff");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spoonbill_iso;
},
function(){
const sleipnir_iso = (() => {
  // 八本脚の神馬スレイプニル　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 42.9, OY = 59.7, K = 0.959;
  const coat = ramp("#aab0cc", 0.55), coatD = ramp("#7d83a3", 0.55), hair = ramp("#eef1fa", 0.38), hairD = ramp("#c6cce0", 0.45), hoof = ramp("#3a3050"), hoofB = ramp("#2a2438");
  const muzzle = ramp("#6f7393"), eye = flat("#1d2f6e"), pink = flat("#f7a0c4"), ink = flat("#16121f");
  
  function build(t, S) {
    const ph = t / N * TAU * 2;
    const bob = Math.sin(ph) * 1.5;
    // 八本の脚（片側四本ずつ）
    for (const sg of [-1, 1]) {
      [-15, -8, 5, 12].forEach((x, i) => {
        const k = i * 2 + (sg > 0 ? 0 : 1);
        const p = ph - k * 0.8, dir = i % 2 ? 1 : -1;
        const swing = Math.sin(p) * 2.8, lift = Math.max(0, Math.cos(p)) * 6;
        const lx = x - (sg < 0 ? 3 : 0);
        const knee = [lx + dir * 2 + swing * 0.5, sg * 6.4, 12 + lift * 0.45];
        const foot = [lx + dir * 2.8 + swing - (dir > 0 ? lift * 0.4 : 0), sg * 6.4, 3 + lift];
        const m = sg < 0 ? coatD : coat;
        S.chain([[lx, sg * 5.2, 23 + bob], knee], 2.7, 1.6, m, null, 0.9);
        S.chain([knee, foot], 1.4, 1.2, m, null, 0.8);
        S.cyl(foot[0] + 0.6, foot[1], foot[2] - 2.6, foot[2] + 0.6, 2.4, 1.8, sg < 0 ? hoofB : hoof);
      });
    }
    // 尾
    const z = 27 + bob, fl = Math.sin(ph) * 2;
    S.chain([[-16, 0, z + 2], [-23, 1, z + 9 - fl], [-31, 2, z + 4 + fl]], 3.4, 1, hair, null, 0.9);
    S.chain([[-17, 1, z + 1], [-25, 3, z + 2 + fl], [-30, 4, z - 7]], 2.6, 0.8, hairD, null, 0.9);
    // 胴と首
    S.chain([[-12, 0, z], [8, 0, z]], 6.4, 6.8, coat, null, 1.6);
    S.chain([[8, 0, z + 3], [15, 0, z + 14]], 6, 4, coat, null, 1.2);
    // 頭
    S.chain([[16, 0, z + 17], [23, 0, z + 10]], 4.8, 3, coat, null, 1);
    S.ell(23.6, 0, z + 9, 3, 3, 2.8, muzzle);
    for (const sg of [-1, 1]) {
      S.chain([[14.4, sg * 3, z + 20], [13, sg * 3.8, z + 26]], 1.9, 0.6, coat, null, 0.8);
      S.ell(19, sg * 4.3, z + 16.4, 1.4, 1.4, 1.7, eye);
      S.dot([19.8, sg * 5.2, z + 17.8], "#bfe8ff", 4);
      S.dot([25.8, sg * 1.8, z + 9.6], "#16121f", 4);
    }
    // たてがみ
    for (let i = 0; i < 5; i++) {
      const x = 14 - i * 2.6, zz = z + 21 - i * 3.6, w = Math.sin(ph - i * 1.1) * 2;
      S.chain([[x - 1, 0, zz + 2], [x - 5, 0, zz + 7 + w], [x - 11, 1, zz + 5 + w]], 2.2, 0.6, i % 2 ? hairD : hair, null, 0.8);
    }
    S.chain([[14, 0, z + 21], [19, 1.4, z + 19]], 2, 0.8, hair, null, 0.8);
    // 足元に渦巻く風
    const wind = (cx, cy, cz, r, a0, c) => {
      for (let k = 0; k < 18; k++) {
        const a = a0 + k * 0.2, rr = r * (1 - k / 30);
        S.dot([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, cz], k < 6 ? "#62d3b4" : c, 3);
      }
    };
    wind(-13, 6, 1.6, 9, ph, "#3f8be0");
    wind(12, 5, 1, 10, ph + 2.5, "#3f8be0");
    wind(0, 10, 0.6, 7, -ph, "#74c0f4");
    for (let i = 0; i < 3; i++) {
      const q = (t / N * 3 + i / 3) % 1;
      const x = -17 - q * 9, zz = 42 - i * 7;
      S.line([x, 8, zz], [x + 5, 8, zz], "#74c0f4", 0);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sleipnir_iso;
},
function(){
const riders_jacket_iso = (() => {
  // ライダースジャケット　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 66, K = 1;
  const leather = ramp("#453c62", 0.55), leatherD = ramp("#2e2846", 0.5), seam = ramp("#6a5e80"), shineL = ramp("#8d84ac"), silver = ramp("#c6cce0", 0.55), silverD = ramp("#6f7393"), shirt = ramp("#d02432"), shirtD = ramp("#a3162a");
  const white = flat("#ffffff"), ink = flat("#16121f");
  
  function build(t, S) {
    const ph = t / N;
    const flap = Math.max(0, Math.sin(ph * TAU)) * 2.6;
    // 身頃（手前は+y面）
    S.fpr(-7.5, 7.5, [[-12, 4], [12, 4], [11, 20], [14.5, 43], [7, 48], [-7, 48], [-14.5, 43], [-11, 20]], leather, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (z > 27 && Math.abs(x) < (z - 27) * 0.34) return Math.abs(x) < 0.7 ? shirtD : shirt;
        // 斜めの銀ファスナー
        const d = x - (z - 27) * 0.42 - 1;
        if (z <= 28 && z > 8 && Math.abs(d + 1) < 1.3) return (Math.floor(z) & 1) ? silver : silverD;
        if (Math.abs(x + 9 - (z - 20) * 0.1) < 0.6 && z > 9 && z < 36) return seam;
        if (x > -11 && x < -3 && Math.abs(z - 17 - (x + 11) * 0.45) < 1) return silver;
        if (x > 3 && x < 10 && Math.abs(z - 14) < 0.9) return silver;
        if (Math.abs(x - z * 0.12 + 7) < 1 && z > 29 && z < 41) return shineL;
      }
      if (nz > 0.5) return shineL;
      return leather;
    });
    // 裾の帯と留め金
    S.box(0, 0, 4.4, 13, 8.4, 3, leatherD, (x, y, z) => (Math.abs(z - 4.4) < 0.6 ? seam : leatherD));
    S.box(1, 8.4, 4.4, 3.6, 0.9, 2.8, silver, (x, y, z) => (Math.abs(x - 1) < 1.6 && Math.abs(z - 4.4) < 1 ? ink : silver));
    // 袖
    for (const d of [-1, 1]) {
      S.chain([[d * 12, 0, 43], [d * 18, 0.6, 31], [d * 20, 3, 15]], 5.4, 3.8, leather, (x, y, z) => (Math.abs(z - 30) < 0.8 ? seam : leather), 1.3);
      S.cyl(d * 20, 3, 9.6, 15, 4.4, 4.4, leatherD);
      for (const k of [0, 1, 2]) S.dot([d * 20 + (k - 1) * 1.8, 8 - Math.abs(k - 1) * 0.5, 12.4], "#c6cce0", 2);
    }
    // 襟と折り返し（ぱたりと動く）
    for (const d of [-1, 1]) {
      const f = d < 0 ? flap : flap * 0.7;
      S.fpr(7.6, 9.6, [[d * 4, 49], [d * 10, 47], [d * (14 + f), 40 + f], [d * 8, 38], [d * (11 + f * 0.6), 35 + f * 0.5], [d * 1.2, 28]].filter((p, i) => i !== 3), leatherD, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(Math.abs(x) - (z - 28) * 0.42 - 1.6) < 0.8 ? shineL : leatherD));
      S.ell(d * (11.6 + f), 10, 40 + f, 1.4, 1, 1.4, silver);
    }
    S.chain([[-6, 0, 49], [0, -3, 50], [6, 0, 49]], 2.6, 2.6, leatherD, null, 1.2);
    // 肩の鋲とファスナーの引き手
    for (const d of [-1, 1]) for (const k of [0, 1, 2]) S.ell(d * (8 + k * 2.6), 6.6 - k * 0.4, 46.4 - k * 1.5, 1.2, 1.2, 1.2, silver);
    S.box(2, 8.6, 27.6, 1.6, 0.8, 1.4, silver);
    S.chain([[2.6, 9.2, 26], [4.4, 9.8, 21.6]], 0.9, 1.3, silver, null, 0.6);
    // 金具が順に光る
    const spots = [[-12 - flap, 11, 40 + flap], [13, 8, 44], [2, 10, 28], [11.6 + flap, 11, 40 + flap], [-6, 9, 18], [1, 10, 5], [-13, 8, 44]];
    const q = (ph * spots.length) % 1, i = Math.floor(ph * spots.length);
    S.spark(spots[i], q < 0.2 ? 2 : q < 0.65 ? 4 : 2, "#bfe8ff");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return riders_jacket_iso;
},
function(){
const kakinoha_sushi_iso = (() => {
  // 柿の葉寿司　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 45, K = 0.872;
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#cf925a"), woodD = ramp("#8a5230"), rice = ramp("#eee6d6", 0.4);
  const green = ramp("#2f7a47"), greenL = ramp("#69a856"), red = ramp("#c64a28"), redL = ramp("#f08a34");
  const saba = ramp("#7f9cbc"), sabaD = ramp("#3f5575"), flesh = ramp("#e79a98", 0.4);

  function parcel(S, cx, cy, leaf, vein) {
    S.box(cx, cy, 6.5, 5.8, 5.2, 4, leaf, (x, y, z, a, b, c) => {
      const u = x - cx, v = y - cy;
      if (c > 0.9) return Math.abs(u - v) < 0.9 || (Math.abs(u + v) < 0.7 && u < 2) ? vein : leaf;
      return Math.abs(z - 6.5 - (u + v) * 0.25) < 0.7 ? vein : leaf;
    });
  }
  function build(t, S) {
    const open = ease(6, 16, t) - ease(34, 44, t);
    const grain = (x, y, z) => ((z > 3.6 && z < 4.4) || (z > 6.6 && z < 7.2 && (x + y) % 9 > 3) ? woodD : wood);
    S.box(0, 0, 1.5, 17, 21, 1.5, woodD);
    S.box(-16, 0, 6, 1.4, 21, 6, wood);
    S.box(0, -20, 6, 17, 1.4, 6, wood);
    parcel(S, -8, -12.5, green, greenL);
    parcel(S, -8, 0, red, redL);
    parcel(S, -8, 12.5, green, greenL);
    parcel(S, 6.5, -12.5, red, redL);
    parcel(S, 6.5, 0, green, greenL);
    // 開く包み：下の葉と中の鯖寿司
    S.box(6.5, 12.5, 4, 6, 5.4, 1.5, green);
    S.box(6.5, 12.5, 7.4, 5, 4.3, 2, rice);
    S.box(6.5, 12.5, 10.2, 5.4, 4.6, 0.9, saba, (x, y, z, a, b, c) => {
      if (c < 0.9) return flesh;
      if (y - 12.5 < -1.6) return flesh;
      return ((x + (y - 12.5) * 0.6) % 3.4 + 3.4) % 3.4 < 1 ? sabaD : saba;
    });
    // ふた葉が奥の辺を支点にめくれる
    S.xf(Ry(-open * 2.05), [0.5, 12.5, 11.8]);
    S.box(6.6, 12.5, 11.8, 6.2, 5.6, 0.8, green, (x, y) => {
      const u = x - 0.5, v = y - 12.5;
      const vein = Math.abs(v) < 0.8 || (Math.abs(Math.abs(v) - (u % 4)) < 0.7 && u < 11);
      return open > 0.5 ? (vein ? ramp("#cfe59a") : greenL) : (vein ? greenL : green);
    });
    S.xf(null);
    // 箱の手前の板
    S.box(16, 0, 4, 1.4, 21, 4, wood, grain);
    S.box(0, 20, 4, 17, 1.4, 4, wood, grain);
    if (open > 0.95) S.spark(8, 14, 17 + (t % 8 < 4 ? 1 : 0), 2, hx("#ffe98a"));
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return kakinoha_sushi_iso;
},
function(){
const butterfly_chair_iso = (() => {
  // バタフライチェア　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 59, K = 0.918;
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const cloth = ramp("#f2b624"), seam = ramp("#fff0a0", 0.4), fold = ramp("#d28d18"), tip = ramp("#80461c");
  const iron = ramp("#585b76", 0.6), knob = ramp("#c9d0ec", 0.5);

  function build(t, S) {
    const u24 = t % 24;
    const sag = Math.sin(u24 * Math.PI / 6) * 3.6 * Math.exp(-u24 / 9);
    const up = sag * 0.35;
    // 4隅：奥(-x)が背もたれで高い、手前(+x)は座面の先
    const A = [-17, -15, 36 + up], B = [-17, 15, 36 + up], C = [15, -15, 22 + up], D = [15, 15, 22 + up];
    const foot = [[-13, -13, 0], [-13, 13, 0], [13, -13, 0], [13, 13, 0]];
    // 脚：折り脚が交差する
    for (const [p, q] of [[A, foot[3]], [B, foot[2]], [C, foot[1]], [D, foot[0]]]) {
      const hub = [(p[0] + q[0]) * 0.12, (p[1] + q[1]) * 0.12, 7];
      S.beam([p[0], p[1], p[2] - 1], [p[0] * 0.75, p[1] * 0.75, p[2] - 14], 1.2, iron);
      S.beam([p[0] * 0.75, p[1] * 0.75, p[2] - 14], hub, 1.2, iron);
      S.beam(hub, q, 1.2, iron);
      S.ell(q[0], q[1], 0.8, 2, 2, 1.2, iron);
    }
    S.ell(0, 0, 12, 2.2, 2.2, 2.2, knob);
    const surf = (u, v) => {
      const a = [A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v, A[2]];
      const c = [C[0] + (D[0] - C[0]) * v, C[1] + (D[1] - C[1]) * v, C[2]];
      const dip = Math.sin(v * Math.PI);
      const belly = Math.sin(Math.min(1, u * 1.08) * Math.PI);
      return [a[0] + (c[0] - a[0]) * u + 3 * dip * (0.5 - u),
        a[1] + (c[1] - a[1]) * u,
        a[2] + (c[2] - a[2]) * u - dip * (7 - 3 * u) - belly * (9 - sag) * (0.45 + 0.55 * dip) + sag * dip * 0.6];
    };
    S.sheet(surf, 8, 6, 1.4, cloth);
    // 縁の縫い目
    for (let i = 0; i <= 24; i++) {
      const k = i / 24;
      for (const p of [surf(0.04, k), surf(0.97, k), surf(k, 0.04), surf(k, 0.96)]) S.pt(p[0], p[1], p[2] + 1.2, seam[2], true);
      for (const p of [surf(0.56, k)]) if (i % 2) S.pt(p[0], p[1], p[2] + 1.2, fold[0], true);
    }
    for (const p of [A, B, C, D]) S.ell(p[0], p[1], p[2], 2.8, 2.8, 2.4, tip);
    if (u24 > 2 && u24 < 9) {
      for (let k = 0; k < 4; k++) { S.pt(20, -15, 14 + k, hx("#8b90ad")); S.pt(-12, 20, 24 + k, hx("#8b90ad")); }
    }
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return butterfly_chair_iso;
},
function(){
const platform_door_iso = (() => {
  // 駅のホームドア　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42, OY = 45, K = 0.684;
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#dbe4f0", 0.5), blue = ramp("#2f74cc"), floor = ramp("#9aa0b4"), yellow = ramp("#f4c21f");
  const pit = ramp("#3a3858"), rail = ramp("#b9bfd2"), tie = ramp("#6a4a3c"), glass = ramp("#9fd4f4", 0.4), seam = ramp("#3b4a72");

  function build(t, S) {
    const open = ease(6, 18, t) - ease(32, 44, t);
    const moving = t >= 4 && t < 46;
    // 線路側
    S.box(-13, 0, -1, 7, 30, 1, pit);
    for (let y = -27; y <= 27; y += 6) S.box(-13, y, 0.6, 6, 1.4, 0.6, tie);
    for (const x of [-16.5, -9.5]) S.box(x, 0, 2, 0.8, 30, 0.8, rail);
    // ホーム
    S.box(5, 0, 1, 11, 30, 4, floor, (x, y, z, a, b, c) => {
      if (c > 0.9) {
        if (x > 5.5 && x < 10.5) return (Math.floor(x) % 2 === 0 && ((Math.floor(y) % 3) + 3) % 3 === 0) ? ramp("#c99a12") : yellow;
        if (x < -4.6) return ramp("#eef2fa", 0.4);
        return ((Math.floor(y) % 10) + 10) % 10 === 0 || Math.abs(x - 13) < 0.6 ? ramp("#7c8298") : floor;
      }
      return z < 0 ? ramp("#5d6278") : floor;
    });
    // 引き戸
    const d = open * 11;
    for (const s of [-1, 1]) {
      const near = 0.4 + d, far = 17;
      if (far - near > 0.6) {
        const cy = s * (near + far) / 2, hw = (far - near) / 2;
        S.box(-1, cy, 13, 1.1, hw, 8, white, (x, y, z) => {
          const e = Math.abs(y) - near;
          if (e < 1.4) return seam;
          if (z > 18.4) return blue;
          if (z < 8) return blue;
          if (z > 11.5 && z < 17 && e > 3 && Math.abs(y) < 15) return Math.abs((z - 14) - (e - 8) * 0.7) < 0.8 ? ramp("#ffffff", 0.2) : glass;
          return white;
        });
      }
    }
    // 戸袋
    for (const s of [-1, 1]) {
      const cy = s * 22;
      S.box(-1, cy, 14, 3.4, 7, 9, white, (x, y, z, a, b, c) => {
        if (c > 0.9) return white;
        if (z > 19) return blue;
        if (z < 8) return blue;
        if (a > 0.9 && z > 10 && z < 17 && Math.abs(y - cy) < 4.5) return Math.floor(z) % 3 === 0 ? ramp("#8d9ab8") : ramp("#c7d3e8", 0.4);
        return white;
      });
      const lit = moving && Math.floor(t / 3) % 2 === 0;
      const lamp = open > 0.98 ? ramp("#4ee08a", 0.35) : lit ? ramp("#ffb020", 0.35) : ramp("#8a5040");
      S.ell(-1, cy, 23.5, 2.6, 2.6, 3.4, lamp, null, 23);
      if (lit || open > 0.98) {
        const c = lamp[3];
        for (let k = 0; k < 2; k++) {
          S.pt(-1, cy, 29 + k, c); S.pt(-1, cy - 4 - k, 27 + k, c); S.pt(-1, cy + 4 + k, 27 + k, c);
        }
      }
    }
    // 開く向きの矢印
    if (open > 0.3) {
      const a = t % 8 < 4 ? 0 : 1;
      for (const s of [-1, 1]) {
        const y = s * (4 + a * 1.5);
        for (let k = 0; k < 3; k++) {
          S.pt(9, y + s * (2 - k), 3 * 0 + 5.2 + 0 * k, hx("#2f74cc"), false, 0, -k);
          S.pt(9, y + s * (2 - k), 5.2, hx("#2f74cc"), false, 0, k);
        }
      }
    }
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return platform_door_iso;
},
function(){
const underwater_city_iso = (() => {
  // 海底都市の夜景　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 52, K = 0.708;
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bed = ramp("#3b3264"), tube = ramp("#4b8fa8"), ring = ramp("#5a689a"), glass = ramp("#2a6a92", 0.45), rib = ramp("#8fe4e8", 0.4);
  const lit = flat("#ffd45e"), lit2 = flat("#fff3b8"), off = flat("#365a80"), weed = ramp("#2f8a6a"), rock = ramp("#4c4278");
  const sea = ["#101a4a", "#162660", "#1c3575", "#254889", "#2f5d9c"].map(flat), ray = flat("#3a6fae"), far = flat("#1a2a5e");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const water = (x, y, z, a, b, c, sx, sy) => {
      const u = x < -21 ? y : -x;
      const d = z + ((sx + sy) % 2 ? 1.6 : -1.6);
      if (z > 16 && ((u + z * 0.4 + Math.sin(ph) * 2 + 80) % 17) < 3 && (sx + sy) % 2) return ray;
      return sea[Math.max(0, Math.min(4, Math.floor(d / 8)))];
    };
    // 海の断面（奥の2面）と海底
    S.box(-23, 0, 19, 1, 23, 19, sea[2], water);
    S.box(0, -23, 19, 23, 1, 19, sea[2], water);
    S.box(0, 0, -2, 23, 23, 2, bed, (x, y, z, a, b, c, sx, sy) => (c > 0.9 && ((sx * 7 + sy * 13) % 19) < 2 ? rock : bed));
    // 遠くの塔
    for (const [x, y, h] of [[-19, -4, 22], [-6, -19, 27], [-19, 16, 16]]) {
      S.cyl(x, y, 0, h, 2.2, 2.2, far, (lx, ly, lz) => (lz > 4 && ((Math.floor(lz) % 4) === 0) && ((lx - x) + (ly - y)) > 1.6 ? ((Math.floor(lz / 4) + Math.floor(t / 12)) % 3 ? flat("#7fc8d8") : lit) : far));
      S.ell(x, y, h, 2.6, 2.6, 2.6, far);
    }
    // 連絡管
    for (const [a, b] of [[[-8, -8, 4], [11, -8, 4]], [[-8, -8, 4], [-8, 11, 4]]]) {
      S.beam(a, b, 2, tube, (x, y) => (((Math.floor(x + y) % 4) + 4) % 4 === 0 ? lit : tube));
    }
    function dome(x, y, r, seed) {
      S.cyl(x, y, 0, 3, r + 1.2, r + 1.2, ring, (lx, ly, lz) => (lz < 2.4 && lz > 0.8 && Math.floor(Math.atan2(ly - y, lx - x) * r / 3) % 2 === 0 ? lit : ring));
      S.ell(x, y, 3, r, r, r * 1.02, glass, (lx, ly, lz) => {
        const a = Math.atan2(ly - y, lx - x), h = lz - 3, q = Math.hypot(h - r * 0.72, (a - 1.25) * r * 0.7);
        if (q < 1.7) return flat("#d8fbff");
        if (h > r * 0.93 || Math.abs(h - r * 0.62) < 0.5) return rib;
        const col6 = a * r / 4.2 + seed, row = h / 4.2;
        if (((a * 6 / Math.PI + 12) % 2) < 0.16) return rib;
        if (h < r * 0.55 && col6 - Math.floor(col6) < 0.45 && row - Math.floor(row) > 0.35) {
          const id = Math.floor(col6) * 3 + Math.floor(row) * 5 + Math.floor(t / 8) + seed;
          return ((id % 7) + 7) % 7 === 0 ? off : (((id % 3) + 3) % 3 ? lit : lit2);
        }
        return glass;
      }, 3);
    }
    dome(-8, -8, 11, 1);
    dome(12, -9, 7.5, 2);
    dome(-9, 12, 8, 5);
    // 岩と海藻
    for (const [x, y, r] of [[13, 16, 3.5], [17, 6, 2.6], [6, 19, 2.2]]) S.ell(x, y, 0, r, r, r * 0.8, rock);
    for (const [x, y, h, q] of [[18, -18, 14, 0], [-18, 20, 11, 2], [15, 12, 9, 4]]) {
      for (let k = 0; k < h; k += 1.6) S.ell(x + Math.sin(k * 0.35 - ph * 2 + q) * 1.4, y, k, 1, 1, 1.4, weed);
    }
    // 魚影
    function fish(x, y, z, dir, c) {
      S.ell(x, y, z, 3.6, 1.4, 2, c);
      S.fpr(y - 0.6, y + 0.6, [[x - dir * 3, z], [x - dir * 6.5, z + 2.6], [x - dir * 6.5, z - 2.6]], c);
      S.pt(x + dir * 2, y + 1.6, z + 0.4, hx("#dff8ff"), true);
    }
    const f1 = -26 + ((t / 48 * 52) % 52);
    if (f1 > -19 && f1 < 22) fish(f1, 4, 29 + Math.sin(ph * 2), 1, ramp("#7ab0d8"));
    const f2 = -26 + (((t + 9) / 48 * 52) % 52);
    if (f2 > -19 && f2 < 22) fish(f2, 10, 23 + Math.sin(ph * 2 + 1), 1, ramp("#5d8fc0"));
    const f3 = 24 - (((t + 22) / 48 * 52) % 52);
    if (f3 > -16 && f3 < 20) fish(2, f3, 33, 1, ramp("#6aa0cc"));
    // 泡
    for (const [x, y, d] of [[16, -2, 0], [2, 16, 17], [6, 2, 30], [18, 18, 9], [-2, 20, 36]]) {
      const u = (t + d) % 48, z = 3 + u * 0.72;
      const bx = x + Math.sin(u * 0.4);
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) S.pt(bx, y, z, hx("#bfefff"), true, dx, dy);
    }
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return underwater_city_iso;
},
function(){
const stalagmite_field_iso = (() => {
  // 石筍の群れ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42, OY = 55, K = 0.791;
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const lime = ramp("#dcc9b0"), limeD = ramp("#b7a08c"), rock = ramp("#615260"), rockL = ramp("#7f6c73"), drop = ramp("#4fb0ee", 0.4);

  function column(S, x, y, h, w) {
    S.group(() => {
      S.ell(x, y, 0.5, w + 2.4, w + 2.4, 2.4, lime);
      const n = Math.max(3, Math.round(h / 5));
      for (let i = 0; i < n; i++) {
        const z0 = h * i / n, z1 = h * (i + 1) / n;
        const r = v => 1.5 + (w - 1.5) * Math.pow(1 - v / h, 1.25);
        S.cyl(x, y, z0, z1, r(z0) + 0.7, r(z1), lime, (lx, ly, lz) => (lz - z0 < 0.9 && i ? limeD : lime));
      }
      S.ell(x, y, h, 1.8, 1.8, 2, lime);
    });
  }
  function build(t, S) {
    S.vpr(-5, 0, [[24, -8], [24, 12], [12, 24], [-10, 24], [-24, 12], [-24, -12], [-12, -24], [8, -24]], rock,
      (x, y, z, a, b, c) => (c > 0.9 && Math.hypot(x, y * 1.1) < 19 ? rockL : rock));
    column(S, -13, -12, 22, 5.5);
    column(S, 7, -15, 17, 4.5);
    column(S, -17, 5, 13, 4);
    column(S, -2, -1, 26, 7);
    column(S, -8, 15, 9, 3.5);
    column(S, 15, -3, 10, 3.6);
    column(S, 9, 10, 15, 4.6);
    column(S, 17, 12, 6, 2.6);
    for (const [x, y] of [[4, 19], [19, 4], [-18, -4], [-3, -19]]) S.ell(x, y, 0.4, 2.6, 2.4, 1.8, rockL);
    // 天井の岩と鍾乳石
    S.group(() => {
      S.ell(-2, -1, 52, 10, 8, 4, rock);
      S.ell(-7, 3, 51, 6, 5, 3.4, rock);
      S.ell(4, -5, 53, 6, 6, 3.4, rock);
    });
    S.cyl(-2, -1, 39, 50, 0.6, 3.4, lime);
    S.cyl(-9, 3, 43, 50, 0.4, 2, lime);
    S.cyl(5, -4, 45, 51, 0.4, 2, lime);
    // 滴と波紋
    const u = t % 24;
    if (u < 7) S.ell(-2, -1, 38.4 - u * 0.15, 0.7 + u * 0.18, 0.7 + u * 0.18, 0.9 + u * 0.22, drop);
    else if (u < 13) {
      const z = 37 - (u - 6) * (u - 6) * 0.24 - (u - 6) * 0.2;
      S.ell(-2, -1, z, 1.5, 1.5, 2.2, drop);
      S.pt(-2, -1, z + 3.4, hx("#bfe8ff"));
    } else {
      const r = 1 + (u - 13) * 1.1;
      for (let a = 0; a < 36; a++) {
        if (u > 19 && a % 2) continue;
        S.pt(-2 + Math.cos(a / 36 * 6.283) * r, -1 + Math.sin(a / 36 * 6.283) * r, 27.5, hx(u < 18 ? "#4fb0ee" : "#9fd4f4"));
      }
      if (u < 17) {
        const q = u - 13;
        S.pt(-2 - q, -1 + q, 30 + q, hx("#8fd8ff")); S.pt(-2 + q, -1 - q, 30 + q, hx("#8fd8ff")); S.pt(-2, -1, 31 + q * 1.4, hx("#ffffff"));
      }
    }
    if (t % 16 < 8) S.spark(7, -15, 20, 1, hx("#fff6b0")); else S.spark(-17, 5, 16, 1, hx("#fff6b0"));
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return stalagmite_field_iso;
}
]);
