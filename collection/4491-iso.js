window.pixelBatch("4491-iso",[
function(){
const guiro_iso = (() => {
  // ギロ　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 35, OY = 62;
  const wood = ramp("#ee9a28"), dark = ramp("#8a4208"), light = ramp("#ffcc60", 0.4), eye = ramp("#fff8e8", 0.25), black = flat("#251728");
  const cheek = ramp("#ff8a68"), stick = ramp("#e8d09c", 0.4), red = ramp("#e32f3c");

  function build(t, S) {
    // 尾びれ（奥）と背びれ・腹びれ
    S.xpr(-2.6, 2.6, [[-18, 11], [-33, 23], [-28, 11], [-33, -1]], wood, (x, y, z) => (Math.abs((z - 11) - (y + 18) * -0.4) < 0.8 || Math.abs((z - 11) - (y + 18) * 0.4) < 0.8 ? dark : wood));
    S.xpr(-1.5, 1.5, [[-10, 19], [4, 19], [-7, 27]], wood);
    S.xf(null);
    S.ell(0, 0, 11, 10.5, 23, 11, wood, (x, y, z) => {
      if (y > -13 && y < 9 && z > 11) {
        const k = ((y + 40) % 4.2);
        return k < 1.3 ? dark : k < 2.4 ? light : wood;
      }
      if (Math.abs(y - 12) < 0.8 && z < 17) return dark;
      return wood;
    });
    S.ell(5.6, 16, 14, 3.6, 3.6, 4.2, eye);
    S.ell(8, 17.2, 14, 1.6, 1.8, 2.2, black);
    S.dot([9.4, 17.6, 15.6], WHITE, 6);
    S.ell(8, 15, 7, 2.2, 2.6, 1.6, cheek);
    S.line([2, 23.2, 9], [8, 20, 8], C("#5a2404"), 4);
    S.ell(8.5, -1, 6, 2.4, 7, 2.6, wood);
    // 擦り棒
    const s = Math.round(9 * Math.sin(TAU * t / 20)) - 2;
    S.rod([-2, s + 4, 22], [6, s - 12, 39], 1.6, 1.6, stick);
    S.rod([3.6, s - 7, 34], [6.6, s - 13.5, 41], 2.7, 2.7, red);
    if (Math.abs(Math.cos(TAU * t / 20)) > 0.3) {
      const j = t % 2;
      for (const [a, b, c, d] of [[5, 26, 9, 31], [0, 27, 1, 33], [-5, 25, -9, 29]]) S.line([0, s + a, b + j], [0, s + c, d + j], C("#f08a10"), 20);
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return guiro_iso;
},
function(){
const tin_whistle_iso = (() => {
  // ティンホイッスル　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 38, OY = 65;
  const silver = ramp("#b8c2de", 0.5), green = ramp("#1fa05c"), hole = flat("#1c1428"), rimC = flat("#8890b0"), skin = ramp("#f4b48c", 0.36);
  const note = ramp("#27b868"), stem = C("#0a6c3c");

  function build(t, S) {
    const A = [-11, 16, 5], B = [7, -13, 40];
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(d[0], d[1], d[2]);
    const w = d.map(v => v / L), dv = w[0] + w[1] + w[2];
    let n = [1 - w[0] * dv, 1 - w[1] * dv, 1 - w[2] * dv];
    const nl = Math.hypot(n[0], n[1], n[2]); n = n.map(v => v / nl);
    const at = (u, r) => [A[0] + w[0] * u + n[0] * (r || 0), A[1] + w[1] * u + n[1] * (r || 0), A[2] + w[2] * u + n[2] * (r || 0)];
    S.rod(at(0), at(L), 3.8, 3.8, silver);
    S.rod(at(-0.5), at(2), 4.4, 4.4, silver);
    S.rod(at(L - 2), at(L + 8), 4.6, 4.2, green);
    S.rod(at(L + 8), at(L + 13), 3.2, 2.4, green);
    S.ell(at(L + 1.5, 4)[0], at(L + 1.5, 4)[1], at(L + 1.5, 4)[2], 1.6, 1.6, 1.6, hole);
    const closed = (Math.floor(t / 5) + 3) % 12;
    const count = closed <= 6 ? closed : 12 - closed;
    for (let i = 0; i < 6; i++) {
      const u = L * 0.74 - i * L * 0.113;
      const p = at(u, 3.4);
      S.ell(p[0], p[1], p[2], 2, 2, 2, rimC);
      const q = at(u, 4.3);
      S.ell(q[0], q[1], q[2], 1.5, 1.5, 1.5, hole);
      if (i < count) {
        const f = at(u, 5.6);
        S.ell(f[0], f[1], f[2], 2.9, 2.9, 2.9, skin);
        S.rod(f, [f[0] + 4, f[1] + 5, f[2] - 2], 2.3, 1.8, skin);
      }
    }
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 20) % 60) / 60;
      const x = [10, 17, 5][i] + Math.sin(p * TAU * 2 + i) * 1.5, y = -x + [4, 12, -2][i], z = 4 + p * 34;
      S.ell(x, y, z, 2.8, 2.8, 2.2, note);
      for (let k = 0; k <= 1; k++) S.line([x + 1.8 + k * 0.5, y - 1.8 - k * 0.5, z], [x + 1.8 + k * 0.5, y - 1.8 - k * 0.5, z + 9], stem, 6);
      S.line([x + 2.8, y - 2.8, z + 9], [x + 5, y - 5, z + 5.5], note[2], 6);
      S.line([x + 2.8, y - 2.8, z + 8], [x + 5, y - 5, z + 4.5], note[2], 6);
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tin_whistle_iso;
},
function(){
const handheld_dictionary_iso = (() => {
  // 電子辞書　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 41, OY = 54;
  const navy = ramp("#32449a"), deck = ramp("#4c569c"), key = ramp("#eef0fc", 0.36), hot = ramp("#ffd850"), gold = ramp("#e0b038"), hinge = ramp("#8890b8");
  const lcd = flat("#d8f8e8"), head = flat("#2c6c74"), white = flat("#e8fff4"), ink = flat("#1e4854"), orange = flat("#e86c3c"), bar = flat("#8cbcb0"), bezel = flat("#1c2250");

  function build(t, S) {
    const u = (t + 24) % 60;
    const open = u < 4 ? 0 : Math.min(1, (u - 4) / 10);
    S.box(-18, 18, -6, 14, 0, 5, navy, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x) < 16 && y > -3 && y < 12 ? deck : navy));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
      const x = -15.6 + c * 4.6 + r * 0.6, y = -1 + r * 4.4;
      const on = u > 18 && (c * 3 + r * 7) % 13 === Math.floor(u / 3) % 13;
      S.box(x, x + 3, y, y + 2.8, 5, 6.4, on ? hot : key);
    }
    S.rod([-14, -6.5, 5.5], [14, -6.5, 5.5], 2, 2, hinge);
    const shown = u < 14 ? 0 : Math.min(6, Math.floor((u - 12) / 2));
    const scroll = u > 26 ? Math.floor((u - 26) / 4) : 0;
    const a = open * 1.83;
    S.xf(Rx(a), [0, -6, 7]);
    S.box(-18, 18, -6, 16, 6, 9, navy, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) < 6 && Math.abs(y - 5) < 3 ? gold : navy;
      if (nz > -0.5) return navy;
      const h = y + 6;
      if (Math.abs(x) > 16 || h < 2 || h > 20.5) return navy;
      if (Math.abs(x) > 14.8 || h < 3 || h > 19.5) return bezel;
      if (h > 16) return Math.abs(h - 17.8) < 1 && x > -12 && x < -2 ? white : head;
      if (x > 12.5 && x < 14.5) return h > 14 - (scroll * 2) % 10 - 3 && h < 14 - (scroll * 2) % 10 ? head : bar;
      const i = Math.floor((15.4 - h) / 2.1);
      if (i >= 0 && i < shown && (15.4 - h) - i * 2.1 < 1.25) {
        const len = [26, 19, 29, 15, 23, 27, 12][(i + scroll) % 7];
        if (x > -13 && x < -10) return orange;
        if (x > -8 && x < -8 + len * 0.66) return ink;
      }
      return lcd;
    });
    S.xf(null);
    if (u >= 12 && u < 20) { S.spark([-21, 0, 24], 2, WHITE, C("#60e0ff")); S.spark([21, -4, 17], 1, C("#60e0ff")); }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return handheld_dictionary_iso;
},
function(){
const film_projector_iso = (() => {
  // 映写機　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 36, OY = 63;
  const black = ramp("#514c6e", 0.6), panel = ramp("#423d5c", 0.55), slot = flat("#141019"), metal = ramp("#99a3c0"), film = ramp("#4a2c20", 0.4);
  const hole = flat("#140c14"), glass = ramp("#8cd8f8", 0.4), led = flat("#ff5a4a"), ledOff = flat("#8a2430");

  function build(t, S) {
    // 脚
    for (const [x, y] of [[-12, -5], [-12, 5], [10, -5], [10, 5]]) S.rod([x * 1.25, y * 1.5, 0], [x * 0.8, y * 0.8, 9], 1.6, 1.6, black);
    // 本体
    S.box(-13, 10, -7, 7, 8, 25, black, (x, y, z, nx, ny) => {
      if (ny > 0.5 && x > -10 && x < 3 && z > 11 && z < 21) return Math.floor(z) % 3 === 0 ? slot : panel;
      return black;
    });
    S.rod([4, 7, 15], [4, 8.6, 15], 3.6, 3.6, metal);
    const a = TAU * t / 15;
    S.line([4, 9.2, 15], [4 + Math.cos(a) * 3, 9.2, 15 + Math.sin(a) * 3], slot[0], 4);
    S.box(3, 6, 7, 7.8, 20, 23, t % 10 < 5 ? led : ledOff);
    // レンズ
    S.rod([10, 0, 17], [14, 0, 17], 5, 5, metal);
    S.rod([14, 0, 17], [18, 0, 17], 5.8, 5.8, black);
    S.rod([18, 0, 17], [18.8, 0, 17], 4, 4, glass);
    // フィルムの巻き輪
    for (const [x, z, r] of [[-11, 39, 9.8], [9, 38, 9]]) {
      S.rod([x * 0.55, -1, 24], [x, -1, z], 1.8, 1.8, black);
      S.rod([x, -2, z], [x, 2, z], r, r, metal, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5) return Math.abs(lz - 2) < 1.2 ? film : metal;
        const d = Math.hypot(lx, ly), b = Math.atan2(ly, lx) + TAU * t / 30;
        const k = ((b / TAU * 3) % 1 + 1) % 1;
        if (d < 2.6) return metal;
        if (Math.hypot((k - 0.5) * d * 2.09, d - r * 0.55) < r * 0.24) return hole;
        if (d < r - 2) return Math.abs(k - 0.02) < 0.07 ? metal : film;
        return metal;
      });
      S.rod([x, 2, z], [x, 3.4, z], 2.2, 2.2, metal);
    }
    // ちらつく扇形の光
    const o = S.proj(19.5, 0, 17), flick = [0, 1, 0, 2, 1, 0][t % 6];
    for (let k = 1; k <= 12; k++) {
      const x = o[0] + k, cy = o[1] + k * 0.5, half = 3 + k * (0.55 + flick * 0.07);
      for (let y = Math.round(cy - half); y <= Math.round(cy + half); y++) {
        const d = Math.abs(y - cy) / half;
        if (d < 0.34 && (flick !== 2 || (x + y) % 2 === 0)) S.scr(x, y, WHITE);
        else if (d < 0.7 ? (x + y + t) % 2 === 0 : (x + y * 2 + t) % 4 === 0) S.scr(x, y, C(d < 0.7 ? "#ffe878" : "#f0b830"));
      }
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return film_projector_iso;
},
function(){
const meteoric_iron_iso = (() => {
  // 隕鉄　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 49;
  const rock = ramp("#54475a", 0.62), pit = ramp("#2e2436", 0.5), edge = ramp("#8a7c90");
  const steel = ramp("#8a94b0", 0.4), fine = flat("#dce2f4"), mid = flat("#c4cce4"), low = flat("#565e7c"), sh = flat("#6a7290"), white = flat("#ffffff"), pale = flat("#e0ecff");
  const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const cut = unit([0.42, 0.52, 0.74]);
  const U = unit([cut[1], -cut[0], 0]), V = [cut[1] * U[2] - cut[2] * U[1], cut[2] * U[0] - cut[0] * U[2], cut[0] * U[1] - cut[1] * U[0]];
  const faces = [];
  [[1, 0, 0, 22], [-1, 0, 0, 21], [0, 1, 0, 20], [0, -1, 0, 21], [0, 0, 1, 19], [0, 0, -1, 15], [1, 1, 0, 23], [-1, 1, 0, 22], [1, -1, 0, 24], [-1, -1, 0, 22],
    [1, 0, 1, 23], [-1, 0, 1, 20], [0, 1, 1, 22], [0, -1, 1, 21], [1, 0, -1, 20], [0, 1, -1, 19], [-1, -1, 1, 22], [1, -1, 1, 22], [-1, 1, 1, 21]].forEach(([a, b, c, d]) => {
    const n = unit([a, b, c]); faces.push(n[0], n[1], n[2], d * (0.78 + rnd(faces.length + 3) * 0.17));
  });
  faces.push(cut[0], cut[1], cut[2], 12.6);
  // ごつごつした凹凸の面を足す
  for (let i = 0; i < 40; i++) {
    const n = unit([rnd(i + 300) - 0.5, rnd(i + 360) - 0.5, rnd(i + 420) - 0.5]);
    if (n[0] * cut[0] + n[1] * cut[1] + n[2] * cut[2] < 0.6) faces.push(n[0], n[1], n[2], 15.5 + rnd(i + 480) * 4);
  }
  const pits = [];
  for (let i = 0; i < 46; i++) {
    const n = unit([rnd(i) - 0.5, rnd(i + 70) - 0.5, rnd(i + 140) - 0.5]);
    pits.push([n[0] * 18.5, n[1] * 18.5, n[2] * 15, 2 + rnd(i + 210) * 2.4]);
  }

  function build(t, S) {
    const sweep = -30 + (t % 30) * 2.4;
    const heat = 0.5 + 0.5 * Math.sin(TAU * t / 30);
    const hot = flat(heat > 0.66 ? "#ffb040" : heat > 0.33 ? "#e87030" : "#a84428");
    const warm = ramp("#7a3428", 0.4);
    add(0, { pl: faces, c: [0, 0, 0], r: 27, mat: rock, pat: (x, y, z, nx, ny, nz) => {
      if (nx * cut[0] + ny * cut[1] + nz * cut[2] > 0.999) {
        const u = x * U[0] + y * U[1] + z * U[2], v = x * V[0] + y * V[1] + z * V[2];
        if (x * cut[0] + y * cut[1] + z * cut[2] < 12.5) return steel;
        const a = ((Math.round(u + v) % 9) + 9) % 9, b = ((Math.round(u * 1.7 - v) % 11) + 11) % 11, c = ((Math.round(v * 1.9 - u * 0.8) % 15) + 15) % 15;
        const d = u + v * 0.5 - sweep;
        const line = a === 0 ? fine : b === 0 ? mid : c === 0 ? low : a === 1 || b === 1 ? sh : null;
        if (d >= 0 && d < 8) return d > 2 && d < 6 ? (line === fine || line === mid ? white : pale) : line ? white : mid;
        return line || steel;
      }
      if (z < -10.5) return hot;
      if (z < -8.4 && (Math.round(x) + Math.round(y)) % 2) return warm;
      for (const p of pits) {
        const d = Math.hypot(x - p[0], y - p[1], z - p[2]);
        if (d < p[3]) return pit;
        if (d < p[3] + 0.9 && z < p[2]) return edge;
      }
      return rock;
    } });
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 15) % 30) / 30, a = [[-20, 12, 8], [13, -18, 11], [-7, -17, 19], [-17, 2, 17]][i];
      const q = [a[0] + Math.sin(p * TAU), a[1] - Math.sin(p * TAU), a[2] + p * 9];
      if (p < 0.75) S.line(q, [q[0], q[1], q[2] + 2], C(p < 0.4 ? "#ff8a30" : "#c85830"), 6);
    }
    if (t % 30 > 8 && t % 30 < 22) S.spark([cut[0] * 13 + 6, cut[1] * 13 - 6, cut[2] * 13 + 3], 2, WHITE, C("#a8c8ff"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return meteoric_iron_iso;
},
function(){
const indigo_dye_ball_iso = (() => {
  // 藍玉　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 38, OY = 57;
  const bowl = ramp("#b87c48"), liquid = flat("#24389c"), deep = flat("#18287c"), ripple = flat("#7c9cf0"), ripple2 = flat("#3c56b8");
  const indigo = ramp("#2c3e94", 0.6), pit = ramp("#141c54", 0.4), fleck = ramp("#4c64c0"), wood = ramp("#8a5434");
  const dyed = ["#1c2c80", "#2c48b0", "#6c8cec"].map(C), raw = ["#c8bcb4", "#f4ecdc", "#ffffff"].map(C), near = C("#8cacf0"), tie = C("#4a3050");

  function build(t, S) {
    const bx = 5, by = -4;
    // 藍液の器
    const r = (t % 20) / 20;
    S.cyl(bx, by, 0, 9, 9.5, 13, bowl, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return Math.abs(z - 7) < 0.8 ? wood : bowl;
      const d = Math.hypot(x - bx, y - by);
      if (d > 11) return bowl;
      for (const k of [r, (r + 0.5) % 1]) if (Math.abs(d - (3.5 + k * 7)) < 0.6) return k < 0.5 ? ripple : ripple2;
      return d > 9.4 ? deep : liquid;
    });
    // 木の棒と支柱
    for (const s of [-1, 1]) S.rod([bx + s * 10.5, by - s * 10.5, 0], [bx + s * 10.5, by - s * 10.5, 39], 1.4, 1.4, wood);
    S.rod([bx - 11.5, by + 11.5, 39], [bx + 11.5, by - 11.5, 39], 2, 2, wood);
    // 染め糸の束（下から藍が上がる）
    const level = t < 45 ? 9 + t * 0.48 : 30.6 - (t - 45) * 1.44;
    const sway = Math.sin(TAU * t / 30);
    [-2, -1, 0, 1, 2].forEach((o, i) => {
      for (let z = 38; z >= 9; z -= 0.7) {
        const q = (39 - z) / 30;
        const s = o * (1.3 + 1.5 * Math.sin(Math.PI * q * 0.9)) + sway * q * (1 - q) * 4;
        const x = bx + s, y = by - s, isDyed = z <= level + Math.sin(o * 2) * 1.5, isNear = !isDyed && z <= level + 4;
        for (let w = -1; w <= 1; w++) {
          const twist = ((Math.round(z) + w + i * 2) % 5 + 5) % 5;
          const tone = twist === 0 ? 2 : twist < 3 ? 1 : 0;
          S.vox([x + w * 0.5, y - w * 0.5, z], isDyed ? dyed[tone] : isNear && (w + Math.round(z)) % 2 ? near : raw[tone], tie, i + 2);
        }
      }
      S.ell(bx + o * 1.8, by - o * 1.8, 39, 1.4, 1.4, 2.8, flat("#f4ecdc"));
    });
    // 藍玉
    [[-10, -1, 6], [-1, 13, 5.4], [-11, 11, 4.8]].forEach(([x, y, rad], i) => {
      const skin = (lx, ly, lz) => {
        const v = rnd(Math.floor(lx / 2.2) * 31 + Math.floor(ly / 2.2) * 17 + Math.floor(lz / 2.2) * 7 + i);
        return v > 0.8 ? pit : v < 0.12 ? fleck : indigo;
      };
      S.ell(x, y, rad - 1, rad, rad, rad - 1, indigo, skin);
      for (let k = 0; k < 7; k++) {
        const a = rnd(i * 20 + k) * TAU, e = rnd(i * 33 + k) * 1.2;
        S.ell(x + Math.cos(a) * Math.cos(e) * (rad - 1.3), y + Math.sin(a) * Math.cos(e) * (rad - 1.3), rad - 1 + Math.sin(e) * (rad - 2), 2.3, 2.3, 2, indigo, skin);
      }
    });
    const p = (t % 15) / 15;
    if (p < 0.8) { const x = bx - 6, y = by + 6, z = 22 - p * 13; S.line([x, y, z], [x, y, z + 1.6], C("#4c70e0"), 2); }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return indigo_dye_ball_iso;
},
function(){
const day_night_cycle_dial_iso = (() => {
  // 昼夜サイクル時計　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 39, OY = 62;
  const gold = ramp("#e8a818"), goldD = ramp("#a86c10"), goldL = flat("#fff6b0"), stone = ramp("#8a86a8");
  const day = flat("#56b8f4"), dayRim = flat("#2c88d8"), dawn = flat("#a8dcf4"), dusk = flat("#ffc888"), night = flat("#242a6c"), nightRim = flat("#141848"), eve = flat("#4c3c90");
  const sunM = ramp("#ffc020", 0.3), sunC = flat("#ffffe0"), sunY = flat("#ffe048"), moonM = ramp("#f8ec9c", 0.3), ray = flat("#fff070"), red = ramp("#e32f3c");

  function build(t, S) {
    const rot = TAU * t / 60, cz = 29, R = 23;
    S.box(-17, 17, -8, 8, 0, 4, stone);
    S.box(-11, 11, -5, 5, 4, 8, gold);
    const nx = -Math.sin(rot), ny = Math.cos(rot);
    // 盤の表面座標：右が a、下が b
    const at = (a, b, y) => [a, y, cz - b];
    const turn = (ang, r) => [Math.cos(ang) * r, Math.sin(ang) * r];
    const sun = turn(rot - Math.PI / 2, 11), moon = turn(rot + Math.PI / 2, 11);
    S.rod([0, -4, cz], [0, 3, cz], R, R, gold, (lx, ly, lz, hx, hy, hz) => {
      if (hz < 0.5) return gold;
      const a = -lx, b = -ly, d = Math.hypot(a, b);
      if (d > R - 1.2) return gold;
      if (d > R - 4) {
        const k = Math.round(Math.atan2(b, a) / TAU * 12), da = Math.atan2(b, a) - k * TAU / 12;
        return Math.abs(da) * d < 1.3 ? (((k % 3) + 3) % 3 === 0 ? goldL : goldD) : gold;
      }
      const side = a * nx + b * ny;
      const ds = Math.hypot(a - sun[0], b - sun[1]), dm = Math.hypot(a - moon[0], b - moon[1]);
      if (ds < 9 && ds > 6) { const k = (Math.atan2(b - sun[1], a - sun[0]) - rot) / TAU * 8; if (Math.abs(k - Math.round(k)) < 0.18) return ray; }
      if (Math.abs(side) < 0.8) return goldL;
      if (side < 0) return d > R - 6.5 ? dayRim : side > -5 ? dusk : side > -8 ? dawn : day;
      return d > R - 6.5 ? nightRim : side < 5 ? eve : night;
    });
    // 太陽と月
    S.rod(at(sun[0], sun[1], 3), at(sun[0], sun[1], 4.4), 5.4, 5.4, sunM, (lx, ly, lz, hx, hy, hz) => {
      if (hz < 0.5) return sunM;
      const d = Math.hypot(lx - 1.4, ly - 1.4);
      return d < 1.6 ? sunC : d < 3.6 ? sunY : sunM;
    });
    S.rod(at(moon[0], moon[1], 3), at(moon[0], moon[1], 4.4), 5.8, 5.8, moonM, (lx, ly, lz) => (Math.hypot(lx + 3, ly - 2) < 4.6 ? null : moonM));
    for (const [a, r] of [[0.9, 15], [2.3, 16], [1.1, 4.5], [2.0, 5], [0.45, 10], [2.7, 9]]) {
      const p = turn(rot + a, r), on = (t + r) % 12 < 6;
      S.dot(at(p[0], p[1], 3.4), WHITE, 3);
      if (on) for (const s of [-1, 1]) S.dot(at(p[0] + s, p[1], 3.4), C("#a8b0f0"), 3);
    }
    S.ell(0, 3.5, cz, 3, 1.8, 3, gold);
    // 上の針印
    S.ypr(3, 6, [[-6.5, cz + R + 3], [6.5, cz + R + 3], [0, cz + R - 9]], red);
    S.ell(0, 5, cz + R + 2, 2.8, 2.2, 2.8, gold);
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return day_night_cycle_dial_iso;
},
function(){
const spatial_rift_iso = (() => {
  // 空間の裂け目　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 41, OY = 66;
  const outer = ramp("#6a2cb8", 0.5), mid = ramp("#b45cff", 0.4), rim = ramp("#f4c8ff", 0.3), white = flat("#ffffff");
  const space = flat("#0e0a2c"), neb = flat("#3c2478"), neb2 = flat("#28185c"), neb3 = flat("#12305c"), shard = ramp("#8c48e0", 0.55);
  // 高さ、右の張り出し、左の張り出し
  const rows = [[54, 0, 0, 0], [46, 3, -1, 0.45], [42, 1, 2, 0.55], [34, 6, -2, 0.8], [28, 2, 3, 0.9], [21, 6, 0, 0.85], [13, 2, 2, 0.65], [6, 1, -1, 0.4], [0, 0, 0, 0]];

  function build(t, S) {
    const pulse = 0.5 - 0.5 * Math.cos(TAU * t / 30);
    const w = 6.5 + pulse * 7;
    const layer = (k, y0, y1, m, pat) => {
      for (let i = 0; i < rows.length - 1; i++) {
        const [za, ra, la, qa] = rows[i], [zb, rb, lb, qb] = rows[i + 1];
        const L = (o, l, q) => -(q * (w + k) + (q ? l * 0.5 : 0)) + o * 0.3;
        const R = (o, r, q) => q * (w + k) + (q ? r * 0.5 : 0) + o * 0.3;
        const oa = za % 9 - 4, ob = zb % 9 - 4;
        const pts = [[L(oa, la, qa), za], [R(oa, ra, qa), za], [R(ob, rb, qb), zb], [L(ob, lb, qb), zb]];
        const clean = pts.filter((p, j) => { const q = pts[(j + 1) % 4]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.3; });
        if (clean.length > 2) S.ypr(y0, y1, clean, m, pat);
      }
    };
    layer(6.4, -4, -1.5, outer);
    layer(3.8, -1.5, 0, mid);
    layer(1.6, 0, 1, rim);
    layer(0, 1, 1.6, white);
    layer(-1.4, 1.6, 2.4, space, (x, y, z) => {
      const v = Math.sin(x * 0.3 + z * 0.14 + TAU * t / 60) + Math.sin(z * 0.2 - x * 0.12);
      const cx = Math.round(x), cz = Math.round(z);
      return v > 1.05 ? neb : v > 0.5 && (cx + cz) % 2 ? neb2 : v < -1.3 ? neb3 : space;
    });
    for (let i = 0; i < 16; i++) {
      const z = 9 + rnd(i + 40) * 36, x = (rnd(i) - 0.5) * 1.3 * (w - 2);
      const on = (t + i * 7) % 20 < 10;
      S.dot([x, 2.5, z], C(on ? "#ffffff" : "#8c9ce8"), 2);
      if (i % 5 === 0 && on) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.dot([x + a, 2.5, z + b], C("#a8d8ff"), 2);
    }
    // 飛び散る破片
    for (let i = 0; i < 9; i++) {
      const side = i % 2 ? 1 : -1, p = ((t + i * 3) % 30) / 30;
      const x = side * (13 + pulse * 7 + rnd(i) * 6 + p * 4), z = 6 + rnd(i + 3) * 40 + p * 4, s = 1.6 + rnd(i + 8) * 2;
      S.xf(mul(Rz(i + p * 3), Ry(0.6 + i)), [x, 0, z]);
      S.box(x - s, x + s, -s * 0.5, s * 0.5, z - s * 0.6, z + s * 0.6, shard);
      S.xf(null);
    }
    // 稲光
    if (t % 10 < 5) {
      const k = Math.floor(t / 5);
      for (const side of [-1, 1]) {
        let x = side * (w + 3), z = 12 + rnd(k + side + 3) * 30;
        for (let i = 0; i < 3; i++) {
          const nx = x + side * 4, nz = z + (i % 2 ? 5 : -4);
          S.line([x, 3, z], [nx, 3, nz], i < 2 ? WHITE : C("#c890ff"), 40);
          S.line([x, 3, z - 1], [nx, 3, nz - 1], C("#a050f0"), 40);
          x = nx; z = nz;
        }
      }
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spatial_rift_iso;
},
function(){
const hagoromo_robe_iso = (() => {
  // 天女の羽衣　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 39, OY = 40;
  const pastel = [["#c87ca8", "#ffb4d4", "#ffe0ee"], ["#c89c60", "#ffe0a0", "#fff4d0"], ["#64b090", "#b4f4cc", "#e4fff0"], ["#6890c8", "#b0dcff", "#e0f4ff"], ["#8c78c8", "#d0bcff", "#f0e8ff"]].map(p => p.map(C));
  const line = C("#6a4a8c");
  // 画面上の通り道（横、縦）と手前への出っ張り
  const way = [[-28, 20, 8], [-19, 25, 14], [-16, 12, 10], [-23, -4, -2], [-14, -19, -10], [0, -25, -12], [14, -19, -10], [23, -4, -2], [16, 12, 10], [19, 22, 14], [28, 17, 8]];

  function build(t, S) {
    const ph = TAU * t / 30;
    const pos = (q) => {
      const n = way.length - 1;
      const i = Math.min(n - 1, Math.floor(q * n)), f = q * n - i;
      const p0 = way[Math.max(0, i - 1)], p1 = way[i], p2 = way[i + 1], p3 = way[Math.min(n, i + 2)];
      const cr = (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * f * f * f);
      const end = Math.pow(Math.abs(q - 0.5) * 2, 1.6);
      const sx = cr(0) + Math.sin(q * 13 - ph) * end * 1.6, sy = cr(1) + Math.sin(q * 9 - ph + 1) * (0.8 + end * 1.8), d = cr(2);
      return [(d + sx) / 2, (d - sx) / 2, d / 2 - sy];
    };
    for (let k = 0; k <= 260; k++) {
      const q = k / 260;
      const a = pos(q), b = pos(Math.min(1, q + 0.004)), c = pos(Math.max(0, q - 0.004));
      const t3 = [b[0] - c[0], b[1] - c[1], b[2] - c[2]];
      // 帯の幅方向：画面上で進行方向に直交させ、ねじれに合わせて奥行きを混ぜる
      const sx = t3[0] - t3[1], sy = (t3[0] + t3[1]) / 2 - t3[2], l = Math.hypot(sx, sy) || 1;
      const nx = -sy / l, ny = sx / l;
      const tw = Math.cos(q * 14 - ph);
      const half = (1.6 + 4 * Math.sin(Math.PI * (0.08 + q * 0.84))) * (0.4 + 0.6 * Math.abs(tw));
      for (let o = -half; o <= half; o += 0.5) {
        const v = (o / half + 1) / 2;
        const band = Math.floor(((q * 3 + v * 0.8 - t / 30) % 1 + 1) % 1 * 5);
        const tone = (tw < 0 ? v < 0.24 : v > 0.76) ? 0 : (tw < 0 ? v > 0.7 : v < 0.3) || tw > 0.85 ? 2 : 1;
        const dx = nx * o, dy = ny * o, dd = o * tw * 0.8;
        S.vox([a[0] + (dd + dx) / 2, a[1] + (dd - dx) / 2, a[2] + dd / 2 - dy], pastel[band][tone], line, 2);
      }
    }
    for (let i = 0; i < 10; i++) {
      const p = ((t + i * 6) % 30) / 30;
      const sx = [-8, 9, 1, -24, 25, -5, 6, -13, 14, -18][i] + Math.sin(p * TAU + i) * 1.5;
      const sy = [-12, -9, 8, 3, -18, 18, 25, 0, 20, -26][i] + p * 6;
      if (p < 0.7) S.spark([sx / 2, -sx / 2, -sy], p > 0.2 && p < 0.45 ? 2 : 1, C(["#ffd860", "#ff9cc8", "#70d0ff"][i % 3]));
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hagoromo_robe_iso;
},
function(){
const tea_canister_chazutsu_iso = (() => {
  // 茶筒　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 43, OY = 60;
  const bark = ramp("#a84830"), barkD = ramp("#6c2a1c"), barkL = ramp("#d88058"), band = ramp("#e0b038"), metal = ramp("#b0bad2"), dark = flat("#2c2438");
  const leaf = [ramp("#2c6c28"), ramp("#4a9434"), ramp("#78b84c")], bamboo = ramp("#d8aa58", 0.45), bambooD = ramp("#8a5c24");

  function build(t, S) {
    const u = (t + 6) % 60, ease = (a) => Math.max(0, Math.min(1, a));
    const down = u < 40 ? ease((u - 14) / 20) : 1 - ease((u - 46) / 12);
    const cx = -5, cy = 3, R = 12.5;
    S.cyl(cx, cy, 0, 26, R, R, bark, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x - cx, y - cy) > R - 2.6 ? metal : dark;
      if (z < 3.5 || z > 22.5) return band;
      const a = Math.atan2(y - cy, x - cx) * R, row = Math.floor(z / 2.6);
      const v = rnd(row * 13 + Math.floor((a + row * 5) / 6));
      return Math.floor(z) % 3 === 0 && v > 0.62 ? barkD : Math.floor(z) % 3 === 1 && v < 0.2 ? barkL : bark;
    });
    for (let i = 0; i < 46; i++) {
      const a = rnd(i + 5) * TAU, d = Math.sqrt(rnd(i + 25)) * (R - 3.4);
      S.ell(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 26, 2, 1.3, 1.1, leaf[i % 3]);
    }
    // 浮いた内蓋
    const lz = 40 - down * 13;
    S.cyl(cx, cy, lz, lz + 5, R - 2.4, R - 2.4, metal, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.hypot(x - cx, y - cy) - 8) < 0.6 ? band : metal));
    S.cyl(cx, cy, lz + 5, lz + 8, 3.4, 3, band);
    // 竹の匙と茶葉
    const sx = 11, sy = 7;
    S.cyl(sx, sy, 0, 4.5, 6, 8.6, bamboo, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - sx, y - sy) < 6.6 ? bambooD : bamboo));
    for (let i = 0; i < 24; i++) {
      const a = rnd(i) * TAU, d = Math.sqrt(rnd(i + 60)) * 5.2;
      S.ell(sx + Math.cos(a) * d, sy + Math.sin(a) * d, 4.6 + (5.2 - d) * 0.6, 1.9, 1.2, 1.1, leaf[i % 3]);
    }
    S.rod([sx + 1, sy - 6, 3], [sx + 3.5, sy - 18, 6.5], 2.4, 2, bamboo);
    S.rod([sx + 2.2, sy - 11.5, 4.6], [sx + 2.6, sy - 13.4, 5.2], 2.7, 2.7, bambooD);
    if (down > 0.98) {
      S.line([cx - 14, cy + 6, 31], [cx - 18, cy + 8, 32], C("#f0a020"), 30);
      S.line([cx + 9, cy - 10, 31], [cx + 12, cy - 14, 34], C("#f0a020"), 30);
    } else if (u % 12 < 6) S.spark([cx + 14, cy - 10, lz + 6], 2, WHITE, C("#ffe478"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tea_canister_chazutsu_iso;
}
]);
