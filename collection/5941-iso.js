window.pixelBatch("5941-iso",[
function(){
const rhythm_lane_iso = (() => {
  // 落ちる音符のレーン　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 40, K = 0.919;
const frame0 = ramp("#4e536e"), board = flat("#1c1c2c"), grid = flat("#34354a"), side = flat("#6f7796"), base = ramp("#34354a"), white = flat("#ffffff"), judge = flat("#5cc0f2");
const C = [ramp("#e83a44"), ramp("#ffc234"), ramp("#2f9be8")], M = [flat("#ff7a62"), flat("#ffe06a"), flat("#8fe0ff")], D = [flat("#a3162a"), flat("#cf8d1e"), flat("#2450a8")];

function build(t, u, ph) {
  const lx = [-9.6, 0, 9.6];
  S.group(Rx(-0.36), [0, 0, 0], null, () => {
    const lanes = lx.map((x, i) => { const a = (u * 2 + i / 3) % 1; return { x, a, hit: a >= 0.7, k: (a - 0.7) / 0.3 }; });
    S.box(0, 0, 0, 15.6, 22.6, 2.6, frame0, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return Math.abs(z) < 0.7 ? judge : frame0;
      if (Math.abs(x) > 14.4 || Math.abs(y) > 21.4) return frame0;
      const i = Math.max(0, Math.min(2, Math.round(x / 9.6) + 1)), L = lanes[i], a = x - L.x;
      if (Math.abs(a) > 4.5) return side;
      const d = Math.hypot(a, y - 13);
      if (d > 3.6 && d < 5.2) return L.hit && L.k < 0.5 ? white : M[i];
      if (L.hit && L.k < 0.6 && d < 3.6) return C[i];
      if (y < -18) return D[i];
      return ((y - t * 2 + 960) % 12) < 1.2 ? grid : board;
    });
    lanes.forEach((L, i) => {
      if (!L.hit) {
        const y = -17 + L.a / 0.7 * 30;
        for (let j = 1; j < 4; j++) if (y - 4 - j * 2.6 > -21) S.line([L.x - 3 + j, y - 4 - j * 2.6, 2.8], [L.x + 3 - j, y - 4 - j * 2.6, 2.8], D[i]);
        S.cyl(L.x, y, 2.6, 6.4, 4.4, 4.4, C[i]);
        S.dot(L.x - 2.4, y, 6.6, white, 2);
      } else {
        const k = L.k, r = 4 + k * 7;
        if (k < 0.8) for (let p = 0; p < 6; p++) {
          const an = p / 6 * TAU + k;
          S.spark(L.x + Math.cos(an) * r, 13 + Math.sin(an) * r, 5, k < 0.45 ? 2 : 1, M[i], white);
        }
        if (k < 0.3) S.spark(L.x, 13, 6, 4, white, M[i]);
      }
    });
  });
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rhythm_lane_iso;
},
function(){
const meteor_hammer_iso = (() => {
  // 紐付きの流星錘　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 62, K = 0.932;
const pants = ramp("#4e536e"), shoe = ramp("#34354a"), shirt = ramp("#2a9a62"), sash = ramp("#e9a92a"), skin = ramp("#f2b48c", 0.34), hair = ramp("#55342a"), band = ramp("#d02432"), rope = ramp("#e02c34"), ball = ramp("#a7aec4", 0.55), ink = flat("#251728"), white = flat("#ffffff"), pale = flat("#bdefff"), sky = flat("#5cc0f2"), blue = flat("#2f83d8"), cheek = flat("#f27c8e"), mouth = flat("#a3162a");

function build(t, u, ph) {
  const an = ph + 0.6, R = 20.5, Z = 17;
  const at = a => [Math.cos(a) * R, Math.sin(a) * R, Z + 5 * Math.sin(a - 1)];
  const b = at(an);
  const hand = [Math.cos(an) * 9, Math.sin(an) * 9, 22];
  // 脚と胴
  for (const s of [-1, 1]) {
    const fx = s * 5.6, fy = -s * 5.6;
    S.rod([s * 2.4, -s * 2.4, 14], [fx, fy, 3], 3.2, 2.8, pants);
    S.ell(fx + 1.4, fy + 1.4, 2.6, 4, 4, 2.6, shoe);
  }
  S.cyl(0, 0, 12, 27, 7, 6, shirt, (x, y, z) => z < 16 ? sash : (z > 21 && Math.abs(x - y - (z - 24) * 1.4) < 1.4 ? sash : shirt));
  S.ell(0, 0, 27, 6, 6, 3, shirt);
  // 腕
  S.tube([[Math.cos(an) * 4, Math.sin(an) * 4, 25], hand], 2.4, shirt);
  S.ell(hand[0], hand[1], hand[2], 2.8, 2.8, 2.8, skin);
  S.tube([[-5, 5, 24], [-9, 8, 18]], 2.4, shirt);
  S.ell(-9.6, 8.6, 16.6, 2.6, 2.6, 2.6, skin);
  // 頭
  const look = Math.cos(an) * 0.18;
  S.group(Rz(look), [0, 0, 36], null, () => {
    S.ell(0, 0, 36, 9.4, 9.4, 9, skin);
    S.ell(-2, -2, 39, 9.8, 9.8, 8, hair);
    S.cyl(0, 0, 39.4, 42, 9.6, 8.8, band, (x, y, z, nx, ny, nz) => nz > 0.5 ? hair : band);
    S.ell(0, 0, 42, 8.6, 8.6, 4, hair);
    S.ell(-1, -1, 48, 3.8, 3.8, 3.4, hair);
    const F = (side, up, fwd) => [(side + fwd) * 0.707, (fwd - side) * 0.707, 36 + up];
    for (const s of [-1, 1]) {
      const e = F(s * 3.8, 0.4, 9.2);
      S.dot(e[0], e[1], e[2], ink, 2, true); S.dot(e[0], e[1], e[2] - 1, ink, 2, true); S.dot(e[0], e[1], e[2], white, 1, true);
      S.line(F(s * 2.2, 2.2, 9.4), F(s * 5.4, 2.8, 8.4), ink, true);
      const c = F(s * 6, -3, 7.4);
      S.dot(c[0], c[1], c[2], cheek, 2, true);
    }
    S.line(F(-1, -4.4, 8.6), F(1, -4.4, 8.6), mouth, true);
  });
  // 紐と流星錘、光の尾
  const mid = [(hand[0] + b[0]) / 2 + Math.sin(an) * 4, (hand[1] + b[1]) / 2 - Math.cos(an) * 4, (hand[2] + b[2]) / 2];
  S.rod(hand, mid, 1.1, 1.1, rope);
  S.rod(mid, b, 1.1, 1.1, rope);
  S.ell(b[0], b[1], b[2], 5.6, 5.6, 5.6, ball);
  S.dot(b[0] - 3, b[1] + 1, b[2] + 4, white, 2);
  for (let k = 4; k <= 27; k++) {
    const q = at(an - k * 0.08), c = k < 9 ? white : k < 16 ? pale : k < 22 ? sky : blue;
    S.dot(q[0], q[1], q[2], c, k < 14 ? 2 : 1);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return meteor_hammer_iso;
},
function(){
const boot_jack_iso = (() => {
  // ブーツ脱ぎ台　12fps・48コマ（アイソメトリック立体）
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

const OX = 34, OY = 59, K = 0.818;
const wood = ramp("#e0a05c"), side = ramp("#a35a2c"), grain = ramp("#c4823f"), boot = ramp("#35975a"), sole = ramp("#1c5a38"), strap = ramp("#ffc234"), jeans = ramp("#2f83d8"), sockR = ramp("#d02432"), sockW = ramp("#eef2fa", 0.4), inside = flat("#10301f"), motion = flat("#ffc234"), spark = flat("#ffffff"), glow = flat("#ffe06a");

function build(t, u, ph) {
  const tug = u < 0.3 ? Math.sin(u / 0.3 * Math.PI * 3) : 0;
  const pull = u < 0.3 ? 0 : u < 0.48 ? ease((u - 0.3) / 0.18) : u < 0.8 ? 1 : 1 - ease((u - 0.8) / 0.2);
  const fall = u < 0.42 ? 0 : u < 0.6 ? Math.pow((u - 0.42) / 0.18, 2) : u < 0.66 ? 1 - Math.sin((u - 0.6) / 0.06 * Math.PI) * 0.08 : u < 0.8 ? 1 : 1 - ease((u - 0.8) / 0.14);
  // 脱ぎ台の板（二股の切れ込み）
  const plank = (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.abs(((y + 40) % 6) - 3) < 0.45 && x > 4 ? grain : wood) : side;
  S.prz(3, 6.4, [[-1, -10], [10, -10], [10, -4], [-1, -5.5]], wood, plank);
  S.prz(3, 6.4, [[-1, 5.5], [10, 4], [10, 10], [-1, 10]], wood, plank);
  S.prz(3, 6.4, [[10, -10], [28, -8], [28, 8], [10, 10]], wood, plank);
  S.box(23, 0, 1.6, 2.6, 8, 1.6, side);
  // 長靴
  S.group(Ry(fall * 1.45), [9, 0, 7], null, () => {
    S.box(-6, 0, 1.6, 12, 5.6, 1.4, sole);
    S.box(5, 0, 1, 3, 5.4, 1.2, sole);
    S.ell(-12, 0, 6, 9, 6.2, 5.4, boot);
    S.box(-4, 0, 6.5, 8, 5.8, 3.8, boot);
    S.cyl(2, 0, 3, 28, 6.4, 7.4, boot, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x - 2, y) < 5.8 ? inside : sole;
      return z > 20 && z < 23.6 ? strap : boot;
    });
  });
  // 脚
  const fx = -pull * 6 + tug, fz = pull * 17 + Math.max(0, tug);
  if (pull > 0.05) {
    S.tube([[2 + fx, 0, 26 + fz], [2 + fx, 0, 13 + fz]], 4.2, sockW);
    for (const h of [16, 21]) S.cyl(2 + fx, 0, h + fz, h + 2.4 + fz, 4.5, 4.5, sockR);
    S.tube([[2 + fx, 0, 13 + fz], [-5 + fx, 0, 10.5 + fz]], 4, sockW);
    S.ell(-6 + fx, 0, 10.2 + fz, 4.2, 4.2, 3.8, sockR);
  }
  const top = 42 + pull * 2;
  S.cyl(2 + fx, 0, 25 + fz * 0.9, top, 5.2, 6, jeans);
  S.cyl(2 + fx, 0, 25 + fz * 0.9, 28 + fz * 0.9, 5.8, 5.8, jeans);
  S.ell(2 + fx, 0, top, 6.2, 6.2, 5, jeans);
  S.tube([[2 + fx, 0, top], [-11 + fx, 0, top + 5]], 5.6, jeans);
  if (pull > 0.15 && pull < 0.95 && u < 0.6) {
    for (let k = 0; k < 5; k++) {
      S.dot(-17, 8, 20 + k * 1.4, motion, 1, true); S.dot(12, -10, 30 + k * 1.4, motion, 1, true); S.dot(16, -8, 24 + k * 1.4, motion, 1, true);
    }
  }
  if (u > 0.6 && u < 0.72) { S.spark(24, -12, 16, 2, spark, glow); S.spark(16, -18, 22, 1, spark, glow); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return boot_jack_iso;
},
function(){
const pixel_dissolve_iso = (() => {
  // 粒になって消える分解　12fps・48コマ（アイソメトリック立体）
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
const body = ramp("#3b9ef0", 0.5), lite = ramp("#8fdcff", 0.35), deep = ramp("#2a66c8", 0.5), edge = flat("#e9fbff"), white = flat("#ffffff"), sky = flat("#5cc0f2"), blue = flat("#2f83d8"), pale = flat("#bdefff");

function build(t, u, ph) {
  const amt = u < 0.15 ? 0 : u < 0.55 ? (u - 0.15) / 0.4 : u < 0.63 ? 1 : u < 0.95 ? 1 - (u - 0.63) / 0.32 : 0;
  const s = 6.5, H = 13, Z0 = 5;
  for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    if (i > 0 && i < 3 && j > 0 && j < 3 && k > 0 && k < 3) continue;
    const x = -H + s * (i + 0.5), y = -H + s * (j + 0.5), z = Z0 + s * (k + 0.5);
    const noise = ((i * 37 + j * 91 + k * 53 + i * j * 13) % 17) / 17;
    const order = clamp(((3 - k) * 2.4 + (3 - i) + (3 - j)) / 13 + noise * 0.3 - 0.1);
    const m = ease((amt - order * 0.55) / 0.45);
    const wob = Math.sin(noise * 19 + m * 4) * 3;
    const dx = m * ((i - 1.5) * 2.8 + wob * 0.8), dy = m * ((j - 1.5) * 2.8 - wob * 0.8), dz = m * (4 + noise * 11);
    const half = m > 0.6 ? 1.7 : m > 0.04 ? 2.4 : s / 2;
    S.box(x + dx, y + dy, z + dz, half, half, half, body, (px, py, pz, nx, ny, nz) => {
      // 元の立方体の上の位置で模様を決める
      const ox = px - dx, oy = py - dy, oz = pz - dz - Z0 - H;
      const a = nz > 0.5 || nz < -0.5 ? ox : nx > 0.5 || nx < -0.5 ? oy : ox;
      const b = nz > 0.5 || nz < -0.5 ? oy : oz;
      const d = Math.max(Math.abs(a), Math.abs(b));
      if (m > 0.04) return noise > 0.5 ? lite : body;
      if (d > H - 1) return edge;
      if (d < 3.4) return lite;
      if (d < 8) return deep;
      return body;
    });
  }
  // 台座の光と舞う粒
  for (let a = -16; a <= 16; a += 3) {
    S.dot(a, 16, 1, (a + t) % 2 ? sky : blue);
    S.dot(16, a, 1, (a + t) % 2 ? blue : sky);
  }
  for (let k = 0; k < 8; k++) {
    const q = (u * 2 + k / 8) % 1;
    const a = k / 8 * TAU + 0.4;
    S.spark(Math.cos(a) * 21, Math.sin(a) * 21, 6 + q * 36, q < 0.5 ? 1 : 0, sky, pale);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pixel_dissolve_iso;
},
function(){
const burr_seeds_iso = (() => {
  // 服につくひっつき虫　12fps・48コマ（アイソメトリック立体）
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

const OX = 37, OY = 60, K = 0.904;
const burrC = ramp("#4ea83a"), burrL = flat("#c2f29a"), thorn = ramp("#a35a2c"), tip = flat("#74391f"), stemC = ramp("#8a5a24"), leafC = ramp("#2f9a4a"), vein = flat("#c2f29a"), cloth = ramp("#2f83d8"), weave = ramp("#5cc0f2"), fold = ramp("#2450a8"), stitch = flat("#e8eef7"), pot = ramp("#8f97b0"), white = flat("#ffffff"), gold = flat("#ffe06a");

function burr(p, r, spin) {
  const n = 14;
  for (let k = 0; k < n; k++) {
    const h = 1 - 2 * (k + 0.5) / n, w = Math.sqrt(1 - h * h), a = k * 2.4 + spin;
    const d = [Math.cos(a) * w, Math.sin(a) * w, h];
    const e = [0, 1, 2].map(i => p[i] + d[i] * (r + 2.6));
    S.rod([0, 1, 2].map(i => p[i] + d[i] * (r - 1)), e, 0.75, 0.6, thorn);
    S.dot(e[0] - d[1], e[1] + d[0], e[2], tip);
  }
  S.ell(p[0], p[1], p[2], r, r, r * 1.08, burrC, (x, y, z) => (Math.round(x * 0.8) * 3 + Math.round(y * 0.8) * 5 + Math.round(z * 0.8) * 7 + 90) % 11 === 0 ? burrL : burrC);
}
function build(t, u, ph) {
  const sway = Math.sin(ph * 2) * 1.2;
  const hit = u > 0.36 ? Math.sin((u - 0.36) * 40) * Math.max(0, 1 - (u - 0.36) * 3.5) : 0;
  const bx = -9, by = 10;
  // 植物
  S.cyl(bx, by, 0, 3, 7, 7.4, pot);
  S.tube([[bx, by, 2], [bx, by, 16], [bx - 2 + sway, by - 2, 29]], 1.4, stemC);
  S.tube([[bx, by, 15], [bx + 7 + sway, by - 4, 24]], 1.1, stemC);
  S.tube([[bx, by, 10], [bx + 5, by + 5 + sway, 14]], 1, stemC);
  S.ell(bx - 7, by + 1, 14, 7, 4, 1.4, leafC, (x, y) => Math.abs(y - by - 1) < 0.55 ? vein : leafC);
  S.ell(bx + 2, by + 8, 7, 4, 7, 1.4, leafC, (x) => Math.abs(x - bx - 2) < 0.55 ? vein : leafC);
  burr([bx - 2 + sway, by - 2, 31], 5.6, 0.2);
  burr([bx + 8 + sway, by - 4, 24], 5, 0.7);
  burr([bx + 6, by + 5 + sway, 17], 4.8, 0.4);
  // 布切れ（波打つ立て掛け）
  S.rod([-2, -13, 37], [24, -13, 37], 1.3, 1.3, stemC);
  for (const x of [-1, 23]) { S.cyl(x, -13, 0, 37, 1.2, 1.2, stemC); S.box(x, -13, 1, 2.4, 3, 1, pot); }
  const wave = x => Math.sin(x * 0.45) * 1.6 + hit * 2.4 * Math.max(0, 1 - Math.abs(x - 12) / 14);
  for (let x = 1; x < 21; x += 2.5) {
    const y = -12 + wave(x + 1.25), bot = 7 + (Math.round(x / 2.5) % 3) * 1.6;
    S.box(x + 1.25, y, (36 + bot) / 2, 1.4, 1.2, (36 - bot) / 2, cloth, (px, py, pz, nx, ny) => {
      if (pz > 31 && pz < 32.6 && Math.floor(px / 2) % 2) return stitch;
      if ((Math.round(px - pz) + 80) % 4 === 0) return weave;
      return Math.sin(px * 0.45) < -0.3 ? fold : cloth;
    });
  }
  // 跳ぶ一粒
  const home = [bx - 1 + sway, by - 8, 38], stuck = [12, -12 + wave(12) + 6, 24];
  const arc = v => [0, 1, 2].map(i => home[i] + (stuck[i] - home[i]) * v + (i === 2 ? Math.sin(v * Math.PI) * 10 : 0));
  if (u < 0.18) burr([home[0] + (t % 2) * 0.7, home[1], home[2]], 4.6, 0);
  else if (u < 0.36) {
    const v = (u - 0.18) / 0.18;
    burr(arc(v), 4.6, v * 7);
    for (let k = 1; k < 4; k++) if (v > k * 0.1) { const q = arc(v - k * 0.1); S.dot(q[0], q[1], q[2], white, 2, true); }
  } else if (u < 0.78) {
    burr(stuck, 4.6, 7);
    if (u < 0.46) { S.spark(2, -6, 30, 2, white, gold); S.spark(22, -8, 26, 2, white, gold); }
  } else if (u < 0.9) {
    const v = (u - 0.78) / 0.12;
    burr([stuck[0], stuck[1] + v * 2, stuck[2] - v * v * 20], 4.6 - v * 2.4, 7 + v * 3);
  }
  if (u >= 0.8) burr(home, 1.2 + ease((u - 0.8) / 0.2) * 3.4, 0);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return burr_seeds_iso;
},
function(){
const cinnabar_iso = (() => {
  // 朱色の辰砂結晶　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 55, K = 0.945;
const rock = ramp("#dfe2ee", 0.5), rock2 = ramp("#b7bccd", 0.55), red = ramp("#c81830"), lit = ramp("#f04a40", 0.45), side = ramp("#e8303a"), white = flat("#ffffff"), pink = flat("#ffb4bc"), dust = flat("#d02432"), dust2 = flat("#ec4a3c"), grain = flat("#9aa3bd");

function crystal(id, active, t, base, tip, r, spin) {
  const d = [0, 1, 2].map(i => tip[i] - base[i]), l = Math.hypot(d[0], d[1], d[2]), on = active === id;
  const M = mul(Rz(Math.atan2(d[1], d[0])), mul(Ry(Math.acos(d[2] / l)), Rz(spin)));
  S.group(M, [0, 0, 0], base, () => {
    const F = [[0, 0, -1, 0]];
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU, c = Math.cos(a), s = Math.sin(a);
      F.push([c, s, 0, r]);
      F.push([c * 0.8, s * 0.8, 0.6, r * 0.8 + (l - r * 1.3) * 0.6]);
    }
    const G = F.map(f => [f[0], f[1], f[2], f[3] - f[2] / Math.hypot(f[0], f[1], f[2]) * l / 2]);
    S.poly(0, 0, l / 2, G, Math.hypot(l / 2, r * 1.2) + 1, on ? lit : red, (x, y, z) => {
      const a = Math.atan2(y, x) + TAU, e = Math.abs((a % (TAU / 6)) - TAU / 12);
      if (e > TAU / 12 - 0.13) return on ? white : side;
      return on ? lit : red;
    }, corners(0, 0, l / 2, r * 1.16, r * 1.16, l / 2));
  });
  if (on) S.spark(tip[0] + 1, tip[1] + 2, tip[2] - 2, t % 8 < 2 || t % 8 > 5 ? 1 : 3, white, pink);
}
function build(t, u, ph) {
  // 白い母岩
  const facet = (x, y, z) => (Math.round(x) * 7 + Math.round(y) * 5 + Math.round(z) * 3 + 200) % 19 === 0 ? grain : rock;
  S.poly(0, 0, 4, [[0, 0, -1, 4], [0, 0, 1, 7], [1, 0, 0.6, 19], [-1, 0, 0.5, 18], [0, 1, 0.6, 17], [0, -1, 0.5, 17], [1, 1, 0.3, 18], [-1, 1, 0.8, 19], [1, -1, 0.7, 19], [-1, -1, 0.4, 19]], 25, rock, facet);
  S.poly(11, 12, 3, [[0, 0, -1, 3], [0.2, 0.3, 1, 5], [1, 0.2, 0.4, 7], [-1, 0.3, 0.5, 7], [0.2, 1, 0.5, 7], [-0.3, -1, 0.4, 7]], 14, rock2);
  S.poly(-13, 8, 4, [[0, 0, -1, 4], [-0.3, 0, 1, 6], [1, 0.3, 0.4, 6], [-1, 0, 0.5, 6], [0, 1, 0.3, 6], [0, -1, 0.4, 6]], 13, rock2);
  const active = Math.floor(t / 8) % 6;
  crystal(0, active, t, [-7, 3, 9], [-21, 9, 25], 4.8, 0.3);
  crystal(1, active, t, [6, -5, 9], [15, -18, 29], 5.2, 0.6);
  crystal(2, active, t, [-2, -3, 9], [-5, -5, 45], 7.4, 0.15);
  crystal(3, active, t, [-6, 9, 9], [-10, 17, 22], 4, 0.9);
  crystal(4, active, t, [9, 1, 9], [20, -1, 22], 4.2, 0.2);
  crystal(5, active, t, [3, 7, 9], [7, 11, 24], 4.6, 0.55);
  S.ell(-15, 14, 3, 3.4, 3.4, 3, red);
  S.ell(17, 13, 2.6, 2.8, 2.8, 2.4, red);
  // 朱の粉
  for (let k = 0; k < 9; k++) {
    const a = (u * 2 + k * 0.37) % 1, left = k % 2;
    const s = (left ? -1 : 1) * (21 + (k % 4) + Math.sin(a * 7 + k));
    const x = s * 0.72, y = -s * 0.72, z = 36 - a * 30 - (k % 3) * 2;
    S.dot(x, y, z, k % 3 ? dust : dust2, k % 3 ? 1 : 2);
    if (a < 0.5) S.dot(x, y, z + 1.6, dust2);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cinnabar_iso;
},
function(){
const donation_bus_iso = (() => {
  // 献血の移動バス　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 58, K = 1;
const body = ramp("#eef2fa", 0.42), red = ramp("#d02432"), dred = ramp("#a3162a"), glass = ramp("#5cc0f2", 0.45), glint = flat("#bdefff"), frame0 = ramp("#4e536e"), tire = ramp("#34354a"), hub = ramp("#c8d0e0"), warm = ramp("#ffd07a", 0.3), skin = ramp("#f2b48c", 0.3), hair = ramp("#74391f"), coat = ramp("#ffffff", 0.3), ink = flat("#251728"), white = flat("#ffffff"), amber = flat("#ffc234"), lampY = flat("#ffe06a"), pink = flat("#ff7a62");

function build(t, u, ph) {
  const hop = Math.max(0, Math.sin(ph * 2)) * 3.4, door = ease(Math.sin(ph) * 1.6), bounce = t % 8 < 4 ? 0 : 1;
  S.box(0, 0, 19, 24, 10, 13, body, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return body;
    if (z < 8.4) return dred;
    if (z < 11.6) return red;
    if (nx > 0.5) {
      if (z > 18 && z < 29 && Math.abs(y) < 8) return y + z < 24 ? glass : (Math.abs(y - z + 24) < 1 ? glint : glass);
      return z < 16 && Math.abs(y) > 5.6 && Math.abs(y) < 8.6 ? lampY : body;
    }
    if (ny > 0.5) {
      // 窓
      if (x > 13 && x < 21 && z > 19 && z < 29) return Math.abs(x - z + 8) < 1 ? glint : glass;
      // 扉の中
      if (x > 0 && x < 11 && z > 8.4 && z < 27) {
        if (door <= 0) return body;
        if (Math.hypot(x - 5.5, z - 20) < 3) return z > 21 ? hair : (Math.abs(Math.abs(x - 5.5) - 1.3) < 0.6 && z > 19 ? ink : skin);
        if (z < 17.5 && Math.abs(x - 5.5) < 4) return Math.abs(x - 5.5) < 0.8 && z > 12 && z < 16 || Math.abs(z - 14) < 0.8 && Math.abs(x - 5.5) < 2 ? red : coat;
        return warm;
      }
      // ハート
      const hx = x + 6.8, hz = z - 18 - bounce;
      if (Math.hypot(hx - 2, hz - 1.4) < 2.6 || Math.hypot(hx + 2, hz - 1.4) < 2.6 || (hz <= 1.4 && hz > -4.4 && Math.abs(hx) < (hz + 4.4) * 0.76)) return Math.hypot(hx + 2.4, hz - 2) < 1 ? white : red;
      // 雫の印
      const dx = x + 17, dz = z - 17 - hop;
      if (Math.hypot(dx, dz) < 4.6 || (dz > 0 && dz < 10 && Math.abs(dx) < (10 - dz) * 0.5)) return Math.hypot(dx + 1.8, dz - 0.6) < 1.2 ? white : red;
    }
    return body;
  });
  S.box(-4, 0, 34, 11, 7, 2.2, body, (x, y, z, nx, ny) => ny > 0.5 && Math.abs(z - 34) < 0.8 ? red : body);
  S.box(13, 0, 33.4, 3, 4, 1.4, t % 12 < 6 ? warm : red);
  // 扉板（横にすべる）
  const w = 11 - door * 8.4;
  S.box(11 - w / 2, 10.4, 17.6, w / 2, 0.7, 9.4, body, (x, y, z) => {
    if (x < 11 - w + 0.8) return frame0;
    if (w > 5 && z > 18 && z < 25 && x > 11 - w + 2 && x < 9.4) return glass;
    return x > 8.6 && x < 10 && Math.abs(z - 15) < 1.4 ? frame0 : body;
  });
  // 張り出し日よけ
  S.prx(1, 15, [[9, 31.6], [14, 28.8], [14, 30.4], [9, 33.2]], red, x => Math.floor((x - 1) / 3.5) % 2 ? coat : red);
  for (let x = 1.6; x < 15; x += 1) if (Math.floor((x - 1) / 3.5) % 2 === 0) S.dot(x, 14.2, 28, dred, 1);
  // 車輪
  for (const x of [-15, 15]) {
    for (const y of [-9.4, 9.4]) {
      S.rod([x, y - 2, 6], [x, y + 2.4, 6], 6, 6, tire);
      S.rod([x, y + 1, 6], [x, y + 3, 6], 2.8, 2.8, hub);
    }
    const a = u * TAU * 2;
    S.dot(x + Math.cos(a) * 1.8, 12.6, 6 + Math.sin(a) * 1.8, frame0, 1, true);
    S.dot(x - Math.cos(a) * 1.8, 12.6, 6 - Math.sin(a) * 1.8, frame0, 1, true);
  }
  if (hop > 1.2) for (let k = 0; k < 3; k++) { S.dot(-23 + k, 10.6, 30 + hop - k, pink, 1, true); S.dot(-11 - k, 10.6, 30 + hop - k, pink, 1, true); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return donation_bus_iso;
},
function(){
const spherical_gas_tank_iso = (() => {
  // 球形のガス貯蔵タンク　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 59, K = 0.986;
const tank = ramp("#64a89a", 0.5), band = ramp("#3c7a73"), shine = ramp("#9ad2bd", 0.45), hi = ramp("#d9f5e4", 0.3), steel = ramp("#c8d0e0", 0.5), dsteel = ramp("#6f7796"), ground = ramp("#8f97b0"), stair = ramp("#ffc234"), rail = flat("#98a2bf"), red = ramp("#e83a44"), redOff = ramp("#6e0f1e"), white = flat("#ffffff"), glow = flat("#ff7a62");

function build(t, u, ph) {
  const r = 17.5, cz = 29;
  S.cyl(0, 0, 0, 3, 22, 22, ground);
  // 脚と筋交い
  const legs = [];
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * TAU + 0.39, x = Math.cos(a) * 15.6, y = Math.sin(a) * 15.6;
    legs.push([x, y]);
    S.cyl(x, y, 3, 26, 1.7, 1.7, steel);
    S.cyl(x, y, 3, 4.6, 2.8, 2.8, dsteel);
  }
  legs.forEach((p, k) => {
    const q = legs[(k + 1) % 8];
    S.line([p[0], p[1], 6], [q[0], q[1], 20], dsteel);
    S.line([q[0], q[1], 6], [p[0], p[1], 20], dsteel);
  });
  // 球体と回る反射
  S.ell(0, 0, cz, r, r, r, tank, (x, y, z) => {
    const a = ((Math.atan2(y, x) - u * Math.PI) % Math.PI + Math.PI) % Math.PI;
    if (Math.abs(z - cz + 2) < 1.2) return band;
    if (Math.abs(z - cz + 4) < 0.8) return hi;
    if (z < cz + 15 && a < (Math.abs(z - cz - 6) < 8 ? 0.26 : 0.1)) return a < 0.07 ? hi : shine;
    return tank;
  });
  S.dot(-8, 7, cz + 16, white, 2);
  // 巻き階段と手すり
  let prev = null;
  for (let k = 0; k <= 18; k++) {
    const v = k / 18, z = 10 + v * 37, a = 2.75 - v * 3;
    const w = Math.sqrt(Math.max(0, r * r - (z - cz) * (z - cz))) + 1.8;
    const x = Math.cos(a) * Math.max(w, 6), y = Math.sin(a) * Math.max(w, 6);
    S.box(x, y, z, 1.8, 1.8, 0.8, stair);
    if (k % 3 === 0) S.line([x * 1.1, y * 1.1, z], [x * 1.1, y * 1.1, z + 4.5], rail);
    const q = [x * 1.1, y * 1.1, z + 4.5];
    if (prev) S.line(prev, q, rail);
    prev = q;
  }
  // 頂部の手すりと灯
  S.cyl(0, 0, cz + r - 1.4, cz + r + 1, 7, 7, dsteel);
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * TAU, x = Math.cos(a) * 6.4, y = Math.sin(a) * 6.4;
    S.line([x, y, cz + r + 1], [x, y, cz + r + 4], rail);
    S.line([x, y, cz + r + 4], [Math.cos(a + TAU / 8) * 6.4, Math.sin(a + TAU / 8) * 6.4, cz + r + 4], rail);
  }
  const on = t % 16 < 8;
  S.cyl(0, 0, cz + r + 1, cz + r + 3, 2.4, 2.4, dsteel);
  S.ell(0, 0, cz + r + 4.4, 2.6, 2.6, 2.4, on ? red : redOff);
  if (on) for (const s of [-1, 1]) { S.dot(s * 3, -s * 3, cz + r + 5, glow, 1, true); S.dot(s * 3.8, -s * 3.8, cz + r + 5, glow, 1, true); S.dot(s * 3, -s * 3, cz + r + 7, glow, 1, true); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spherical_gas_tank_iso;
},
function(){
const vanishing_message_iso = (() => {
  // 消えるメッセージ　12fps・48コマ（アイソメトリック立体）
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

const OX = 39, OY = 57, K = 0.904;
const bubble = ramp("#2f83d8"), face = ramp("#4aa4ee", 0.4), dotC = ramp("#eef4ff", 0.3), text1 = flat("#ffffff"), text2 = flat("#bdefff"), part1 = ramp("#5cc0f2", 0.4), part2 = ramp("#2f83d8"), rim = ramp("#eef2fa", 0.4), dial = flat("#c8d0e0"), ring = flat("#f47a24"), low = flat("#d02432"), core = flat("#ffffff"), hand = flat("#34354a");

function inBubble(x, z) {
  const qx = Math.max(Math.abs(x) - 14, 0), qz = Math.max(Math.abs(z - 30) - 8, 0);
  if (qx * qx + qz * qz <= 81) return true;
  return z <= 15 && z > 2 && x > -17 + (15 - z) * -0.2 && x < -17 + (z - 2) * 0.95;
}
function build(t, u, ph) {
  const gone = u < 0.2 ? 0 : u < 0.62 ? (u - 0.2) / 0.42 : u < 0.72 ? 1 : u < 0.94 ? 1 - (u - 0.72) / 0.22 : 0;
  const edge = 26 - gone * 56;
  const lim = (x, z) => x + ((Math.round(z) * 7) % 5) - 2 < edge;
  const dots = t % 24;
  if (gone < 1) S.box(0, 0, 22, 23.5, 3.4, 21, bubble, (x, y, z, nx, ny, nz) => {
    if (!inBubble(x, z) || !lim(x, z)) return null;
    if (ny < 0.5) return bubble;
    if (z > 22 && z < 25.4 && x > -15 && x < 14) return text1;
    if (z > 15.6 && z < 19 && x > -15 && x < 5) return text2;
    return face;
  });
  for (let k = 0; k < 3; k++) {
    const x = -11 + k * 11, up = Math.floor(dots / 4) === k ? 1.6 : 0;
    if (x + 2 < edge) S.ell(x, 3.4, 32 + up, 3.3, 2.4, 3.3, dotC);
  }
  // 粒になった部分
  if (gone > 0) {
    for (let z = 8; z < 40; z += 4.5) for (let x = -20; x <= 22; x += 4.5) {
      if (!inBubble(x, z) || x < edge) continue;
      const d = (x - edge) / 18;
      if (d >= 1) continue;
      const s = 1.8 * (1 - d * 0.7);
      S.box(x + d * 6 + Math.sin(z + d * 5) * 1.6, 0, z + d * 10 + Math.cos(x) * d * 3, s, s, s, (Math.round(x + z) % 3) ? part1 : part2);
    }
  }
  // 時計の輪
  const left = 1 - (u < 0.62 ? u / 0.62 : u < 0.72 ? 1 : 1 - (u - 0.72) / 0.28);
  const cx = 21, cz = 11;
  S.group(Rx(-Math.PI / 2), [cx, 10, cz], null, () => {
    S.cyl(cx, 10, cz - 2.4, cz + 2.4, 11, 11, rim, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return rim;
      const dx = x - cx, dz = y - 10, d = Math.hypot(dx, dz), a = (Math.atan2(dx, -dz) + TAU) % TAU;
      const h = (1 - left) * TAU;
      if (d > 9.6) return rim;
      if (d > 5.8) return a >= (1 - left) * TAU ? (left < 0.3 ? low : ring) : dial;
      if (Math.abs(dx) < 0.8 && dz < 0.6 && dz > -5) return hand;
      const along = dx * Math.sin(h) - dz * Math.cos(h), across = dx * Math.cos(h) + dz * Math.sin(h);
      return along > -0.6 && along < 4.6 && Math.abs(across) < 0.8 ? hand : core;
    });
  });
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return vanishing_message_iso;
},
function(){
const ups_battery_iso = (() => {
  // 無停電電源装置　12fps・48コマ（アイソメトリック立体）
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

const OX = 42, OY = 59, K = 0.917;
const box0 = ramp("#4a4f6c", 0.5), edge = ramp("#6f7796"), slot = ramp("#c8d0e0", 0.45), hole = flat("#120b18"), panel = flat("#1c1c2c"), off = flat("#34354a"), green = flat("#74d06a"), greenL = flat("#c2f29a"), greenD = flat("#3aa855"), amber = flat("#ffc234"), amberL = flat("#ffe06a"), cable = ramp("#34354a"), lampOn = ramp("#ff9f3a", 0.4), lampOff = ramp("#8c2f10"), led = ramp("#3aa855"), ledOff = ramp("#6f7796"), bolt = ramp("#ffc234", 0.4), spark = flat("#ffffff"), gold = flat("#ffe06a"), dead = ramp("#8f97b0");

function build(t, u, ph) {
  const power = u >= 0.2 && u < 0.85;
  const bars = !power ? 1 : Math.min(5, 1 + Math.floor((u - 0.2) / 0.1));
  for (const x of [-15, 15]) for (const y of [-9, 9]) S.box(x, y, 1.5, 3.4, 3, 1.5, cable);
  S.tube([[-18, 0, 12], [-23, 2, 9], [-23, 7, 2], [-19, 15, 2]], 1.7, cable);
  S.box(-18.6, 0, 12, 1.4, 3, 3, edge);
  S.box(0, 0, 14, 19, 12, 11, box0, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.abs(x) > 17.4 || Math.abs(y) > 10.6 ? edge : box0;
    if (nx > 0.5) return Math.abs(y) < 8 && z > 7 && z < 19 && Math.floor(z / 2.4) % 2 ? panel : box0;
    if (z > 23.6) return edge;
    // 電池の目盛り
    if (x > -16 && x < 7 && z > 10 && z < 21) {
      if (x < -15 || x > 6 || z < 11 || z > 20) return edge;
      const k = Math.floor((x + 14.5) / 4), in0 = (x + 14.5) - k * 4 < 3;
      if (k < 0 || k > 4 || !in0 || z < 12 || z > 19) return panel;
      if (k >= bars) return off;
      if (z > 17.2) return power ? greenL : amberL;
      return z < 13.8 && power ? greenD : (power ? green : amber);
    }
    if (x > 6 && x < 8.4 && z > 13 && z < 18) return edge;
    if (z > 5 && z < 7.6 && x > -14 && x < 5) return Math.floor(x + 20) % 3 ? panel : box0;
    return box0;
  });
  // 上面の差込口
  for (const x of [-11, 0, 11]) {
    S.box(x, -1, 25.6, 4.2, 6, 0.7, slot, (px, py, pz, nx, ny, nz) => nz > 0.5 && Math.abs(Math.abs(px - x) - 1.6) < 0.7 && Math.abs(py + 1) < 2.6 ? hole : slot);
  }
  // 灯
  const blink = t % 10 < 5;
  S.ell(13, 12, 17, 3.2, 2, 3.2, blink ? lampOn : lampOff);
  if (blink) { S.dot(13, 14, 22, amber, 1, true); S.dot(18, 13, 17, amber, 1, true); S.dot(17, 13.4, 21, amber, 1, true); }
  S.ell(13, 12, 8, 2.4, 1.6, 2.4, power ? led : ledOff);
  // 稲妻の印
  if (power && !(u < 0.3 && t % 2)) {
    const lift = u < 0.32 ? 1.4 : 0;
    S.pry(-1.8, 1.8, [[2, 57 + lift], [10, 57 + lift], [3, 46 + lift], [-10, 44 + lift]], bolt);
    S.pry(-1.8, 1.8, [[-3, 47 + lift], [11, 47 + lift], [-5, 32 + lift]], bolt);
    S.spark(-17, 0, 40, t % 8 < 4 ? 3 : 1, spark, gold);
    S.spark(17, 0, 40, t % 8 < 4 ? 1 : 3, spark, gold);
  } else if (!power) {
    S.pry(-1.2, 1.2, [[2, 55], [10, 55], [3, 46], [-10, 44]], dead);
    S.pry(-1.2, 1.2, [[-3, 47], [11, 47], [-5, 34]], dead);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ups_battery_iso;
}
]);
