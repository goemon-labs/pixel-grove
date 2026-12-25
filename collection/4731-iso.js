window.pixelBatch("4731-iso",[
function(){
const stroopwafel_iso = (() => {
  // ストロープワッフル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 38; OY = 57; edge = 4; K = 0.96;
  const teal = ramp("#2b968a"), coffee = ramp("#6a3018"), wafer = ramp("#e4a04c"), waferLo = ramp("#b06c2c"), syrup = ramp("#e87d1e"), band = ramp("#f4e8d0");
  function build(t, S) {
    const ph = t * TAU / N, stretch = 0.5 - 0.5 * Math.cos(ph);
    const hr = [[11, -11, 16], [16, -16, 14], [18, -18, 10], [16, -16, 6], [11, -11, 4]];
    S.tube(hr, 2.6, 2.6, teal);
    S.lathe(0, 0, [[0, 11], [3, 14], [20, 16]], teal, (x, y, z, nx, ny, nz) => (nz > 0.5 && z > 19 && x * x + y * y < 190 ? coffee : z > 7 && z < 9.5 && nz < 0.5 ? band : teal));
    const grid = (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return waferLo;
      if (x * x + y * y > 340) return wafer;
      const a = ((x + 100) % 6), b = ((y + 100) % 6);
      return a < 1.3 || b < 1.3 ? waferLo : wafer;
    };
    S.cyl(0, 0, 21, 25, 21, 21, wafer, grid);
    S.cyl(0, 0, 25, 27.5, 20.3, 20.3, syrup);
    for (const [a, base, amp, r] of [[1.75, 3, 8, 1.7], [0.7, 5, 11, 2], [-0.15, 2, 5, 1.5]]) {
      const x = Math.cos(a) * 20.6, y = Math.sin(a) * 20.6, z = 26 - base - amp * stretch;
      S.rod([x, y, 26], [x, y, z], 1.4, 1, syrup);
      S.ell(x, y, z - 1, r, r, r * 1.2, syrup);
      S.dot(x + 1.4, y + 1.4, z, "#fff09a", true);
    }
    S.cyl(0, 0, 27.5, 31.5, 21, 21, wafer, grid);
    S.ln([-12, 6, 32], [-9, 10, 32], "#ffffff");
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 12; k++) {
        const u = (k / 12 + t / N * 2 + i * 0.33) % 1;
        const y = 25 - u * 21, x = 29 + i * 11 + Math.round(Math.sin(u * 7 - ph + i) * 2);
        S.at(x, y, u > 0.65 ? "#b6bcd6" : "#dfe2f2");
        if (u < 0.55) S.at(x + 1, y, "#ffffff");
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stroopwafel_iso;
},
function(){
const naked_mole_rat_iso = (() => {
  // ハダカデバネズミ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 39; OY = 49; edge = 9; K = 0.88;
  const skin = ramp("#f0a0a0", 0.5), skinLo = ramp("#d87c86", 0.5), pink = ramp("#e8808c"), tooth = ramp("#f6f4ee", 0.35), dark = flat("#3a1c28"), white = flat("#ffffff"), soil = ramp("#7c4426"), soilHi = ramp("#a5602a");
  function build(t, S) {
    const ph = t * TAU / N, dig = Math.sin(ph * 4), tw = t % 12 < 6 ? 0 : 1;
    const grain = (x, y, z) => (((Math.floor(x * 0.7) * 7 + Math.floor(y * 0.7) * 13) % 11 + 11) % 11 < 2 ? soilHi : soil);
    S.ell(0, 0, 0, 24, 15, 3.2, soil, grain);
    S.ell(-19, 8, 2, 8, 7, 5, soil, grain);
    const wr = x => (Math.abs(((x + 40) % 7) - 3.5) < 0.6 ? skinLo : skin);
    S.tube([[-19, 0, 13], [-25, 0, 15], [-27, 0, 20 + Math.sin(ph * 2) * 1.5], [-25, 0, 25 + Math.sin(ph * 2) * 2]], 2.4, 1, skinLo);
    for (const s of [-1, 1]) {
      S.rod([-12, s * 7, 12], [-9, s * 10, 3], 4.2, 2.6, skinLo);
      S.ell(-6, s * 10, 3, 4, 2.6, 1.8, skin);
    }
    S.ell(-8, 0, 14, 14, 11, 11, skin, wr);
    S.ell(3, 0, 15, 10, 9.5, 9.5, skin, wr);
    S.ell(13, 0, 18, 10, 9.5, 9, skin);
    S.ell(21, 0, 15.5 + tw * 0.4, 6.6, 6.5, 5.6, skinLo);
    S.ell(26, 0, 16 + tw, 2.6, 3.4, 2.8, pink);
    S.dot(28.6, 1.4, 16.6 + tw, "#6a2034"); S.dot(27.6, -1.6, 17 + tw, "#6a2034");
    for (const s of [-1, 1]) {
      S.ell(9, s * 7.5, 26, 2.2, 2.6, 3, skinLo);
      if (t % 48 > 44) S.ln([18, s * 8, 21], [21, s * 7, 21], "#3a1c28", true);
      else {
        S.ell(19, s * 7.4, 21, 1.7, 1.7, 1.7, dark);
        S.dot(20, s * 8.2, 22, "#ffffff", true);
      }
      S.box(24.5, s * 1.7, 8.5, 1.2, 1.3, 3.6, tooth);
    }
    for (let k = 0; k < 3; k++) S.ln([24, 5, 14 + k], [27, 13, 11 + k * 4 + tw * (k - 1)], "#fff0e8", true);
    // 前足で土をかく
    for (const s of [-1, 1]) {
      const d = s > 0 ? dig : -dig;
      const hx = 16 + d * 4, hz = 4 + Math.max(0, d) * 3;
      S.rod([7, s * 7, 12], [hx, s * 10, hz], 3.6, 2.4, skinLo);
      for (let k = -1; k <= 1; k++) S.rod([hx, s * 10 + k * 1.6, hz], [hx + 4, s * 10.5 + k * 2.6, hz - 1.5], 1, 0.8, skin);
    }
    for (let i = 0; i < 6; i++) {
      const u = (t / N * 4 + i / 6) % 1;
      const x = 14 - u * (20 + i * 2), y = 13 + (i % 3) * 2, z = 3 + Math.sin(u * Math.PI) * (9 + (i % 3) * 3);
      S.dot(x, y, z, "#a5602a"); S.dot(x + 1, y, z, "#5c2c18");
      if (i % 2) S.dot(x, y, z - 1, "#5c2c18");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return naked_mole_rat_iso;
},
function(){
const rokurokubi_iso = (() => {
  // ろくろ首　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 64; edge = 5; K = 0.87;
  const kimono = ramp("#ec8b98"), kimonoLo = ramp("#d46c86"), obi = ramp("#2b347c"), gold = ramp("#e2a526"), skin = ramp("#ffd0ac", 0.4), hair = ramp("#3a3050", 0.6), red = ramp("#d4323a"), white = ramp("#fffaec", 0.3), dark = flat("#251728"), pink = flat("#f08890");
  function build(t, S) {
    const ph = t * TAU / N, s = Math.sin(ph), ext = 0.5 - 0.5 * Math.cos(ph);
    const flower = (x, y, z) => {
      const a = Math.atan2(y, x);
      const u = ((a * 14 + z * 0.4 + 200) % 9) - 4.5, v = ((z + Math.floor((a * 14 + 200) / 9) * 4) % 9 + 9) % 9 - 4.5;
      return Math.abs(u) + Math.abs(v) < 1.7 ? (Math.abs(u) + Math.abs(v) < 0.6 ? gold : white) : kimono;
    };
    S.lathe(0, 0, [[0, 15], [7, 11.5], [17, 9], [21, 5]], kimono, (x, y, z) => {
      const a = x - y;
      if (z > 14.5 && x + y > 0 && Math.abs(a - (z - 18) * 1.6) < 1.6) return red;
      if (z > 14.5 && x + y > 0 && Math.abs(a + (z - 18) * 1.6) < 1.6) return white;
      return flower(x, y, z);
    });
    S.cyl(0, 0, 9, 14.5, 11.3, 10.3, obi, (x, y, z) => (Math.abs(z - 11.7) < 0.8 ? gold : obi));
    for (const k of [-1, 1]) {
      S.rod([k * 6, -k * 6, 17], [k * 11, -k * 11, 9], 3.6, 4.6, kimonoLo);
      S.ell(k * 12, -k * 12, 6, 2.2, 2.2, 2, skin);
    }
    // 伸びてうねる首
    const hu = s * 6, hz = 44 + ext * 5;
    const side = (a, z) => [a * 0.72, -a * 0.72, z];
    const p0 = [0, 20], p1 = [17 - s * 5, 27], p2 = [-17 + s * 5, 29 + ext * 3], p3 = [hu, hz - 6];
    const neck = [];
    for (let i = 0; i <= 10; i++) {
      const q = i / 10, r = 1 - q;
      const f = k => r * r * r * p0[k] + 3 * r * r * q * p1[k] + 3 * r * q * q * p2[k] + q * q * q * p3[k];
      neck.push(side(f(0), f(1)));
    }
    S.tube(neck, 3.4, 3.1, skin);
    const H = side(hu, hz);
    S.xf(Rz(0.55), H, [0, 0, 0]);
    const [cx, cy, cz] = H;
    S.ell(cx, cy, cz, 10, 10.5, 10, skin, (x, y, z) => {
      const dx = x - cx, dy = y - cy, dz = z - cz;
      if (dx < 3.5 || dz > 5.6 - Math.abs(Math.abs(dy) - 3) * 0.5 || (Math.abs(dy) > 7.6 && dz > -5)) return hair;
      return skin;
    });
    S.ell(cx - 3, cy, cz + 10, 5.6, 5.6, 4, hair);
    for (const k of [-1, 1]) {
      S.rod([cx + 1, cy + k * 9, cz], [cx - 1, cy + k * 10, cz - 9], 2.8, 1.8, hair);
      if (t % 24 > 17) { S.ln([cx + 10, cy + k * 2.6, cz], [cx + 9.6, cy + k * 4, cz + 1.2], "#251728"); S.ln([cx + 9.6, cy + k * 4, cz + 1.2], [cx + 9, cy + k * 5.4, cz], "#251728"); }
      else {
        for (const [dy, dz] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]) S.dot(cx + 10, cy + k * 3.4 + dy * 0.9, cz - 0.6 + dz, "#251728");
        S.dot(cx + 10.4, cy + k * 3.4 + 0.9, cz + 1.4, "#ffffff");
      }
      S.ln([cx + 9.4, cy + k * 5, cz - 2.6], [cx + 9, cy + k * 6.4, cz - 2.6], "#f08890");
    }
    S.ln([cx + 10, cy - 1.6, cz - 4], [cx + 10, cy, cz - 5], "#a81e2e");
    S.ln([cx + 10, cy, cz - 5], [cx + 10, cy + 1.6, cz - 4], "#a81e2e");
    S.rod([cx - 2, cy + 4, cz + 9], [cx - 5, cy + 13, cz + 12], 0.8, 0.8, gold);
    S.ell(cx - 1, cy + 6, cz + 10.5, 2.6, 2.6, 2.6, red);
    S.ln([cx - 5, cy + 13, cz + 11], [cx - 5 + s, cy + 13, cz + 6], "#ffcb3d");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rokurokubi_iso;
},
function(){
const mongolian_deel_iso = (() => {
  // モンゴルのデール　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 62; edge = 8;
  const blue = ramp("#3465c4"), blueLo = ramp("#2a4aa4"), gold = ramp("#e2a526"), orange = ramp("#e87d1e"), red = ramp("#d4323a"), dark = flat("#1c2466");
  function build(t, S) {
    const ph = t * TAU / N;
    const wv = x => Math.sin(ph * 2 - x * 0.2) * 2.6 * Math.max(0, (x + 18) / 36);
    for (const s of [-1, 1]) {
      const w = Math.sin(ph * 2 - s * 4) * 1.6 * (s > 0 ? 1.3 : 0.7);
      S.prism([[s * 8, -4, 45], [s * 16, -4, 41], [s * 27, -4, 19 + w], [s * 20, -4, 14 + w], [s * 9, -4, 32]], [0, 8, 0], blue);
      S.prism([[s * 27.3, -4.4, 19.4 + w], [s * 20, -4.4, 14.4 + w], [s * 21.8, -4.4, 10.6 + w], [s * 28.8, -4.4, 15.6 + w]], [0, 8.8, 0], gold);
    }
    // 裾がなびく身頃
    for (let i = 0; i < 12; i++) {
      const x0 = -18 + i * 3, x1 = x0 + 3.05, xm = x0 + 1.5;
      const bot = 3 + wv(xm), dy = Math.sin(ph * 2 - i * 0.9) * 1.1 + (i % 4 < 2 ? 0.7 : -0.7);
      const hem = (x, y, z) => {
        if (z < bot + 2.6) return gold;
        return blue;
      };
      const half = Math.min(1, Math.abs(xm) / 18);
      S.prism([[x0, -5 + dy, bot], [x1, -5 + dy, bot], [x1 * 0.62, -5, 26], [x0 * 0.62, -5, 26]], [0, 10 - half, 0], i % 4 === 3 ? blueLo : blue, (x, y, z) => (z < bot + 2.8 ? gold : i % 4 === 3 ? blueLo : blue));
    }
    S.prism([[-11.4, -5, 25], [11.4, -5, 25], [12, -5, 43], [7, -5, 47], [-7, -5, 47], [-12, -5, 43]], [0, 10, 0], blue, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        const lx = z > 38 ? (47 - z) * 1.15 : 10.4;
        if (z > 25 && (Math.abs(x - lx) < 1.5 && z > 30)) return Math.abs(z - 42) < 1 || Math.abs(z - 36) < 1 ? red : gold;
      }
      return blue;
    });
    S.cyl(0, 0, 46, 52, 6.4, 5.8, blue, (x, y, z, nx, ny, nz) => (z > 50.4 ? (nz > 0.5 && x * x + y * y < 20 ? dark : gold) : Math.abs(x - y) < 1.2 && x + y > 0 ? gold : blue));
    S.box(0, 0, 27.5, 12, 6, 3.4, orange, (x, y, z) => (Math.abs(z - 27.5) < 0.6 ? red : orange));
    S.ell(-5, 6.6, 27.5, 3, 1.6, 3, gold);
    const a = Math.sin(ph * 2) * 2.4, b = Math.sin(ph * 2 - 1) * 2.4;
    S.rod([-6, 7, 26], [-9 + a, 8.5, 13], 1.6, 2.2, orange);
    S.rod([-3, 7, 26], [-2 + b, 8.5, 15], 1.5, 2, orange);
    for (let i = 0; i < 3; i++) {
      const u = (t / N * 2 + i / 3) % 1;
      const x = 3 + u * 14, y = [20, 68, 75][i];
      for (let k = 0; k < 7; k++) S.at(x + k, y + Math.round(Math.sin((k + u * 12) * 0.6)), k > 3 ? "#8ccc58" : "#62b84e");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mongolian_deel_iso;
},
function(){
const jambalaya_iso = (() => {
  // ジャンバラヤ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 36; OY = 51; edge = 4; K = 0.82;
  const pan = ramp("#362c48", 0.6), panHi = ramp("#5c5276"), inside = flat("#160e20"), rice = ramp("#e26c1e"), riceHi = ramp("#f8a234"), riceLo = ramp("#bd4a18");
  const saus = ramp("#b4242e"), meat = ramp("#ec8b98"), fat = flat("#fffaec"), shr = ramp("#f4764a"), shrLo = ramp("#d8482c"), green = ramp("#4ea446");
  function build(t, S) {
    const ph = t * TAU / N;
    S.rod([2, -22, 7], [6, -38, 12], 3, 2.8, pan, (x, y, z) => pan);
    S.cyl(0, 0, 0, 10, 20, 25, pan, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const d = x * x + y * y; return d > 540 ? panHi : inside; }
      return pan;
    });
    const grain = base => (x, y, z) => {
      const h = ((Math.floor(x * 0.8) * 13 + Math.floor(y * 0.8) * 29 + Math.floor(z) * 7) % 17 + 17) % 17;
      return h < 3 ? riceHi : h > 13 ? riceLo : base;
    };
    S.ell(0, 0, 10, 21, 21, 4.6, rice, grain(rice));
    S.ell(-2, -2, 12, 12, 12, 6, rice, grain(rice));
    for (const [x, y, z] of [[-13, 7, 15], [10, -10, 15], [2, 8, 16]]) {
      S.cyl(x, y, z - 2.5, z + 0.8, 4.6, 4.6, saus, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5) return saus;
        const d = Math.hypot(lx - x, ly - y);
        return d > 3.2 ? saus : Math.hypot(lx - x + 1, ly - y) < 1 ? fat : meat;
      });
    }
    for (const [x, y, z, a0, dir] of [[-3, -7, 19, 0.4, 1], [12, 5, 15, 2.6, -1], [-9, -6, 17, 3.6, 1]]) {
      const pts = [];
      for (let i = 0; i <= 6; i++) { const a = a0 + dir * i * 0.55; pts.push([x + Math.cos(a) * 5.4, y + Math.sin(a) * 5.4, z]); }
      S.tube(pts, 2.9, 1.3, [shr, shr, shrLo]);
      const e = pts[6], a = a0 + dir * 4.1;
      S.prism([e, [e[0] + Math.cos(a) * 5 + 2, e[1] + Math.sin(a) * 5 - 2, z + 1.5], [e[0] + Math.cos(a) * 5 - 2, e[1] + Math.sin(a) * 5 + 2, z + 1.5]], [0, 0, 1.5], saus);
    }
    for (const [x, y, z] of [[-16, -4, 13], [-1, -15, 14], [3, 0, 19], [15, -3, 13], [-3, 16, 12], [9, 13, 12], [-10, 1, 19]]) S.box(x, y, z, 2, 1.6, 1.3, green);
    for (let i = 0; i < 6; i++) {
      const u = (t + i * 8) % 16;
      const [x, y] = [[-17, 5], [-8, 12], [6, -3], [17, 2], [5, 18], [-2, 4]][i];
      const z = 16;
      if (u < 4) { S.dot(x, y, z, "#ffba50"); S.dot(x + 1, y, z, "#fff09a"); }
      else if (u < 8) { S.dot(x, y, z + 1, "#fff09a"); S.dot(x - 1, y, z, "#ffba50"); S.dot(x + 1, y - 1, z, "#ffba50"); S.dot(x, y, z + 3, "#ffcb3d"); }
    }
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 13; k++) {
        const u = (k / 13 + t / N * 2 + i * 0.33) % 1;
        const x = 18 + i * 17 + Math.round(Math.sin(u * 7 - ph + i * 2) * 2), y = 26 - u * 20 + (i === 1 ? -2 : 2);
        S.at(x, y, u > 0.6 ? "#b6bcd6" : "#d8def0");
        if (u < 0.5) S.at(x + 1, y, "#ffffff");
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jambalaya_iso;
},
function(){
const dyer_indigo_iso = (() => {
  // 藍染め職人　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 63; edge = 6; K = 0.93;
  const jar = ramp("#8a4a28"), rim = ramp("#a5602a"), indigo = ramp("#26388a"), shirt = ramp("#ecd6b4"), skin = ramp("#eea882"), blue = ramp("#3465c4"), band = ramp("#2b347c"), white = flat("#ffffff"), dark = flat("#251728"), hair = ramp("#4a2a20");
  const tones = ["#4fae64", "#34a090", "#3078b4", "#3454b8", "#283a90"].map(h => ramp(h, 0.5));
  const drips = ["#80d07c", "#66c4aa", "#58a0d4", "#5478d8", "#4c62c4"];
  function build(t, S) {
    const u = t / N, ph = u * TAU;
    let lift, tone;
    if (u < 0.25) { lift = u / 0.25; tone = 0; }
    else if (u < 0.85) { lift = 1; tone = Math.min(4, Math.floor((u - 0.25) / 0.11)); }
    else { lift = 1 - (u - 0.85) / 0.15; tone = 4; }
    const hz = 21 + lift * 15, tw = lift > 0.99 ? Math.round(Math.sin(ph * 4)) : 0;
    // 職人（甕の奥）
    S.cyl(-10, -10, 0, 30, 9.5, 8, shirt, (x, y, z) => (z < 13 ? band : Math.abs(x - y) < (z - 22) * 0.7 && x + y > -20 ? skin : shirt));
    S.ell(-10, -10, 30, 9, 9, 5, shirt);
    S.ell(-9, -9, 40, 8, 8, 7.6, skin);
    S.ell(-10, -10, 45, 8.8, 8.8, 4.6, band, (x, y, z) => (((Math.floor(x) + Math.floor(y)) % 6 + 6) % 6 === 0 && z > 45 ? white : band));
    S.ell(-15, -10, 40, 4, 7, 6, hair);
    S.rod([-15, -6, 45], [-17, 0, 42], 2, 1, band);
    for (const [x, y] of [[-1.4, -5.6], [-5.6, -1.4]]) { S.dot(x, y, 41, "#251728"); S.dot(x, y, 40, "#251728"); S.dot(x, y, 42, "#ffffff"); }
    S.ln([-2.4, -2.6, 36], [-3.4, -1.6, 36], "#a81e2e");
    S.dot(0.4, -7, 37.5, "#f08890"); S.dot(-7, 0.4, 37.5, "#f08890");
    // 甕
    S.lathe(4, 4, [[0, 11], [6, 17], [13, 17], [18, 14]], jar, (x, y, z) => (Math.abs(z - 9 - Math.sin(Math.atan2(y - 4, x - 4) * 7)) < 0.7 ? rim : jar));
    S.cyl(4, 4, 17, 19.5, 15.5, 15.5, rim, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x - 4, y - 4);
      if (nz < 0.5 || d > 12.5) return rim;
      return Math.abs(d - ((t * 0.75) % 12)) < 0.6 ? blue : indigo;
    });
    // 引き上げる布（ねじれた束）
    const L = tones[tone];
    const fold = (x, y, z) => {
      const v = Math.sin(Math.atan2(y - 4, x - 4) * 5 + z * 0.35 + tw);
      return v < -0.55 ? indigo === L ? L : tones[Math.min(4, tone + 1)] : L;
    };
    const h = hz - 18;
    S.cyl(4, 4, 18, 18 + h * 0.45, 7.5, 4.2, L, fold);
    S.cyl(4, 4, 18 + h * 0.45, hz, 4.2, 6.6, L, fold);
    // 青く染まった腕と手
    const hands = [[12 + tw, -3, hz], [-3, 12 - tw, hz]];
    const sh = [[-6, -16, 29], [-16, -6, 29]];
    for (let i = 0; i < 2; i++) {
      const el = i ? [-9, 7, 27] : [7, -9, 27];
      S.rod(sh[i], el, 3.4, 2.8, shirt);
      S.rod(el, hands[i], 2.6, 2.4, blue);
      S.ell(hands[i][0], hands[i][1], hands[i][2], 3.4, 3.4, 3, blue);
    }
    S.rod(hands[0], hands[1], 2.4, 2.4, L, fold);
    if (lift > 0.3) {
      for (let i = 0; i < 4; i++) {
        const v = (u * 6 + i * 0.27) % 1;
        const [x, y] = [[13, 3], [3, 13], [10, 9], [8, 11]][i];
        const z = hz - 2 - v * v * (hz - 22);
        S.dot(x, y, z, drips[tone]); S.dot(x, y, z + 1, drips[tone]); S.dot(x + 1, y, z, "#ffffff");
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dyer_indigo_iso;
},
function(){
const elephant_toothpaste_iso = (() => {
  // 泡が噴き出す実験　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 61; edge = 5; K = 0.92;
  const RB = ["#f4607a", "#ffa030", "#ffd83c", "#5cd068", "#48acec", "#b074e4"].map(h => ramp(h, 0.42));
  const glass = ramp("#aedcf8", 0.4), white = flat("#ffffff");
  function build(t, S) {
    const u = t / N, ph = u * TAU;
    const flow = u * 6, step = Math.floor(flow), frac = flow - step;
    const col = k => RB[((k % 6) + 6) % 6];
    const stripe = (x, y, z) => {
      const a = Math.atan2(y, x);
      if (Math.abs(a - 1.75) < 0.09 && z > 3 && z < 19) return white;
      if (Math.abs(a - 1.42) < 0.05 && z > 6 && z < 15) return white;
      if (z < 2) return glass;
      return col(Math.floor((z - flow * 4 + Math.sin(a * 4) * 1.4 + 60) / 4));
    };
    S.lathe(0, 0, [[0, 15], [2.5, 16], [21, 5.5]], glass, stripe);
    S.cyl(0, 0, 20, 27, 5.6, 5.6, glass, (x, y, z) => (Math.abs(Math.atan2(y, x) - 1.6) < 0.2 ? white : col(Math.floor((z - flow * 4 + 60) / 4))));
    S.cyl(0, 0, 27, 29, 7, 7, glass);
    // 噴き上がる泡の柱
    const puff = (x, y, z, r, k) => {
      S.ell(x, y, z, r, r, r * 0.92, col(k));
      S.dot(x - r * 0.1, y + r * 0.55, z + r * 0.6, "#ffffff", true);
    };
    for (let i = 0; i <= 5; i++) {
      const h = i + frac;
      const sw = Math.sin(h * 1.9) * (0.8 + h * 0.35);
      puff(sw, -sw, 29 + h * 4.1, 5.8 + Math.min(h, 3) * 0.7 - Math.max(0, h - 4) * 1.7, i - step);
    }
    puff(-8 - frac * 2, 8 + frac * 2, 39 - frac * 5, 3.4, 1 - step);
    puff(8 + frac * 2, -8 - frac * 2, 42 - frac * 6, 3.2, 4 - step);
    const d = 0.5 - 0.5 * Math.cos(ph);
    S.tube([[1, 6, 29], [3, 8.5, 23], [4, 10, 20 - d * 7]], 2.8, 1.8, RB[0]);
    S.tube([[6, -1, 29], [9, 1, 23], [11, 2, 20 - (1 - d) * 7]], 2.8, 1.8, RB[4]);
    [[19, -4, 3.8], [15, 8, 4.8], [7, 17, 4.4], [-5, 19, 3.6], [20, 6, 3], [15, -13, 4], [-14, 14, 3]].forEach(([x, y, r], i) => puff(x, y, r * 0.5 + Math.round(Math.sin(ph * 2 + i)), r, i + 2));
    for (let i = 0; i < 4; i++) {
      const v = (u * 2 + i / 4) % 1;
      const x = 40 + (i % 2 ? 1 : -1) * (12 + v * 17), y = 24 - Math.sin(v * Math.PI) * 11 + v * 18;
      S.at(x, y, ["#f4607a", "#ffa030", "#5cd068", "#48acec"][i]); S.at(x + 1, y, "#ffffff"); S.at(x, y + 1, "#b074e4"); S.at(x + 1, y + 1, ["#f4607a", "#ffa030", "#5cd068", "#48acec"][i]);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return elephant_toothpaste_iso;
},
function(){
const powder_medicine_paper_iso = (() => {
  // 薬包紙の粉薬　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 46; edge = 1; K = 1;
  const paper = ramp("#dfe3f4", 0.42), paperB = ramp("#f4f5fe", 0.4), crease = flat("#b4b8d8"), gold = ramp("#f4d65c", 0.45), goldHi = ramp("#fff2a8", 0.35), goldLo = ramp("#d8ac34", 0.4);
  const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
  function build(t, S) {
    const u = (t / N + 0.45) % 1, ph = u * TAU;
    const open = ease(u / 0.25) * (1 - ease((u - 0.82) / 0.16));
    const V = [];
    for (let i = 0; i < 5; i++) { const a = -2.356 + i * TAU / 5; V.push([Math.cos(a) * 17, Math.sin(a) * 17]); }
    S.prism(V.map(p => [p[0], p[1], 0]), [0, 0, 1.6], paper, (x, y) => {
      for (let i = 0; i < 5; i++) if (Math.abs(x * V[i][1] - y * V[i][0]) < 8 && x * V[i][0] + y * V[i][1] > 150) return crease;
      return paper;
    });
    // 粉の小山
    const slump = open * (0.5 - 0.5 * Math.cos(ph * 3));
    const grain = base => (x, y, z) => {
      const h = ((Math.floor(x) * 17 + Math.floor(y) * 23 + Math.floor(z) * 5) % 11 + 11) % 11;
      return h < 2 ? goldHi : h > 8 ? goldLo : base;
    };
    S.ell(0, 0, 1.6, 13 + slump * 1.5, 12 + slump, 3, gold, grain(gold));
    S.cyl(-1, -1, 2, 14 - slump * 2, 11 + slump, 1.4, gold, grain(gold));
    S.ell(-1, -1, 14 - slump * 2, 1.6, 1.6, 1.4, goldHi);
    // 五つの辺の折り返し
    for (const i of [0, 3, 4, 1, 2]) {
      const a = V[i], b = V[(i + 1) % 5];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(mx, my), nx = mx / d, ny = my / d;
      const front = i === 1 || i === 2;
      const th = (1 - open) * (front ? 2.35 : 2.05) + 0.12 + (i % 2) * 0.05;
      const len = 11.5, c = Math.cos(th) * len, z = 1.6 + Math.sin(th) * len;
      const tip = [mx + nx * c, my + ny * c, z + (1 - open) * 2];
      const P = [[a[0], a[1], 1], [b[0], b[1], 1], tip];
      S.prism(P, [0, 0, 1.1], i % 2 ? paper : paperB);
      if (open > 0.6) S.ln([mx, my, 3], [mx + nx * c * 0.7, my + ny * c * 0.7, 3 + Math.sin(th) * len * 0.7], "#b4b8d8", true);
    }
    if (open > 0.8) {
      for (let i = 0; i < 5; i++) {
        const v = (u * 4 + i / 5) % 1;
        const a = 0.1 + i * 0.36, r = 4 + v * (10 + i);
        const x = Math.cos(a) * r, y = Math.sin(a) * r, z = Math.max(3, 11 - v * v * 9);
        S.dot(x, y, z, "#a87818"); S.dot(x, y, z + 1, "#fbe176");
      }
    }
    if (open > 0.9 && t % 16 < 8) S.spark([65, 23], t % 16 < 4 ? 2 : 1, "#ffcb3d");
    if (open > 0.9 && (t + 8) % 16 < 8) S.spark([13, 19], 2, "#ffcb3d");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return powder_medicine_paper_iso;
},
function(){
const fang_smile_iso = (() => {
  // 八重歯の笑顔の口　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 66; edge = 3; K = 0.92;
  const lip = ramp("#e4707e", 0.5), lipLo = ramp("#c85470"), jaw = ramp("#a83c58"), deep = flat("#4a0e26"), mid = flat("#6e1830"), tongue = ramp("#ec8b98"), tooth = ramp("#f6f7ff", 0.3);
  function build(t, S) {
    const ph = t * TAU / N, o = 0.5 - 0.5 * Math.cos(ph * 2);
    const W = 25, H = 25 + o * 6, T = 36 + o * 2;
    const up = x => T + 8 * (x / W) * (x / W);
    const lo = x => T + 8 - (H + 8) * Math.sqrt(Math.max(0, 1 - (x / W) * (x / W)));
    // 口の奥（厚みのある板）
    for (let i = 0; i < 10; i++) {
      const x0 = -W + i * 5, x1 = x0 + 5;
      S.prism([[x0, -8, lo(x0)], [x1, -8, lo(x1)], [x1, -8, up(x1) + (i === 9 ? 0.3 : 0)], [x0, -8, up(x0) - (i === 0 ? 0.3 : 0)]], [0, 8, 0], jaw, (x, y, z, nx, ny) => (ny > 0.5 ? (z > up(x) - 5 ? deep : mid) : jaw));
    }
    S.ell(0, -2, lo(0) + 4, 12, 4.5, 6 + o * 1.5, tongue, (x, y, z) => (Math.abs(x) < 0.7 && y > 0 ? lipLo : tongue));
    // 下の歯・上の歯・八重歯
    for (let x = -13; x <= 13; x += 5.2) S.box(x, 0.4, lo(x) + 2.4, 2.3, 1.4, 1.8, tooth);
    for (let i = -4; i <= 4; i++) {
      const x = i * 4.8, h = Math.abs(i) > 3 ? 2 : 3.2;
      if (i !== 2) S.box(x, 0.8, up(x) - h - 0.4, 2.1, 1.4, h, tooth);
    }
    const fx = 10, fz = up(fx) - 1;
    S.prism([[fx - 3.6, 0.5, fz], [fx + 3.6, 0.5, fz + 0.8], [fx + 0.9, 0.5, fz - 12], [fx - 0.3, 0.5, fz - 12]], [0, 3.2, 0], tooth);
    // 唇の輪
    const top = [], bot = [];
    for (let i = 0; i <= 12; i++) {
      const x = -W * Math.cos(Math.PI * i / 12);
      const bow = Math.abs(x) < 10 ? 2.2 * Math.sin(Math.abs(x) / 10 * Math.PI) : 0;
      top.push([x, 0.5, up(x) + 1 + bow]);
      bot.push([x, 0.5, lo(x) - 1]);
    }
    S.tube(top, 2.6, 2.6, lip);
    S.tube(bot, 2.8, 2.8, lip);
    for (const k of [-1, 1]) {
      S.rod([k * W, 0.5, up(W)], [k * (W + 3), 0.5, up(W) + 4], 1.6, 0.8, lipLo);
      for (let j = -1; j <= 1; j++) S.ln([k * 20 + j * 3, 3, lo(20) - 3], [k * 20 + j * 3 - 2, 3, lo(20) - 7], "#ff8a9a");
    }
    if (t % 24 < 12) S.spark(S.pos(fx + 1, 4, fz - 7), t % 24 < 3 || t % 24 > 8 ? 2 : 4, "#ffd83c");
    if ((t + 12) % 24 < 8) S.spark(S.pos(-15, 4, up(-15) - 4), 2, "#ffd83c");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fang_smile_iso;
},
function(){
const rubber_band_gun_iso = (() => {
  // 輪ゴム鉄砲　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 37; OY = 54; edge = 4; K = 0.87;
  const stick = ramp("#d2a46a"), stickLo = ramp("#b07e50"), wood = ramp("#8a5028"), red = ramp("#d4323a"), blue = ramp("#3465c4"), green = ramp("#3a8f45"), gold = ramp("#ffc22c", 0.45);
  function build(t, S) {
    const u = t / N;
    const fire = u >= 0.35 && u < 0.75, kick = u >= 0.35 && u < 0.45 ? -3 : 0;
    const bar = (x0, x1, y, z) => S.box((x0 + x1) / 2 + kick, y, z, (x1 - x0) / 2, 1.9, 2, stick, (x, ly, lz, nx) => (nx > 0.5 ? stickLo : stick));
    S.prism([[-20 + kick, -3, 23], [-8 + kick, -3, 23], [-17 + kick, -3, 2], [-28 + kick, -3, 4]], [0, 6, 0], stick, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x - kick + 24 - (z - 3) * 0.43 - 6) < 0.6 ? stickLo : stick));
    bar(-24, 26, -2.2, 27); bar(-24, 26, 2.2, 27);
    bar(-24, 16, -2.2, 22); bar(-24, 16, 2.2, 22);
    const pull = u >= 0.28 && u < 0.5 ? -3 : 0;
    S.rod([-4 + kick + pull, 0, 20], [-6 + kick + pull, 0, 12], 1.9, 1.6, wood);
    const band = (x, c) => { for (const k of [0, 3]) S.box(x + kick + k, 0, 24.5, 0.9, 4.7, 5.1, c); };
    band(-19, red); band(8, blue);
    for (const z of [9, 13]) S.box(-20 + (z - 3) * 0.43 + kick, 0, z, 6.2, 3.6, 0.9, green);
    const loop = (cx, cy, cz, ax, ay, c) => {
      const pts = [];
      for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU; pts.push([cx + ax[0] * Math.cos(a) + ay[0] * Math.sin(a), cy + ax[1] * Math.cos(a) + ay[1] * Math.sin(a), cz + ax[2] * Math.cos(a) + ay[2] * Math.sin(a)]); }
      S.tube(pts, 1.25, 1.25, c);
    };
    if (!fire) {
      const dz = Math.round((1 - (u >= 0.75 ? (u - 0.75) / 0.25 : 1)) * 10);
      S.box(-22 + kick, 0, 31 + dz, 2, 3.4, 2.6, wood);
      for (const k of [-1, 1]) S.rod([-22 + kick, k * 3.2, 33 + dz], [28 + kick, k * 3.2, 29.5 + dz], 1.1, 1.1, gold);
      S.rod([28 + kick, -3.2, 29.5 + dz], [28 + kick, 3.2, 29.5 + dz], 1.1, 1.1, gold);
      S.rod([28 + kick, 0, 29 + dz], [27 + kick, 0, 25 + dz], 1.1, 1.1, gold);
    } else {
      const v = (u - 0.35) / 0.4;
      S.box(-22 + kick, 0, 31, 2, 3.4, 2.6, wood);
      loop(27 + v * 7, 0, 31 + v * 9, [0, 5 + v * 3, 0], [2 + v * 2, 0, 8 - v * 2], gold);
      for (let k = -1; k <= 1; k++) S.ln([13 + v * 8, k * 5, 33 + v * 9 + k], [20 + v * 8, k * 5, 34 + v * 9 + k], "#4f93e6");
      if (v < 0.3) S.spark(S.pos(31, 0, 25), 3, "#ffa030");
    }
    // 予備の色の輪
    loop(6, 16, 1.4, [7.5, 0, 0], [0, 7.5, 0], red);
    loop(19, 11, 3, [6.5, 0, 0], [0, 6.5, 0], blue);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rubber_band_gun_iso;
}
]);
