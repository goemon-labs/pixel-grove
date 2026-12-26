window.pixelBatch("5931-iso",[
function(){
const ship_chest_iso = (() => {
  // 船乗りの鉄金具箪笥　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 59, K = 0.958;
const wood = ramp("#a35a2c"), grain = ramp("#74391f"), iron = ramp("#4e536e"), iron2 = ramp("#34354a"), rivet = flat("#c8d0e0"), brass = ramp("#e9a92a"), dark = flat("#1a0e18"), coin = ramp("#ffc234", 0.4), white = flat("#ffffff"), gl = flat("#ffe06a");

function build(t, u, ph) {
  const open = u < 0.35 ? 0 : u < 0.55 ? ease((u - 0.35) / 0.2) : u < 0.82 ? 1 : 1 - ease((u - 0.82) / 0.16);
  const spin = ease(u / 0.33) * Math.PI;
  for (const x of [-16, 16]) for (const y of [-8, 8]) S.box(x, y, 2.5, 4, 4, 2.5, iron2);
  S.box(0, 0, 22, 20, 12, 18, wood, (x, y, z, nx, ny, nz) => {
    const a = nx > 0.5 ? y : x, w = nx > 0.5 ? 12 : 20, h = nz > 0.5 ? y : z;
    const ea = w - Math.abs(a), eh = nz > 0.5 ? 12 - Math.abs(y) : Math.min(z - 4, 40 - z);
    if ((ea < 5.5 && eh < 5.5) || ea < 1.6 || eh < 1.6) {
      return Math.abs(((a + 40) % 3.6) - 1.8) < 0.6 && Math.abs(((h + 40) % 3.6) - 1.8) < 0.7 ? rivet : iron;
    }
    if (nz > 0.5) return Math.abs(y % 6) < 0.8 ? grain : wood;
    if (ny > 0.5) {
      if (z > 30.5 && z < 33) return grain;
      if (z > 33 && Math.abs(x) < 8) return z > 37 ? iron : (Math.abs(x) < 4 && z > 34.5 && z < 36.5 ? brass : wood);
      // 丸い錠前
      const dx = x + 8, dz = z - 18, d = Math.hypot(dx, dz);
      if (d < 3) return Math.abs(dx) < 0.8 && Math.abs(dz) < 2 ? dark : brass;
      if (d < 7) {
        for (let k = 0; k < 4; k++) {
          const g = spin + k * Math.PI / 4;
          if (Math.abs(dx * Math.sin(g) - dz * Math.cos(g)) < 0.75) return k === 0 ? brass : rivet;
        }
        return iron2;
      }
      if (d < 9.2) return iron;
      // 小扉の中
      if (x > 3 && x < 16 && z > 9 && z < 29) {
        if (open <= 0) return dark;
        if (Math.abs(z - 18) < 0.8) return grain;
        const c = (p, q, r) => Math.hypot(x - p, z - q) < r;
        if (c(6, 11, 3) || c(10, 12, 3.4) || c(14, 11, 3) || c(12, 20.5, 2.8) || c(7.5, 20, 2) || z < 11) return coin;
        return grain;
      }
      if (x > 1.6 && x < 17.4 && z > 7.6 && z < 30.4) return iron;
    }
    return Math.abs(((z + 1) % 7) - 3.5) < 0.5 && Math.sin(a * 0.45 + z) > 0.2 ? grain : wood;
  });
  // 小扉
  S.group(Rz(-open * 1.75), [16, 12.8, 19], null, () => {
    S.box(9.5, 12.8, 19, 6.5, 0.8, 10, wood, (x, y, z) => {
      if (Math.abs(z - 25) < 1.4 || Math.abs(z - 13) < 1.4) return Math.abs((x % 3.6) - 1.8) < 0.6 ? rivet : iron;
      if (Math.hypot(x - 6, z - 19) < 2) return Math.hypot(x - 6, z - 19) < 1 ? dark : brass;
      return x > 14 ? grain : wood;
    });
  });
  // 引き手の金具
  S.box(0, 12.6, 33.5, 0.1, 0.1, 0.1, iron);
  if (open > 0.6) {
    S.spark(8, 13, 22, t % 8 < 4 ? 2 : 3, white, gl);
    if (t % 12 < 6) S.spark(13, 13, 14, 1, white, gl);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ship_chest_iso;
},
function(){
const jelly_pouch_iso = (() => {
  // 飲むゼリーのパウチ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 65, K = 1;
const silver = ramp("#c3cbdc", 0.5), green = ramp("#35a552"), white = ramp("#f2f5fb", 0.45), fruit = ramp("#f98a2a", 0.4), leaf = ramp("#74d06a"), seal = ramp("#8f97b0"), spark = flat("#ffffff"), motion = flat("#2f83d8"), crease = flat("#6d7290");

function build(t, u, ph) {
  const sq = ease(Math.sin(ph) * 1.4), lip = sq * 4;
  const H = 40;
  const shape = z => {
    const k = z / H;
    let w = k > 0.86 ? 17 - (k - 0.86) / 0.14 * 7 : 16.5 - (k < 0.08 ? 1 : 0);
    let d = k < 0.1 ? 4 : k > 0.75 ? 7.5 - (k - 0.75) * 14 : 7.5;
    const p = Math.max(0, 1 - Math.abs(k - 0.48) / 0.3);
    return [w - sq * 5.5 * p, d - sq * 2.5 * p];
  };
  for (let z = 0; z < H; z += 4) {
    const [w, d] = shape(z + 2);
    S.prz(z + 1, z + 5, [[-w, -d * 0.2], [-w * 0.72, -d], [w * 0.72, -d], [w, -d * 0.2], [w, d * 0.2], [w * 0.72, d], [-w * 0.72, d], [-w, d * 0.2]], silver, (x, y, z2, nx, ny) => {
      if (ny > 0.5) {
        const a = x, r = 7.6 - sq * 1.6;
        if (Math.hypot(a, z2 - 19) < r) return Math.hypot(a + 2.6, z2 - 22) < 1.6 ? spark : fruit;
        if (((a - 3.6) * (a - 3.6)) / 16 + ((z2 - 27.8 - (a - 3.6) * 0.3) * (z2 - 27.8 - (a - 3.6) * 0.3)) / 3.4 < 1) return leaf;
        if (sq > 0.3 && z2 > 10 && z2 < 30 && Math.abs(Math.abs(a) - 10 + Math.abs(z2 - 19) * 0.3) < 0.6) return green;
      }
      if (z2 < 3) return Math.abs((x % 3) - 1.5) < 0.6 ? crease : seal;
      return z2 > 10 && z2 < 31 ? green : silver;
    });
  }
  S.cyl(0, 0, H, H + 3, 7, 7, white);
  S.cyl(0, 0, H + 3, H + 9, 5.2, 5.2, white, (x, y, z, nx, ny, nz) => nz < 0.5 && Math.abs((Math.atan2(y, x) * 5 + 20) % 2 - 1) < 0.35 ? seal : white);
  S.cyl(0, 0, H + 9, H + 10.4, 6, 6, white, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x, y) < 3 ? seal : white);
  if (lip > 0.3) {
    S.ell(0, 0, H + 10.4 + lip * 0.6, 2.8 + lip * 0.35, 2.8 + lip * 0.35, 1.4 + lip * 0.8, fruit);
    S.dot(-1.6, 1.6, H + 11.6 + lip * 1.1, spark, 1, true);
  }
  if (sq > 0.3) {
    for (const s of [-1, 1]) for (const dz of [-7, 0, 7]) {
      const x = s * (17 + (1 - sq) * 3);
      S.line([x, -x * 0.5, 19 + dz], [x + s * 3, -(x + s * 3) * 0.5, 19 + dz * 1.3], motion, true);
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return jelly_pouch_iso;
},
function(){
const sand_mill_toy_iso = (() => {
  // 砂で回る水車玩具　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 59, K = 0.945;
const wood = ramp("#cd8446"), dwood = ramp("#a35a2c"), red = ramp("#d02432"), sand = ramp("#e9b23c", 0.4), sand2 = ramp("#ffd458", 0.35), blue = ramp("#2f83d8"), sky = ramp("#5cc0f2"), gold = ramp("#e9a92a");

function build(t, u, ph) {
  // 台と受け皿
  S.box(0, 0, 2, 21.5, 10, 2, dwood);
  S.box(0, 0, 4.6, 17, 8, 0.8, wood);
  // 支柱と横木
  for (const x of [-20, 20]) {
    S.cyl(x, 0, 4, 42, 2.4, 2.4, wood);
    S.ell(x, 0, 43, 3.4, 3.4, 3, dwood);
  }
  S.box(0, -4.5, 36, 21, 1.6, 1.8, wood);
  // 漏斗
  S.cyl(-3, 0, 38, 41, 2.4, 2.4, red);
  S.cyl(-3, 0, 41, 48, 3, 10, red, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return red;
    const r = Math.hypot(x + 3, y);
    return r > 8 ? red : (Math.sin(x * 2.1 + y * 1.3) > 0.7 ? sand2 : sand);
  });
  S.box(-3, -5, 39, 2, 4, 1.4, dwood);
  // 水車（青い羽根）
  const cz = 21, cx = 3;
  S.rod([cx, -1, cz], [20, -1, cz], 1.4, 1.4, dwood);
  for (let k = 0; k < 6; k++) {
    S.group(Ry(u * TAU + k * TAU / 6), [cx, 0, cz], null, () => {
      S.box(cx + 4.5, 0, cz, 4.5, 1, 1.1, blue);
      S.box(cx + 9.4, 0, cz + 2, 1.1, 3, 3, k % 2 ? sky : blue);
    });
  }
  S.rod([cx, -2.6, cz], [cx, 2.6, cz], 4.6, 4.6, sky);
  S.rod([cx, 2.4, cz], [cx, 4, cz], 1.8, 1.8, gold);
  // 落ちる砂
  for (let z = 25; z < 38; z++) {
    const b = (z + t) % 4 < 2;
    S.dot(-3.5, 0.5, z, b ? sand2 : sand, 2);
  }
  for (const s of [-1, 1]) S.dot(-3 + s * (3 + t % 4), 0, 31 - t % 4, sand2);
  for (let k = 0; k < 7; k++) {
    const a = ((t * 2 + k * 7) % 24) / 24;
    S.dot(-7 - a * 6 + (k % 3), 4, 29 - a * a * 18, k % 2 ? sand : sand2, 1);
  }
  // 砂の山
  S.cyl(-9, 2, 5.4, 16, 8.4, 0.6, sand, (x, y) => (Math.round(x) * 7 + Math.round(y) * 3 + 91) % 13 === 0 ? sand2 : sand);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sand_mill_toy_iso;
},
function(){
const drone_race_gate_iso = (() => {
  // ドローン競走の光る門　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 60, K = 0.958;
const frame0 = ramp("#4e536e"), foot = ramp("#6f7796"), red = ramp("#d02432"), cockpit = ramp("#5cc0f2"), rotor = ramp("#c8d0e0", 0.4), white = flat("#ffffff"), sky = flat("#8fe0ff"), blue = flat("#2f83d8"), amber = flat("#ffc234"), yellow = flat("#ffe06a"), pad = ramp("#8f97b0");

function build(t, u, ph) {
  const blink = Math.floor(t / 6) % 2;
  const glow = blink ? sky : yellow, glow2 = blink ? blue : amber;
  // 光る四角い門
  const bar = (x, y, z) => ((Math.floor((x + z) / 6) + blink) % 2 ? glow : glow2);
  for (const x of [-20, 20]) {
    S.box(x, 0, 2.5, 4.4, 5, 2.5, pad);
    S.box(x, 0, 22, 2.2, 2.2, 17.5, frame0, (lx, ly, lz, nx, ny) => ny > 0.5 && Math.abs(lx - x) < 1.2 ? bar(lx, ly, lz) : frame0);
    S.box(x, 0, 40.5, 3.4, 3.4, 3.4, foot, (lx, ly, lz, nx, ny, nz) => (ny > 0.5 || nz > 0.5) && Math.abs(lx - x) < 1.4 && (nz > 0.5 ? Math.abs(ly) < 1.4 : Math.abs(lz - 40.5) < 1.4) ? glow : foot);
  }
  S.box(0, 0, 40.5, 17, 2.2, 2.2, frame0, (lx, ly, lz, nx, ny, nz) => (ny > 0.5 && Math.abs(lz - 40.5) < 1.2) || (nz > 0.5 && Math.abs(ly) < 1) ? bar(lx, ly, lz) : frame0);
  for (let x = -12; x <= 12; x += 6) S.dot(x + (blink ? 3 : 0), 6, 0, glow2, 1);
  // 機体：門をくぐって一周
  const at = a => [-14 * Math.cos(a), 15 * Math.sin(a), 22 + 3 * Math.sin(a * 2)];
  const p = at(ph);
  for (let k = 2; k <= 13; k++) {
    const q = at(ph - k * 0.11), c = k < 5 ? white : k < 9 ? sky : blue;
    S.dot(q[0], q[1], q[2], c, k < 8 ? 2 : 1);
    if (k < 8) S.dot(q[0], q[1], q[2] - 3, amber);
  }
  const yaw = Math.atan2(15 * Math.cos(ph), 14 * Math.sin(ph));
  S.group(mul(Rz(yaw), Rx(0.3)), p, null, () => {
    const [x, y, z] = p;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const rx = x + sx * 6.4, ry = y + sy * 6.4;
      S.rod([x, y, z], [rx, ry, z + 1], 1.1, 1.1, frame0);
      S.cyl(rx, ry, z + 0.5, z + 2.8, 1.3, 1.3, frame0);
      S.cyl(rx, ry, z + 3, z + 3.8, 3.9, 3.9, rotor, (lx, ly) => {
        const a = Math.atan2(ly - ry, lx - rx) - t * 1.3;
        return Math.abs(Math.sin(a)) < 0.45 || Math.hypot(lx - rx, ly - ry) > 2.8 ? rotor : null;
      });
    }
    S.ell(x, y, z, 7.2, 5.6, 4, red);
    S.ell(x + 2.2, y, z + 2.2, 3.2, 2.8, 2.4, cockpit);
    S.dot(x + 3, y + 1, z + 4.4, white);
  });
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drone_race_gate_iso;
},
function(){
const black_forest_cake_iso = (() => {
  // 黒い森のさくらんぼケーキ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 56, K = 0.944;
const plate = ramp("#c8d0e0", 0.45), choco = ramp("#7a4020"), choco2 = ramp("#4f2614"), cream = ramp("#fff4e6", 0.34), cherry = ramp("#c81830"), stem = ramp("#3aa855"), white = flat("#ffffff"), chip = ramp("#5a2c18");

function build(t, u, ph) {
  S.cyl(0, 0, 0, 2.4, 23.5, 25.5, plate, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(Math.hypot(x, y) - 22.5) < 0.8 ? cream : plate);
  // ココアとクリームの層
  S.cyl(0, 0, 2.4, 20, 20, 20, choco, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return cream;
    if ((z > 7 && z < 10) || (z > 13 && z < 16) || z > 18.4) return cream;
    return (Math.round(x * 1.3) * 5 + Math.round(z) * 11 + Math.round(y)) % 17 === 0 ? choco2 : choco;
  });
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * TAU;
    S.ell(Math.cos(a) * 19, Math.sin(a) * 19, 18.6, 2.6, 2.6, 2.2, cream);
  }
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * TAU + 0.2;
    S.ell(Math.cos(a) * 20, Math.sin(a) * 20, 11.5, 1.7, 1.7, 1.7, cherry);
  }
  // しぼりクリームとさくらんぼ
  const top = (x, y) => {
    S.ell(x, y, 21, 4.4, 4.4, 2.8, cream);
    S.ell(x, y, 23.4, 2.6, 2.6, 2.2, cream);
    S.ell(x, y, 27, 3.7, 3.7, 3.5, cherry);
    S.line([x, y, 30], [x + 2, y - 2, 34], stem);
    S.dot(x + 3, y - 3, 34, stem, 2);
    S.dot(x - 1, y + 2.4, 29, white);
  };
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + 0.9; top(Math.cos(a) * 13.5, Math.sin(a) * 13.5); }
  // 削りチョコ
  [[0, 0, 0], [4, -3, 1], [-4, 2, 2], [3, 4, 3], [-2, -5, 4], [6, 3, 5], [-6, -2, 6], [1, 7, 7], [-5, 6, 8], [7, -5, 9]].forEach(([x, y, k]) => {
    S.group(Rz(k * 1.9), [x, y, 21], null, () => S.box(x, y, 20.8 + k % 3 * 0.6, 2.6, 1, 0.8, k % 3 ? chip : choco));
  });
  // はらりと降る削り片
  for (let k = 0; k < 7; k++) {
    const a = (u + k / 7) % 1;
    const s = -20 + (k * 17) % 41 + Math.sin(a * TAU * 2 + k) * 3;
    const x = s * 0.7 + (k % 3) * 2 - 2, y = -s * 0.7 + (k % 3) * 2 - 2, z = 48 - a * 25;
    const flip = Math.floor(t / 4 + k) % 2;
    S.line([x - 2, y + 2, z + (flip ? 1 : -1)], [x + 1, y - 1, z], k % 2 ? chip : choco2, true);
    S.dot(x, y, z - 1, choco, 1, true);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return black_forest_cake_iso;
},
function(){
const bacteriophage_iso = (() => {
  // 細菌に降りるファージ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 65, K = 0.88;
const germ = ramp("#5cc46a"), spot = ramp("#2f8f4a"), leg = ramp("#944cad"), joint = ramp("#c27ad0"), tail = ramp("#2f83d8"), ring = ramp("#1f4f9a"), head = ramp("#b060c8"), gold = ramp("#ffc234"), ink = flat("#251728"), white = flat("#ffffff"), cheek = flat("#f27c8e"), green = flat("#3aa855"), spark = flat("#fff6b8");

function build(t, u, ph) {
  const down = u < 0.4 ? ease(u / 0.4) : u < 0.75 ? 1 : 1 - ease((u - 0.75) / 0.25);
  const squeeze = u > 0.45 && u < 0.72 ? ease((u - 0.45) / 0.1) * (1 - ease((u - 0.62) / 0.1)) : 0;
  const lift = (1 - down) * 5, sink = squeeze * 4;
  // 細菌（寝た棒状）
  S.rod([-11.5, 11.5, 6], [11.5, -11.5, 6], 8.4, 8.4, germ);
  S.ell(-11.5, 11.5, 6, 8.4, 8.4, 6.6, germ);
  S.ell(11.5, -11.5, 6, 8.4, 8.4, 6.6, germ);
  S.ell(0, 0, 4.4, 12, 12, 8.8, germ);
  for (const [x, y] of [[-10, 15], [-4, 10], [12, -8], [14, -13], [5, 2], [-13, 9]]) S.ell(x, y, 13.4, 2.4, 2.4, 1.6, spot);
  for (let k = 0; k < 9; k++) {
    const a = -16 + k * 4, w = Math.sin(ph * 2 + k);
    S.dot(a + 8 + w, -a + 8, 1, green, k % 2 ? 1 : 2);
  }
  // クモ状の脚
  const base = 22 + lift - sink * 0.5, spread = 15 + down * 6;
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + 0.26, c = Math.cos(a), s = Math.sin(a);
    const knee = [c * spread * 0.72, s * spread * 0.72, base + 9 - down * 4 - sink];
    const foot = [c * spread, s * spread, 12 + lift * 1.6];
    S.rod([c * 4, s * 4, base], knee, 1.3, 1.2, leg);
    S.rod(knee, foot, 1.2, 0.9, joint);
    S.ell(knee[0], knee[1], knee[2], 1.9, 1.9, 1.9, leg);
  }
  S.cyl(0, 0, base - 2, base + 1, 7, 6, joint);
  // 尾の筒
  const top = base + 12.5 - sink * 2;
  const n = 4;
  S.cyl(0, 0, base, top, 4.2 + sink * 0.4, 4.2 + sink * 0.4, tail);
  for (let k = 0; k < n; k++) S.cyl(0, 0, base + 2 + k * (top - base - 2) / n, base + 3.4 + k * (top - base - 2) / n, 5.1 + sink * 0.5, 5.1 + sink * 0.5, ring);
  S.cyl(0, 0, top, top + 2.4, 6, 6, gold);
  // 多面体の頭（二十面体）
  const F = [], g = 1.618;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    for (const c of [-1, 1]) F.push([a, b, c, 9.6]);
    F.push([0, a / g, b * g, 9.6], [a / g, b * g, 0, 9.6], [a * g, 0, b / g, 9.6]);
  }
  const hz = top + 12;
  S.group(Rz(0.25), [0, 0, hz], null, () => S.poly(0, 0, hz, F, 13, head));
  const at = (side, up) => [side * 0.707 + 8.6, -side * 0.707 + 8.6, hz + up];
  for (const s of [-1, 1]) {
    const e = at(s * 4, 0), c = at(s * 6, -3.4);
    S.dot(e[0], e[1], e[2], ink, 2, true); S.dot(e[0], e[1], e[2] - 1, ink, 2, true); S.dot(e[0], e[1], e[2], white, 1, true);
    S.dot(c[0], c[1], c[2], cheek, 2, true);
  }
  S.line(at(-1.2, -4), at(1.2, -4), ink, true);
  if (u > 0.4 && u < 0.52) {
    S.spark(-17, 13, 20, 2, white, spark);
    S.spark(14, -14, 20, 2, white, spark);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bacteriophage_iso;
},
function(){
const pith_helmet_iso = (() => {
  // 探検家のつば広ヘルメット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 39, OY = 61, K = 0.904;
const cream = ramp("#f0cd8a", 0.45), shadeC = ramp("#c9a05e", 0.45), brim = ramp("#e2b874", 0.45), brimS = ramp("#b8894e", 0.45), band = ramp("#74391f"), bandS = ramp("#55261a"), gold = ramp("#e9a92a"), leaf = ramp("#3aa855"), vein = flat("#14492f");

function build(t, u, ph) {
  const tilt = 0.17 * Math.sin(ph);
  const inLeaf = (x, y, z) => {
    const s = (((x - y) * 0.75 + z * 0.5 - u * 40) % 40 + 40) % 40;
    const v = z - (x - y) * 0.2;
    const l = (cu, cv, a, b) => ((s - cu) / a) ** 2 + ((v - cv - (s - cu) * 0.4) / b) ** 2 < 1;
    return l(8, 24, 7, 3) || l(18, 17, 5, 2.6) || l(29, 29, 6, 2.6) || l(33, 13, 7, 3);
  };
  S.group(Ry(tilt), [0, 0, 16], null, () => {
    // つば
    S.ell(0, 0, 11, 25, 23, 4.2, brim, (x, y, z) => inLeaf(x, y, z) ? brimS : (Math.abs(Math.hypot(x / 25, y / 23) - 0.86) < 0.035 ? band : brim));
    // 丸い帽体
    S.ell(0, 0, 14, 17.5, 16.5, 22, cream, (x, y, z) => {
      if (z < 12) return null;
      const s = inLeaf(x, y, z);
      if (z < 21) return s ? bandS : (Math.abs(z - 20) < 0.6 ? gold : band);
      const a = Math.atan2(y, x) + 10;
      if (Math.abs(a % 1.05 - 0.5) < 0.05) return s ? brimS : shadeC;
      return s ? shadeC : cream;
    });
    S.box(11.6, 11.6, 17.5, 2.6, 2.6, 3.8, gold, (x, y, z) => Math.abs(z - 17.5) < 1.8 && Math.abs(x - y) < 2.2 ? bandS : gold);
    // 通気飾り
    S.cyl(0, 0, 35, 37.4, 5.4, 4.4, band);
    S.ell(0, 0, 39, 3, 3, 2.6, gold);
    for (const a of [1.35, 1.8]) S.ell(Math.cos(a) * 14.4, Math.sin(a) * 13.6, 26, 1.3, 1.3, 1.3, bandS);
  });
  // ひらりと舞う葉
  const x = 4 + Math.sin(ph) * 3, y = -19 - Math.sin(ph) * 3, z = 39 + Math.sin(ph * 2) * 2.4;
  S.group(mul(Rz(-0.6), Ry(Math.sin(ph) * 0.6)), [x, y, z], null, () => {
    S.ell(x, y, z, 7.4, 4.8, 1.1, leaf, (lx, ly) => Math.abs(ly - y) < 0.55 ? vein : leaf);
    S.rod([x - 6, y, z], [x - 10, y, z], 0.7, 0.7, band);
  });
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pith_helmet_iso;
},
function(){
const phototherapy_crib_iso = (() => {
  // 新生児の光線療法ベッド　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 62, K = 0.945;
const metal = ramp("#c8d0e0", 0.45), dmetal = ramp("#6f7796"), white = ramp("#eef2fa", 0.42), sheet = ramp("#bdefff", 0.38), skin = ramp("#f2b48c", 0.34), diaper = ramp("#ffffff", 0.35), hair = ramp("#74391f"), mask = ramp("#4e536e"), lens = flat("#1c1c2c"), mouth = flat("#a3162a"), cheek = flat("#f27c8e"), lamp = ramp("#2f83d8", 0.4), lampL = flat("#bdefff"), lampM = flat("#5cc0f2"), rim = flat("#5cc0f2"), shine = flat("#ffffff"), green = flat("#74d06a"), dim = flat("#1f7a45");

function build(t, u, ph) {
  const k1 = Math.sin(ph * 2) * 2.6, k2 = Math.sin(ph * 2 + 2) * 2.6;
  // 支柱（奥）
  S.cyl(0, -13, 6, 44, 1.8, 1.8, metal);
  S.box(0, -13, 6, 3, 3, 2, dmetal);
  // 脚と車輪
  for (const x of [-17, 17]) for (const y of [-8, 8]) {
    S.cyl(x, y, 3, 10, 1.4, 1.4, metal);
    S.ell(x, y, 2.6, 2.6, 2.6, 2.6, mask);
  }
  S.box(0, 0, 11, 21, 11.5, 2, white);
  S.box(0, 0, 13.6, 19.5, 10, 0.9, sheet);
  S.ell(-13, 0, 15, 6, 8, 2, diaper);
  // 赤ちゃん（頭は左）
  S.ell(2, 0, 18, 8.4, 6.2, 4.8, skin);
  S.ell(7.4, 0, 18, 4.8, 6, 4.6, diaper);
  S.tube([[0, -5, 18], [-1 + k1, -8.6, 22 + Math.abs(k1)]], 2.3, skin);
  S.tube([[0, 5, 18], [1 - k1, 8.4, 21 + Math.abs(k2) * 0.6]], 2.3, skin);
  S.tube([[9, -4, 18], [13, -5.4, 22 + k2], [17, -6, 18]], 2.6, skin);
  S.tube([[9, 4, 18], [13 - k1, 5.4, 22 - k2], [17 - k1, 6.4, 17]], 2.6, skin);
  S.ell(-11, 0, 21.5, 7.6, 7.4, 7, skin);
  S.ell(-15, 0, 24, 4, 4.4, 4.6, hair);
  // 目隠し
  S.ell(-11, 0, 21.5, 7.9, 7.7, 7.3, mask, (x, y, z) => x > -11.6 && x < -7.4 && z > 24 ? mask : null);
  S.dot(-9.4, -2.8, 29.4, lens, 2); S.dot(-9.4, 2.8, 29.4, lens, 2);
  S.dot(-6, 0.5, 26.4, mouth, t % 24 < 6 ? 2 : 1, true);
  S.dot(-6.6, 4, 25.4, cheek, 2, true); S.dot(-6.6, -4, 25.4, cheek, 1, true);
  // 透明な側板（縁と反射）
  for (const y of [-11, 11]) S.line([-20.5, y, 23], [20.5, y, 23], rim);
  for (const x of [-20.5, 20.5]) {
    S.line([x, -11, 23], [x, 11, 23], rim);
    for (const y of [-11, 11]) S.line([x, y, 13], [x, y, 23], rim);
  }
  for (let k = 0; k < 6; k++) { S.dot(8 + k, 11.4, 15 + k, shine, 1, true); S.dot(12 + k, 11.4, 15 + k, lampL, 1, true); }
  // 青い光
  for (let i = 0; i < 5; i++) for (let z = 27; z < 40; z++) {
    if ((z + i * 2 - Math.floor(t / 2) + 48) % 5 >= 2) continue;
    const x = -13 + i * 6.5 + (i - 2) * (40 - z) * 0.12;
    S.dot(x + Math.sin(ph * 3) * (i % 2 ? 0.7 : -0.7), 1, z, (i + Math.floor(t / 6)) % 2 ? lampM : rim);
  }
  // 天板
  S.box(0, -1, 44.5, 17, 8, 3, white, (x, y, z, nx, ny, nz) => ny > 0.5 && Math.abs(z - 44) < 1.2 ? ((Math.floor((x - t) / 5) % 2 + 2) % 2 ? lampM : lampL) : white);
  S.box(0, -1, 41, 14, 6, 0.8, lamp);
  S.dot(10, 7.6, 46, t % 16 < 8 ? green : dim, 2, true);
  S.line([-13, 5.4, 40], [13, 5.4, 40], (Math.floor(t / 4) % 2) ? lampL : lampM, true);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return phototherapy_crib_iso;
},
function(){
const honey_dipper_iso = (() => {
  // 蜂蜜すくい棒　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 39, OY = 65, K = 0.852;
const pot = ramp("#e39a24"), lip = ramp("#a35a2c"), honey = ramp("#ffc234", 0.4), honeyL = ramp("#ffe06a", 0.3), label = ramp("#fff0d8", 0.35), bee = ramp("#ffc234"), ink = flat("#251728"), wing = flat("#ffffff"), wood = ramp("#e0a05c"), wood2 = ramp("#b86e34"), spark = flat("#ffffff"), glow = flat("#ffe06a");

function build(t, u, ph) {
  const lift = Math.sin(ph) * 3;
  const cx = -2, cy = 6;
  // 壺
  S.ell(cx, cy, 12, 17, 17, 13, pot, (x, y, z) => z < 2 ? null : pot);
  S.cyl(cx, cy, 0, 4, 11, 13.4, pot);
  S.cyl(cx, cy, 21.5, 25, 13.4, 13.4, lip, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x - cx, y - cy) < 10.4 ? (Math.hypot(x - cx + 3, y - cy - 1) < 2.6 ? honeyL : honey) : lip);
  // はちの札
  const lx = cx + 12.2, ly = cy + 12.2;
  S.group(Rz(-Math.PI / 4), [lx, ly, 12], null, () => {
    S.box(lx, ly - 0.6, 12, 7, 0.9, 6, label, (x, y, z) => {
      const a = x - lx, b = z - 12;
      if ((a * a) / 14 + (b * b) / 6 < 1) return Math.abs(a - 0.4) < 0.7 || Math.abs(a + 2) < 0.5 ? ink : bee;
      if (Math.hypot(a + 0.4, b - 3.2) < 1.8 || Math.hypot(a - 2.8, b - 2.6) < 1.4) return wing;
      return Math.abs(a) > 6 || Math.abs(b) > 5 ? lip : label;
    });
  });
  // すくい棒
  const hx = cx + 1, hy = cy - 1, hz = 41 + lift;
  const dir = [0.3, -0.82, 0.49];
  const at = k => [hx + dir[0] * k, hy + dir[1] * k, hz + dir[2] * k];
  // 蜜の糸
  const sway = Math.sin(ph * 2);
  S.rod([hx, hy + 1, hz - 8], [hx + sway, hy + 1 - sway, 25], 2, 1.1, honey);
  S.ell(hx + sway, hy + 1 - sway, 25, 4.4 - Math.abs(lift) * 0.3, 4.4 - Math.abs(lift) * 0.3, 1.4, honeyL);
  S.rod(at(6), at(30), 2.2, 2.2, wood);
  S.ell(at(30)[0], at(30)[1], at(30)[2], 3, 3, 3, wood2);
  const R = [5.6, 8, 8.4, 7.6, 5.6];
  for (let k = -2; k <= 2; k++) {
    const r = R[k + 2], s = k * 3.6;
    S.rod(at(s - 1.2), at(s + 1.2), r, r, wood, (x, y, z) => {
      const a = ((Math.atan2(y, x) * 3 + t * 0.75 * 1.0472) % TAU + TAU) % TAU;
      return a < 1.4 ? honeyL : wood;
    });
    if (k < 2) S.rod(at(s + 1), at(s + 2.6), r - 3, r - 3, wood2);
  }
  S.ell(at(-6)[0], at(-6)[1], at(-6)[2] - 2, 4.6, 4.6, 4, honey);
  S.ell(at(-3)[0], at(-3)[1], at(-3)[2] - 6, 2.6, 2.6, 3.4, honey);
  S.dot(at(-7)[0], at(-7)[1] + 3, at(-7)[2], spark, 2, true);
  const drip = (t % 16) / 16;
  S.ell(hx - 6, hy + 4, hz - 6 - drip * drip * (hz - 32), 1.5, 1.5, 2.2, honey);
  S.spark(-21, 10, 30, t % 24 < 12 ? 2 : 1, spark, glow);
  S.spark(12, -20, 24, t % 24 < 12 ? 1 : 2, spark, glow);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return honey_dipper_iso;
},
function(){
const atlas_moth_iso = (() => {
  // 蛇の頭模様のヨナグニサン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上の向き。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = ap(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    // 画面上で調べる範囲
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    if (o.v) {
      for (const q of o.v) {
        const p = world(q), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
    } else {
      const p = world(o.c), X = p[0] - p[1], Y = (p[0] + p[1]) * 0.5 - p[2];
      a = X - o.r * 1.4143; c = X + o.r * 1.4143; b = Y - o.r * 1.2248; d = Y + o.r * 1.2248;
    }
    o.sb = [a, b, c, d];
    prims.push(o);
  }
  function prism(pts, lo, hi, u, v, w, mat, pat) { // 凸多角形を w 軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const f = [0, 0, 0, ey * p[0] - ex * p[1]]; f[u] = ey; f[v] = -ex;
      pl.push(...f);
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const t = [0, 0, 0, hi], s = [0, 0, 0, -lo]; t[w] = 1; s[w] = -1; pl.push(...t, ...s);
    const c = [0, 0, 0]; c[u] = (a0 + a1) / 2; c[v] = (b0 + b1) / 2; c[w] = (lo + hi) / 2;
    const vs = [];
    for (const p of P) for (const z of [lo, hi]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    add(0, { pl, c, v: vs, r: 0, mat, pat });
  }
  function corners(cx, cy, cz, hx, hy, hz) {
    const v = [];
    for (const a of [-hx, hx]) for (const b of [-hy, hy]) for (const c of [-hz, hz]) v.push([cx + a, cy + b, cz + c]);
    return v;
  }
  const S = {
    // 以後の部品を pivot 中心に回して move だけずらす
    group(M, pivot, move, fn) {
      const sm = curM, st = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0], R = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const q = ap(R, p), tl = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      curT = world(tl); curM = sm ? mul(sm, R) : R;
      fn();
      curM = sm; curT = st;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], v: corners(cx, cy, cz, hx, hy, hz), r: 0, mat, pat });
    },
    poly(cx, cy, cz, planes, rad, mat, pat, v) { // 中心からの面 [nx,ny,nz,距離] で作る多面体
      const pl = [];
      for (const f of planes) { const l = Math.hypot(f[0], f[1], f[2]); pl.push(f[0] / l, f[1] / l, f[2] / l, f[3] + (f[0] * cx + f[1] * cy + f[2] * cz) / l); }
      add(0, { pl, c: [cx, cy, cz], r: rad, v, mat, pat });
    },
    prz(z0, z1, pts, mat, pat){ prism(pts, z0, z1, 0, 1, 2, mat, pat); }, // pts=[x,y]
    pry(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 0, 2, 1, mat, pat); }, // pts=[x,z]
    prx(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 1, 2, 0, mat, pat); }, // pts=[y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], v: corners(cx, cy, (z0 + z1) / 2, Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2), r: 0, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の2点を結ぶ円柱
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.1) return;
      S.group(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l))), [0, 0, 0], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(pts, r, mat) { // 折れ線の管（節は球）
      for (let i = 0; i < pts.length; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat);
      }
    },
    // 輪郭を付けない粒・線・きらめき（front を真にすると常に手前）
    dot(x, y, z, c, w, front) {
      const p = world([x, y, z]);
      post.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), front ? 1e9 : p[0] + p[1] + p[2], c, w || 1]);
    },
    line(a, b, c, front) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, 1, front);
    },
    spark(x, y, z, r, c, c2) {
      const p = world([x, y, z]), X = Math.round(OX + K * (p[0] - p[1])), Y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c) : c;
        post.push([X + k, Y, 1e9, cc, 1], [X, Y + k, 1e9, cc, 1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, t / N, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(OX + K * p.sb[0]) - 1), xb = Math.min(size - 3, Math.ceil(OX + K * p.sb[2]));
      const ya = Math.max(2, Math.floor(OY + K * p.sb[1]) - 1), yb = Math.min(size - 3, Math.ceil(OY + K * p.sb[3]));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) ? OUT : 0; continue; }
        const d = dep[i] + 6;
        out[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      for (let a = 0; a < q[4]; a++) {
        for (let b = 0; b < q[4]; b++) {
          const x = q[0] + a, y = q[1] + b;
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (q[2] + 2 >= dep[i]) out[i] = q[3][2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 45, K = 0.932;
const soft = h => { const r = ramp(h); return [r[1], r[1], r[2], r[2], r[3]]; };
const rim = soft("#74391f"), wing = soft("#c9501a"), inner = soft("#a35a2c"), pale = flat("#c8d0e0"), glass = flat("#bdefff"), dark = flat("#251728"), tan = ramp("#ffd07a", 0.35), orange = ramp("#ffc234"), red = flat("#a3162a"), line = flat("#cd8446"), body = ramp("#a35a2c"), fur = ramp("#8c2f10"), white = flat("#ffffff"), ant = ramp("#cd8446");

function inPoly(x, y, p) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  }
  return c;
}
const hind = [[1, 34], [14, 36], [23, 43], [23, 52], [17, 59], [10, 60], [3, 52]];
const hindIn = [[2, 36], [13, 39], [19, 45], [19, 52], [14, 56], [9, 56], [4, 49]];
const hindWin = [[8, 42], [16, 45], [11, 50]];
const fore = [[1, 27], [8, 14], [18, 8], [25, 8], [29, 11], [29, 16], [25, 20], [28, 28], [26, 36], [16, 38], [2, 34]];
const foreIn = [[3, 28], [10, 17], [18, 12], [21, 14], [21, 22], [24, 28], [23, 33], [15, 35], [4, 32]];
const foreDk = [[4, 30], [11, 21], [17, 18], [15, 30]];
const win = [[9, 22], [19, 25], [11, 31]], winIn = [[10, 23], [17, 25], [11, 29]];
const snake = [[18, 9], [24, 8], [29, 11], [29, 16], [24, 19], [20, 16]], snakeLo = [[22, 13], [29, 14], [28, 17], [24, 19], [21, 16]];

function paintFore(v, y) {
  if (!inPoly(v, y, fore)) return null;
  if (Math.hypot(v - 24, y - 11.5) < 1.7) return dark;
  if (y > 14.2 && y < 16 && v > 21 && v < 28) return red;
  if (inPoly(v, y, snakeLo)) return tan;
  if (inPoly(v, y, snake)) return orange;
  if (inPoly(v, y, winIn)) return v < 13.5 && y < 26.5 ? white : glass;
  if (inPoly(v, y, win)) return dark;
  if (v > 5 && v < 23 && Math.abs(y - (33 - Math.sin(v * 1.3))) < 0.8) return tan;
  if (Math.abs((y - 29) + (v - 2) * 1.05) < 0.8 && v < 19) return line;
  if (inPoly(v, y, foreDk)) return inner;
  return inPoly(v, y, foreIn) ? wing : rim;
}
function paintHind(v, y) {
  if (!inPoly(v, y, hind)) return null;
  for (const p of [[21, 50], [18, 55], [13, 57], [8, 55]]) if (Math.hypot(v - p[0], y - p[1]) < 1.7) return tan;
  if (inPoly(v, y, hindWin)) return v < 12 && y < 46 ? glass : pale;
  return inPoly(v, y, hindIn) ? inner : rim;
}

function build(t, u, ph) {
  const flap = (1 - Math.cos(ph)) * 0.5;
  const K = 0.895;
  const base = mul(Rz(-Math.PI / 4), Rx(-0.55));
  S.group(base, [0, 0, 0], null, () => {
    for (const m of [-1, 1]) {
      S.group(Ry(-m * (0.06 + flap * 0.66)), [m * 1.5, 0, 0], null, () => {
        const xr = m < 0 ? [-30 * K, -1] : [1, 30 * K];
        S.box((xr[0] + xr[1]) / 2, 12.5 * K, -0.6, (xr[1] - xr[0]) / 2, 14 * K, 0.8, rim, (x, y) => paintHind(m * x / K, y / K + 34));
        S.box((xr[0] + xr[1]) / 2, -11 * K, 0.6, (xr[1] - xr[0]) / 2, 16 * K, 0.8, rim, (x, y) => paintFore(m * x / K, y / K + 34));
      });
    }
    // 胴体
    S.ell(0, 9 * K, 1.5, 3.8, 10.5, 3.6, body, (x, y) => Math.abs((y % 3) - 1.5) < 0.6 && y > 4 ? tan : body);
    S.ell(0, -3, 2.4, 4.8, 6, 4.4, fur);
    S.ell(0, -10, 3, 4.2, 4, 3.8, body);
    for (const m of [-1, 1]) {
      S.ell(m * 2.4, -11.4, 5.6, 1.5, 1.5, 1.5, dark);
      S.dot(m * 2.4 - 0.6, -11, 7.4, white, 1, true);
    }
  });
  const an = Math.sin(ph * 2);
  S.group(base, [0, 0, 0], null, () => {
    for (const m of [-1, 1]) {
      const tip = [m * (8 + an), -28, 9];
      S.rod([m * 2, -13, 5], tip, 0.7, 0.7, ant);
      for (let k = 1; k < 5; k++) {
        const x = m * (2 + (6 + an) * k / 5), y = -13 - 15 * k / 5, z = 5 + 4 * k / 5;
        S.line([x, y, z], [x + m * 3, y + 0.5, z], ant);
      }
    }
  });
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return atlas_moth_iso;
}
]);
