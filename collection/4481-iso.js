window.pixelBatch("4481-iso",[
function(){
const ball_pit_iso = (() => {
  // ボールプール　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 58;
  const tub = ramp("#5fc3e8"), inner = ramp("#2a6c94"), white = flat("#ffffff");
  const balls = ["#e32f3c", "#ffcc32", "#32b852", "#2f70e0"].map(h => ramp(h, 0.45));
  const heap = [];
  for (let row = -4; row <= 4; row++) {
    for (let c = -4; c <= 4; c++) {
      const x = c * 4.9 + (row % 2) * 2.4, y = row * 4.6;
      const r = Math.hypot(x, y);
      if (r < 18.5) heap.push([x, y, 11 + (1 - r / 19) * 3.5 + rnd(heap.length) * 1.6, ((heap.length * 3 + row + 8) % 4)]);
    }
  }

  function build(t, S) {
    S.cyl(0, 0, 0, 11, 22.5, 23.5, tub, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return inner;
      const a = Math.atan2(y, x) / TAU * 16;
      return Math.hypot((a - Math.floor(a) - 0.5) * 8.6, z - 5.5) < 2.1 ? white : tub;
    });
    heap.forEach(([x, y, z, k], n) => S.ell(x, y, z + 1.4 * Math.sin(TAU * t / 15 + n * 2.1), 3.2, 3.2, 3.2, balls[k]));
    for (let i = 0; i < 48; i++) {
      const a = i * TAU / 48;
      S.ell(Math.cos(a) * 22, Math.sin(a) * 22, 12.5, 2.4, 2.4, 2.2, tub);
    }
    // 噴き上がる球
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 7) % 30) / 30;
      const a = i * 2.4, r = (4 + (i % 4) * 3.4) * (0.45 + p * 0.55);
      if (p > 0.06 && p < 0.94) S.ell(Math.cos(a) * r, Math.sin(a) * r, 14 + Math.sin(p * Math.PI) * (20 + rnd(i) * 10), 3.4, 3.4, 3.4, balls[i % 4]);
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ball_pit_iso;
},
function(){
const floating_balloons_sky_iso = (() => {
  // 気球舞う朝空　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 53;
  const skies = ["#ffdcc4", "#ffc9d6", "#fbdfe8", "#dcebfb", "#bfe4ff", "#9fd2fa"];
  const skyL = skies.map(h => flat(h)), skyD = ["#efc4b4", "#eeb0c4", "#e4c8da", "#c4d6f2", "#a8cff4", "#88bcee"].map(h => flat(h));
  const cloud = flat("#ffffff"), cloud2 = flat("#e4dcf4"), soil = ramp("#a8724a"), grass = ramp("#70bc5a", 0.4), hill = ramp("#3fa04c"), leaf = ramp("#267a3a");
  const basket = ramp("#b86c30"), rope = C("#6a3a24");
  const sets = [["#ee3f4c", "#fff0c8"], ["#ffcc32", "#f4f0ff"], ["#38c070", "#ffd84a"], ["#7c54e0", "#6fd0ee"]].map(p => p.map(h => ramp(h, 0.36)));
  const H = 29;

  function sky(tones, side) {
    return (x, y, z, nx, ny, nz) => {
      if (z < 0) return soil;
      if (nz > 0.5) return skyL[5];
      const u = side ? y : x;
      for (const [cu, cz, sp] of [[2, 22, 1], [22, 11, 1], [15, 26, 1]]) {
        const a = ((u - (cu + side * 17) - t0 * sp * 0.5) % 32 + 48) % 32 - 16;
        if ((a / 6) ** 2 + ((z - cz) / 2.2) ** 2 < 1 || ((a - 1) / 3) ** 2 + ((z - cz - 1.8) / 2.4) ** 2 < 1) return z < cz - 0.5 ? cloud2 : cloud;
      }
      return tones[Math.max(0, Math.min(5, Math.floor(z / H * 6 + ((Math.round(u) + Math.round(z)) % 2 ? 0.18 : -0.18))))];
    };
  }
  let t0 = 0;

  function build(t, S) {
    t0 = t * 64 / 60;
    S.box(-18, -16, -18, 16, -5, H, skyD[2], sky(skyD, 1));
    S.box(-16, 16, -18, -16, -5, H, skyL[2], sky(skyL, 0));
    S.box(-16, 16, -16, 16, -5, 0, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > -1.4 ? grass : soil));
    S.ell(-9, -9, -1, 9, 9, 8, grass);
    S.ell(4, -12, -1, 9, 6, 6, hill);
    S.ell(-12, 5, -1, 6, 9, 6, hill);
    for (const [x, y] of [[9, 9], [12, 0], [1, 12], [-6, 13]]) { S.cyl(x, y, 0, 2, 0.8, 0.8, basket); S.ell(x, y, 4.5, 2.6, 2.6, 3.2, leaf); }
    const balloon = (x, y, z, r, m) => {
      const stripe = (lx, ly) => m[((Math.floor((Math.atan2(ly - y, lx - x) / TAU + 1) * 10)) % 2)];
      S.ell(x, y, z, r, r, r * 1.05, m[0], stripe);
      S.cyl(x, y, z - r * 1.4, z - r * 0.55, r * 0.28, r * 0.86, m[0], stripe);
      const b = z - r * 1.4 - 3.6;
      S.box(x - r * 0.26, x + r * 0.26, y - r * 0.26, y + r * 0.26, b - 1, b + 1.4, basket);
      for (const s of [-1, 1]) S.line([x + s * r * 0.24, y - s * r * 0.24, b + 1], [x + s * r * 0.24, y - s * r * 0.24, z - r * 1.3], rope, 3);
    };
    const bob = (ph, amp) => amp * Math.sin(TAU * t / 60 + ph);
    balloon(1, -1, 22 + bob(0, 3), 8, sets[0]);
    balloon(-8, 8, 16 + bob(4, 3), 4.6, sets[2]);
    balloon(9, -8, 25 + bob(2, 2.4), 4.6, sets[1]);
    balloon(10, 2, 14 + bob(3.6, 2), 3.2, sets[3]);
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return floating_balloons_sky_iso;
},
function(){
const rainy_window_city_crossing_iso = (() => {
  // 雨の交差点夜景　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 51;
  const road = ramp("#262c50"), paint = ramp("#9aa4cc", 0.4), curb = ramp("#4a5078"), dark = flat("#141830");
  const towers = ["#323a70", "#2e3363", "#3c427c", "#2a3060"].map(h => ramp(h, 0.4));
  const lit = flat("#ffd66a"), cyan = flat("#74e0ff"), off = flat("#171a3a"), neon = flat("#ff5a94"), neon2 = flat("#ffd0e0"), sign = flat("#8ff0ff");
  const coats = [ramp("#454a78"), ramp("#5a4a7c")], skin = ramp("#d8a890"), umbA = ramp("#e32f4c"), umbB = ramp("#2f88e0"), pole = ramp("#7a82a8");

  function build(t, S) {
    const blink = Math.floor(t / 15) % 2;
    // 濡れた路面と反射光
    const lights = [[-9, 2, "#ff4a5a"], [-2, -8, "#ffc84a"], [7, -6, "#ff5a94"], [-8, 11, "#46d8ff"], [12, 6, "#3a9cff"]].map(l => [l[0], l[1], flat(l[2])]);
    S.box(-16, 16, -16, 16, -4, 0, road, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > -1.4 ? curb : road;
      for (const [lx, ly, m] of lights) {
        const d = ((x - lx) + (y - ly)) * 0.5, s = x - lx - (y - ly) + Math.sin(d * 1.3 + TAU * t / 12 + lx) * 1.4;
        if (Math.abs(s) < 2 && d > -2 && d < 9 && (Math.floor(d) % 3 + 3) % 3 !== 0) return m;
      }
      if (x > 1 && x < 15 && y > -14 && y < 16 && ((y + 40) % 6) < 3) return paint;
      return road;
    });
    // 奥のビル群
    const tower = (x0, x1, y0, y1, h, k) => S.box(x0, x1, y0, y1, 0, h, towers[k], (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return curb;
      const u = nx > 0.5 ? y - y0 : x - x0;
      const i = Math.floor(u / 3.5), j = Math.floor((z - 2) / 4.5);
      if (u - i * 3.5 > 1 && u - i * 3.5 < 3 && z - 2 - j * 4.5 > 1.6 && j >= 0 && z < h - 2) {
        const v = rnd(i * 7 + j * 13 + k + (nx > 0.5 ? 5 : 0));
        return v > 0.62 ? lit : v > 0.45 ? cyan : off;
      }
      return towers[k];
    });
    tower(-16, -9, -16, -8, 27, 0);
    tower(-16, -10, -8, 1, 19, 1);
    tower(-16, -11, 1, 9, 24, 3);
    tower(-9, -1, -16, -10, 22, 2);
    tower(-1, 7, -16, -11, 30, 0);
    tower(7, 14, -16, -10, 17, 1);
    S.box(-11, -10, -6, 0, 10, 17, neon, (x, y, z) => (Math.abs(y + 3) < 1.6 && Math.abs(z - 13.5) < 2 ? (blink ? neon2 : neon) : neon));
    S.box(1, 4, -11, -10, 10, 22, cyan, (x, y, z) => (x > 1.8 && x < 3.2 && z > 12 && z < 20 ? (blink ? neon2 : sign) : cyan));
    // 信号機
    S.cyl(12.5, -8, 0, 18, 0.9, 0.9, pole);
    S.box(11, 14.5, -9, -6.6, 15, 23, dark);
    const red = Math.floor(t / 30) % 2 === 0;
    S.ell(12.8, -6.6, 21, 1.4, 0.8, 1.4, flat(red ? "#ff3f50" : "#5a2030"));
    S.ell(12.8, -6.6, 17.4, 1.4, 0.8, 1.4, flat(red ? "#1e4a54" : "#40f0d0"));
    // 傘の人影
    const person = (x, y, coat, umb, step) => {
      for (const s of [-1, 1]) S.cyl(x, y + s * 1.6, 0, 5 + (s === step ? 0.8 : 0), 1.1, 1.1, dark);
      S.cyl(x, y, 4, 12, 3.4, 2.4, coat);
      S.ell(x, y, 13.5, 2.4, 2.4, 2.4, skin);
      S.cyl(x, y + 2, 9, 19, 0.6, 0.6, pole);
      S.cyl(x, y + 1, 16.5, 20.5, 8, 0.8, umb, (lx, ly, lz) => ((Math.floor((Math.atan2(ly - y - 1, lx - x) / TAU + 1) * 8) % 2) ? umb : umb.map((c, i) => umb[Math.min(4, i + 1)])));
      S.cyl(x, y + 1, 20, 22.5, 0.7, 0.3, pole);
    };
    const walk = 3 * Math.sin(TAU * t / 60), step = Math.floor(t / 6) % 2 ? 1 : -1;
    person(5, -1 + walk, coats[0], umbA, step);
    person(8, 10 - walk, coats[1], umbB, -step);
    // 波紋と雨
    for (let i = 0; i < 4; i++) {
      const p = (t + i * 8) % 15, x = [-6, 13, -2, 2][i], y = [8, -3, 14, 5][i], r = 1 + p * 0.4;
      for (let a = 0; a < 24; a++) if (p < 12) S.dot([x + Math.cos(a / 24 * TAU) * r, y + Math.sin(a / 24 * TAU) * r, 0], C("#8fb4e8"), 0.6);
    }
    for (let i = 0; i < 30; i++) {
      const sx = Math.round((rnd(i + 50) - 0.5) * 48), top = -34 + ((rnd(i) * 56 + t * 4) % 56);
      const c = S.proj(0, 0, 0);
      for (let k = 0; k < 3; k++) {
        const x = sx - Math.floor(k / 2), y = Math.round(top) + k;
        if (Math.abs(x) * 0.5 + Math.abs(y + 5) < 27) S.scr(c[0] + x, c[1] + y, C(k === 2 ? "#cfe4ff" : "#7f9ad0"));
      }
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rainy_window_city_crossing_iso;
},
function(){
const moon_pampas_field_iso = (() => {
  // 名月とすすき野　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 51;
  const skyA = ["#3a4288", "#293070", "#1d2158", "#141640"].map(h => flat(h)), skyB = ["#32397a", "#232962", "#181c4c", "#101236"].map(h => flat(h));
  const soil = ramp("#3a3050"), ground = flat("#1a2440"), ground2 = flat("#2c3a50");
  const hill = ["#20244e", "#20244e", "#2a3064", "#383e7a", "#4a5090"].map(C);
  const moon = [C("#f0a828"), C("#f6c440"), C("#ffd646"), C("#ffec7a"), C("#fffbd0")];
  const cloudA = flat("#b4a8d0"), cloudB = flat("#7a74b0"), white = flat("#ffffff");
  const plume = [C("#ffffff"), C("#dcdcf0"), C("#9c9cc0")];
  const H = 27;
  const wall = (tones, side) => (x, y, z, nx, ny, nz) => {
    if (z < 0) return soil;
    if (nz > 0.5) return skyA[0];
    const u = Math.round(side ? y : x);
    return tones[Math.max(0, Math.min(3, Math.floor(z / H * 4 + ((u + Math.round(z)) % 2 ? 0.2 : -0.2))))];
  };
  const stems = [];
  [[-4, [-20, -12, -4, 4, 12, 20]], [9, [-17, -8, 1, 10, 18]], [21, [-10, 0, 9]]].forEach(([v, us], row) => us.forEach((u, i) => {
    stems.push([(v + u) / 2 + rnd(i + row * 7), (v - u) / 2 - rnd(i + row * 7), 9 + rnd(i * 3 + row) * 5]);
  }));
  function build(t, S) {
    S.box(-17, -15, -17, 17, -5, H, skyB[2], wall(skyB, 1));
    S.box(-15, 17, -17, -15, -5, H, skyA[2], wall(skyA, 0));
    S.box(-15, 17, -15, 17, -5, 0, ground, (x, y, z, nx, ny, nz) => (nz < 0.5 ? soil : ((Math.round(x) * 3 + Math.round(y)) % 7 + 7) % 7 === 0 ? ground2 : ground));
    // 星
    for (let i = 0; i < 16; i++) {
      const u = -13 + rnd(i) * 28, z = 13 + rnd(i + 30) * 12, on = (t + i * 5) % 20 < 10;
      S.dot(i % 2 ? [u, -15, z] : [-15, u, z], C(on ? "#ffffff" : "#8c92d0"), 0.5);
    }
    // 月
    const m = S.proj(-9, -9, 21);
    for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) {
      const d = Math.hypot(x, y);
      if (d > 11.4) continue;
      const l = x * 0.6 + y * 0.8;
      let c = d > 10 && l > 3 ? 0 : l < -6 ? 4 : l < 3 ? 3 : 2;
      for (const [cx, cy, rx, ry] of [[-4, -3, 2.6, 1.8], [4, 3, 3.4, 2.6], [-2, 6, 1.8, 1.4], [5, -5, 1.8, 1.4]]) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) c = 1;
      const wx = -8 + x * 0.5, wy = -8 - x * 0.5;
      S.vox([wx, wy, 20 - y], moon[c], C("#8a6a30"));
    }
    // 山影
    S.cyl(-13, 2, 0, 11, 8, 0.5, hill);
    S.cyl(-14, 11, 0, 8, 6, 0.5, hill);
    S.cyl(2, -13, 0, 10, 7.5, 0.5, hill);
    S.cyl(12, -14, 0, 7, 5.5, 0.5, hill);
    // 月を横切る雲
    const c = ((t + 14) % 60) / 60 * 34 - 17;
    for (const [o, dz, r, h] of [[0, 0, 5.5, 1.8], [5, 1.4, 3.6, 1.6], [-5.5, -0.8, 3.8, 1.4]]) {
      const u = c + o;
      if (Math.abs(u) < 15) S.ell(-6 + u * 0.6, -6 - u * 0.6, 19 + dz, r * 0.75, r * 0.75, h, cloudB, (x, y, z, nx, ny, nz) => (nz > 0.25 ? cloudA : cloudB));
    }
    // すすき（波のように揺れる）
    stems.forEach(([x, y, h], i) => {
      const sw = 2.8 * Math.sin(TAU * t / 30 - (x - y) * 0.16);
      const tip = [x + sw * 0.6, y - sw * 0.6, h];
      S.line([x, y, 0], [x + sw * 0.2, y - sw * 0.2, h * 0.55], C(i % 2 ? "#8a8a70" : "#b0a878"), 1);
      S.line([x + sw * 0.2, y - sw * 0.2, h * 0.55], tip, C(i % 2 ? "#8a8a70" : "#b0a878"), 1);
      for (let k = 0; k < 7; k++) {
        const p = [tip[0] + k * 0.45 + sw * k * 0.05, tip[1] - k * 0.45 - sw * k * 0.05, h + 2.4 - k * k * 0.14];
        S.vox(p, plume[0], C("#54547c"), i + 2);
        if (k > 0 && k < 6) S.vox([p[0], p[1], p[2] - 1], plume[k > 3 ? 2 : 1], C("#54547c"), i + 2);
        if (k > 1 && k < 5) S.vox([p[0], p[1], p[2] - 2], plume[2], C("#54547c"), i + 2);
      }
    });
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return moon_pampas_field_iso;
},
function(){
const speed_arrow_floor_iso = (() => {
  // 加速の矢印床　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 44;
  const metal = ramp("#47455f"), plate = ramp("#35334a"), base = ramp("#232033"), bolt = ramp("#c8cce4");
  const lit = [ramp("#c8ff3a", 0.4), ramp("#7ccc22", 0.45), ramp("#3c7a22", 0.45)];
  const on = flat("#d8ff5a"), off = flat("#3c6a28");

  function build(t, S) {
    S.box(-13, 13, -20, 20, 0, 5, base, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) > 11 || Math.abs(y) > 18 ? metal : plate;
      if (z > 1.2 && z < 3.6) {
        const u = nx > 0.5 ? y : x, k = Math.floor((u + 40) / 7);
        if ((u + 40) % 7 > 2.5) return (((Math.floor(t / 5) + k) % 4) + 4) % 4 === 0 ? on : off;
      }
      return base;
    });
    for (const x of [-11, 11]) for (const y of [-18, 18]) S.cyl(x, y, 5, 6.5, 1.6, 1.4, bolt);
    const phase = Math.floor(t / 5) % 4;
    [11, 0, -11].forEach((c, i) => {
      const m = phase === i ? lit[0] : (phase + 3) % 4 === i ? lit[1] : lit[2];
      const h = phase === i ? 7.8 : 6.6;
      S.vpr(5, h, [[0, c - 5.5], [9.5, c + 4], [-9.5, c + 4]], m);
      if (phase === i) for (let k = -8; k <= 8; k += 4) S.dot([k, c + 5.5, 5], C("#8ae030"), 0.6);
    });
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 10) % 20) / 20, x = (i % 2 ? 1 : -1) * (6 + rnd(i) * 5), y = 16 - p * 30, z = 10 + rnd(i + 5) * 5;
      S.line([x, y, z], [x, y + 4, z], C(p < 0.5 ? "#c8ff3a" : "#7ccc22"), 3);
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return speed_arrow_floor_iso;
},
function(){
const karst_pinnacles_iso = (() => {
  // 石灰岩の尖塔群　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 53;
  const soil = ramp("#8c6c60"), grass = ramp("#62bc50"), grass2 = ramp("#3c9444"), rock = ramp("#aab0c4", 0.6), rock2 = ramp("#8c92ae", 0.6), bush = ramp("#359040");
  const dim = (r) => [r[0], r[0], r[1], r[2], r[3]];
  const spikes = [[-12, -12, 5.5, 30], [1, -13, 5, 36], [-13, 2, 5, 27], [-3, -2, 7, 46], [11, -8, 4.6, 24], [-9, 12, 4.6, 22], [8, 4, 5.4, 31], [2, 13, 4.2, 18], [14, 13, 3.6, 13], [15, 2, 3.2, 15]];

  function build(t, S) {
    const sweep = -44 + t * 1.7;
    const shadow = (x, y) => { const d = x - y * 0.6 - sweep; return d > 0 && d < 15; };
    const s = (r) => (x, y) => (shadow(x, y) ? dim(r) : r);
    S.cyl(0, 0, -7, -1, 19, 23, soil, (x, y, z) => ((Math.round(z) + Math.round((x - y) / 5)) % 3 === 0 ? dim(soil) : soil));
    S.cyl(0, 0, -1, 2, 23, 22, grass, (x, y, z, nx, ny, nz) => {
      const m = nz > 0.5 && rnd(Math.round(x / 2) * 17 + Math.round(y / 2)) > 0.66 ? grass2 : grass;
      return shadow(x, y) ? dim(m) : m;
    });
    const step = Math.floor(t / 4) % 15;
    spikes.forEach(([x, y, w, h], i) => {
      const cut = h * 0.52, w2 = w * 0.56;
      const ring = (r, a0) => [0, 1, 2, 3, 4, 5].map(k => [x + Math.cos(k * TAU / 6 + a0) * r, y + Math.sin(k * TAU / 6 + a0) * r]);
      const m = step === i ? rock.map((c, j) => rock[Math.min(4, j + 1)]) : rock;
      pyramid(ring(w, i), 2, [x + 1, y - 1, cut + h * 0.16], s(m));
      pyramid(ring(w2, i + 0.6), cut * 0.55, [x, y, h], s(i % 2 ? m : step === i ? m : rock2));
      pyramid(ring(w2 * 0.8, i + 1.4), 2, [x + w * 0.75, y + w * 0.2, h * 0.42], s(m));
    });
    spikes.forEach(([x, y, w], i) => {
      for (const [a, b] of [[w * 0.9, 0.5], [0.3, w * 0.9]]) S.ell(x + a, y + b, 2.6, 2.4, 2.4, 2, bush, s(bush));
    });
  }
  // 頂点へ向かって細くなる多角すい
  function pyramid(base, z0, apex, pat) {
    const pl = [0, 0, -1, -z0];
    const cx = base.reduce((a, p) => a + p[0], 0) / base.length, cy = base.reduce((a, p) => a + p[1], 0) / base.length;
    for (let i = 0; i < base.length; i++) {
      const p = base[i], q = base[(i + 1) % base.length];
      const u = [q[0] - p[0], q[1] - p[1], 0], v = [apex[0] - p[0], apex[1] - p[1], apex[2] - z0];
      let n = [u[1] * v[2], -u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]), sg = n[0] * (p[0] - cx) + n[1] * (p[1] - cy) < 0 ? -1 : 1;
      n = [sg * n[0] / l, sg * n[1] / l, sg * n[2] / l];
      pl.push(n[0], n[1], n[2], n[0] * p[0] + n[1] * p[1] + n[2] * z0);
    }
    const r = Math.max(...base.map(p => Math.hypot(p[0] - cx, p[1] - cy), 0));
    add(0, { pl, c: [cx, cy, (z0 + apex[2]) / 2], r: Math.hypot(r + Math.hypot(apex[0] - cx, apex[1] - cy), (apex[2] - z0) / 2), mat: rock, pat });
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return karst_pinnacles_iso;
},
function(){
const bouncy_mushroom_pad_iso = (() => {
  // 跳ねるキノコ足場　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 60;
  const cap = ramp("#6a58dc"), spot = ramp("#f4f4ff", 0.34), gill = ramp("#c8a8d0", 0.4), gill2 = ramp("#8a66a4", 0.4), stem = ramp("#f0dcc8", 0.34);
  const grass = ramp("#3c9444"), dark = flat("#251728"), cheek = flat("#ff9c9c"), mouth = flat("#8a3044");
  const spots = [[0.6, 1.25, 0.3], [0.2, 0.55, 0.27], [1.35, 0.5, 0.28], [2.4, 0.75, 0.24], [-0.7, 0.7, 0.25], [3.9, 0.9, 0.3], [1.0, 0.12, 0.17], [-0.2, 0.1, 0.15], [1.9, 0.14, 0.17], [-1.5, 0.25, 0.2]]
    .map(([a, e, r]) => [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e), r]);

  function build(t, S) {
    const q = (t % 30) / 30;
    const sq = q < 0.3 ? Math.sin(q / 0.3 * Math.PI) : -0.45 * Math.sin((q - 0.3) / 0.7 * TAU) * (1 - (q - 0.3) / 0.7);
    const base = 21 - sq * 6, R = 22 + sq * 2.4, H = 18 - sq * 6;
    S.cyl(0, 0, -2, 1, 15, 14, grass);
    for (const [x, y] of [[11, 4], [3, 12], [-11, 7], [9, -10]]) S.ell(x, y, 2, 2.2, 2.2, 2.6, grass);
    S.cyl(0, 0, 1, base * 0.55, 10.5 + sq * 2, 8.6 + sq * 2, stem);
    S.cyl(0, 0, base * 0.55, base, 8.6 + sq * 2, 9, stem);
    S.cyl(0, 0, base - 1.5, base + 1, R - 4, R - 1, gill, (x, y) => ((Math.floor((Math.atan2(y, x) / TAU + 1) * 36) % 2) ? gill : gill2));
    S.ell(0, 0, base + 1, R, R, H, cap, (x, y, z) => {
      if (z < base + 0.6) return null;
      const u = [x / R, y / R, (z - base - 1) / H];
      for (const s of spots) if (Math.hypot(u[0] - s[0], u[1] - s[1], u[2] - s[2]) < s[3]) return spot;
      return cap;
    });
    // 柄の顔
    const fz = base * 0.46;
    const at = (a, z) => { const r = 10.2 + sq * 2 - z / base * 1.4; return [Math.cos(a) * r, Math.sin(a) * r, z]; };
    for (const a of [0.45, 1.15]) {
      if (sq > 0.55) { for (let k = -1; k <= 1; k++) S.dot(at(a + k * 0.11, fz + 1 + Math.abs(k)), dark[0], 2); }
      else { const p = at(a, fz + 2); S.ell(p[0], p[1], p[2], 1.3, 1.3, 2, dark); S.dot([p[0], p[1], p[2] + 1], WHITE, 3); }
    }
    for (const a of [0.14, 1.46]) { const p = at(a, fz - 1); S.ell(p[0], p[1], p[2], 1.4, 1.4, 1, cheek); }
    const m = at(0.8, fz - 1.5);
    S.ell(m[0], m[1], m[2], 1.3, 1.3, 1, mouth);
    // 胞子の光
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 13) % 30) / 30, a = i * 2.4, r = 9 + rnd(i) * 13;
      if (p < 0.8) S.spark([Math.cos(a) * r, Math.sin(a) * r, 36 + p * 14 - r * 0.3], p > 0.2 && p < 0.5 ? 2 : 1, WHITE, C(i % 2 ? "#5ce8d8" : "#c89cff"));
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bouncy_mushroom_pad_iso;
},
function(){
const business_card_holder_iso = (() => {
  // 名刺入れ　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 37, OY = 60;
  const navy = ramp("#2c3c8c"), navyIn = ramp("#4a5ca0"), stitch = flat("#8294e0"), paper = ramp("#eeeef8", 0.36), edge = ramp("#c4c8e0", 0.36), gold = ramp("#e0a828");

  function build(t, S) {
    const u = (t + 24) % 60, ease = (a) => Math.max(0, Math.min(1, a));
    const open = u < 50 ? ease(u / 10) : 1 - ease((u - 50) / 9);
    const rise = u < 30 ? ease((u - 12) / 10) : 1 - ease((u - 40) / 8);
    // 背の板とマチ
    S.box(-20, 20, -8, -4, 0, 22, navy, (x, y, z, nx, ny) => (ny > 0.5 ? navyIn : navy));
    S.box(-20, 20, -4, 4, 0, 4, navy);
    for (const x of [-20, 18]) S.box(x, x + 2, -4, 4, 4, 13, navy);
    // 札の束（1枚がせり出す）
    S.box(-17, 17, -3.6, -1.8, 4, 24, paper, (x, y, z, nx) => (nx > 0.5 ? edge : paper));
    S.box(-16, 16, -1, 0.8, 4, 23 + rise * 14, paper);
    S.box(-17, 17, 1.6, 3.2, 4, 21, edge);
    // 手前の胴
    S.box(-20, 20, 4, 8, 0, 17, navy, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) < 6 ? paper : navy;
      if (ny > 0.5) {
        if (z > 13 && Math.abs(x) < 7 - (16 - z) * 0.9) return paper;
        const rim = (Math.abs(Math.abs(x) - 17) < 0.7 && z > 2.5 && z < 14.5) || (Math.abs(z - 3) < 0.7 && Math.abs(x) < 17);
        if (rim && Math.floor((x + z + 60) / 2) % 2) return stitch;
      }
      return navy;
    });
    S.ell(12, 8, 8, 2.6, 1.2, 2.6, gold);
    // 開く蓋（奥の上端が軸）
    const a = 0.02 + open * 1.85;
    S.xf(Rx(a), [0, -8, 22]);
    S.box(-20, 20, -8, 9, 22, 24.5, navy, (x, y, z, nx, ny, nz) => (nz < -0.5 ? navyIn : nz > 0.5 && (Math.abs(x) > 17 && Math.abs(x) < 18.5) && Math.floor(y + 20) % 3 ? stitch : navy));
    S.box(-4, 4, 6, 9, 17, 22, navy, (x, y, z) => (z < 20 && Math.abs(x) < 2 ? gold : navy));
    S.xf(null);
    if (rise > 0.95 && u % 10 < 6) S.spark([17, 0, 38], 2, WHITE, C("#ffd858"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return business_card_holder_iso;
},
function(){
const awl_tool_stationery_iso = (() => {
  // 千枚通し　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 59;
  const paper = ramp("#e8e4ee", 0.36), top = ramp("#f8f4ea", 0.3), seam = ramp("#a8a0b8", 0.4), silver = ramp("#a9b4cc"), gold = ramp("#e0a828");
  const wood = ramp("#c46a2e"), grain = ramp("#8a3c20"), red = ramp("#e32f3c"), hole = flat("#3a2c48"), ringC = flat("#8c8098");

  function build(t, S) {
    const u = t % 30;
    const down = u < 5 ? u / 5 : u < 12 ? 1 : u < 17 ? 1 - (u - 12) / 5 : 0;
    for (let i = 0; i < 4; i++) {
      const o = (i % 2) * 0.9;
      S.box(-18 + o, 16 + o, -14 - o, 16 - o, i * 2.6, i * 2.6 + 2.6, paper, (x, y, z, nx, ny, nz) => (z < i * 2.6 + 0.8 && nz < 0.5 ? seam : i === 3 && nz > 0.5 ? top : paper));
    }
    const h = 10.4, hx = -2, hy = 4;
    if (u >= 12 || u < 2) {
      S.ell(hx, hy, h, 2.6, 2.6, 0.7, ringC);
      S.ell(hx, hy, h + 0.4, 1.4, 1.4, 0.7, hole);
    }
    const d = [0.4, -0.52, 0.756], lift = (1 - down) * 10;
    const at = (k) => [hx + d[0] * k, hy + d[1] * k, h + lift + d[2] * k];
    S.rod(at(0), at(16), 0.5, 1.8, silver);
    S.rod(at(15), at(20), 2.8, 3.2, gold);
    S.rod(at(20), at(27), 2.8, 5, wood);
    S.rod(at(27), at(33), 5, 5.8, wood, (x, y) => (Math.abs(Math.atan2(y, x) * 3 % 2) < 0.35 ? grain : wood));
    const e = at(33.5);
    S.ell(e[0], e[1], e[2], 5.8, 5.8, 5.8, wood);
    // 保護の赤い帽子
    S.rod([11, 0, h + 3], [11, 14, h + 3], 3.6, 2, red);
    S.rod([11, -0.8, h + 3], [11, 1, h + 3], 4.2, 4.2, red);
    if (u >= 14 && u < 26) S.spark([hx - 1, hy + 2, h + 2], u < 21 ? 2 : 1, WHITE, C("#ffd040"));
    if (u >= 5 && u < 9) for (const [a, b] of [[-9, 3], [3, 10], [-7, -7]]) S.line([hx + a * 0.6, hy + b * 0.6, h], [hx + a, hy + b, h], C("#f0a020"), 2);
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return awl_tool_stationery_iso;
},
function(){
const charango_iso = (() => {
  // チャランゴ　12fps・60コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 68;
  const wood = ramp("#c06c28"), face = ramp("#f0bc6a", 0.36), trim = ramp("#8a4a2c"), neck = ramp("#6a3420"), black = flat("#2a1420");
  const fret = flat("#d8c8b0"), peg = ramp("#e8ecf8", 0.4), teal = flat("#1f8a8a"), rose = flat("#e84a6a");
  const bands = ["#e82c54", "#ffcc30", "#24b0a0", "#7a48d0", "#f47a24"].map(h => ramp(h, 0.4)), cream = ramp("#fff8e0", 0.3);

  function build(t, S) {
    S.xf(Ry(0.42), [0, 0, 20]);
    const disc = (z, r, y0, y1, m) => S.rod([0, y0, z], [0, y1, z], r, r, m);
    disc(11, 12, -5, 4, wood); disc(21, 8.5, -5, 4, wood);
    disc(11, 10.2, 3, 5, face); disc(21, 6.8, 3, 5, face);
    disc(18, 5, 4, 5.6, teal); disc(18, 4, 4, 5.9, rose); disc(18, 3, 4, 6.2, black);
    S.box(-6, 6, 4.5, 7, 6, 9, neck);
    S.box(-2.8, 2.8, 1, 6, 26, 57, neck);
    for (let z = 33; z < 56; z += 4) S.box(-2.8, 2.8, 6, 6.6, z, z + 0.8, fret);
    S.ypr(1, 5.5, [[-3.2, 56], [3.2, 56], [5.4, 67], [-5.4, 67]], wood);
    for (const z of [58, 61.5, 65]) for (const s of [-1, 1]) S.ell(s * (6 + (z - 58) * 0.22), 3, z, 1.8, 1.8, 1.8, peg);
    const amp = [1.6, 1.2, 0.7, 0.35][Math.floor((t % 20) / 5)];
    for (let k = -1; k <= 1; k++) {
      let prev = null;
      for (let z = 8; z <= 62; z += 2) {
        const w = z < 30 ? Math.sin((z - 8) / 22 * Math.PI) * amp * Math.sin(TAU * t / 4 + k) : 0;
        const p = [k * 1.7 + w, 7.4, z];
        if (prev) S.line(prev, p, C(k ? "#8a6450" : "#fff8e0"), 1);
        prev = p;
      }
    }
    // 刺繍の色帯
    const h = [5, 4, 62];
    S.xf(null);
    const a = 0.42, hw = [Math.cos(a) * h[0] + Math.sin(a) * (h[2] - 20), h[1], 20 - Math.sin(a) * h[0] + Math.cos(a) * (h[2] - 20)];
    for (let k = 0; k < 27; k++) {
      const q = k / 26, sway = Math.sin(q * 5 - TAU * t / 20) * 2.6 * q;
      for (let w = -2; w <= 2; w++) {
        const m = w === 0 && k % 2 ? cream : bands[Math.floor(k / 3) % 5];
        S.vox([hw[0] + 3 + q * 5 + sway + w * 0.8, hw[1] + 3 - w * 0.8, hw[2] - k * 1.2], m[w > 0 ? 1 : 2], C("#3a1428"), 3);
      }
    }
    if (t % 20 < 10) for (const [x, z] of [[-18, 16], [-19, 24]]) S.line([x - (t % 20) * 0.3, 6, z], [x - 3 - (t % 20) * 0.3, 6, z + 3], C("#f0a020"), 30);
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return charango_iso;
}
]);
