window.pixelBatch("4741-iso",[
function(){
const neck_fan_iso = (() => {
  // 首かけ扇風機　12fps・48コマ（アイソメトリック立体）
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

  OX = 44; OY = 52; edge = 4; K = 0.92;
  const body = ramp("#98cce4", 0.5), bodyLo = ramp("#6ea8cc"), hole = flat("#243a5c"), blade = flat("#c4e8f4"), btn = ramp("#f2f4fc", 0.35);
  function build(t, S) {
    const ph = t * TAU / N, bob = Math.sin(ph) * 1.2, z = 6 + bob;
    const path = [[-11, -17, z]];
    for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + Math.PI * i / 14; path.push([1 + Math.cos(a) * 17, Math.sin(a) * 17, z]); }
    path.push([-11, 17, z]);
    S.tube(path, 6, 6, body);
    S.tube(path.slice(2, -2).map(p => [p[0] - (p[0] - 1) * 0.12, p[1] * 0.88, p[2] + 5]), 1, 1, bodyLo);
    for (const s of [-1, 1]) {
      const cx = -11, cy = s * 17, top = z + 8;
      S.cyl(cx, cy, z - 5, top, 9.5, 9.5, body, (x, y, lz, nx, ny, nz) => {
        if (nz < 0.5) return Math.abs(lz - z - 3) < 0.7 ? bodyLo : body;
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d > 7.6) return body;
        if (d < 2) return btn;
        if (Math.abs(d - 5) < 0.45) return bodyLo;
        const a = Math.atan2(dy, dx) - t / N * TAU * 4;
        return ((a * 3 / TAU % 1) + 1) % 1 < 0.38 ? blade : hole;
      });
      const on = (t + (s > 0 ? 6 : 0)) % 12 < 7;
      for (const k of [0, 1]) S.dot(cx + 9.6, cy + k * 1.2 - 0.6, z + 1, on ? (k ? "#e8ffc8" : "#a6ff70") : "#2c6a3a", true);
      for (let j = 0; j < 3; j++) {
        const u = (t / N * 3 + j / 3 + (s > 0 ? 0.15 : 0)) % 1;
        const q = S.pos(cx + (j - 1) * 3.6, cy - (j - 1) * 3.6, top + 2 + u * 10);
        for (let k = 0; k < 7; k++) S.at(q[0] + Math.round(Math.sin(k * 0.8 + j + (s > 0 ? 2 : 0)) * 1.3), q[1] - k * (j === 1 ? 1 : 0.7), k > 3 ? "#8ccaf0" : "#4a88c4");
      }
    }
    S.cyl(17.6, 0, z + 4, z + 7.4, 3.2, 3.2, btn);
    S.dot(17.6, 0, z + 8, "#3465c4", true); S.dot(18.4, 0.8, z + 8, "#3465c4", true);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return neck_fan_iso;
},
function(){
const fruit_punch_bowl_iso = (() => {
  // フルーツポンチ　12fps・48コマ（アイソメトリック立体）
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

  OX = 39; OY = 57; edge = 4; K = 0.92;
  const glass = ramp("#aedcf8", 0.45), glint = flat("#ffffff"), edgeC = flat("#82bce8"), juice = ramp("#d8283e", 0.5), juiceHi = ramp("#f4485a", 0.4), metal = ramp("#a7abc0"), seed = "#251728";
  const F = [["#ffcb3d"], ["#8cd050"], ["#ffa030"], ["#f4ecd0"]].map(a => ramp(a[0], 0.45));
  function build(t, S) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 0, 2.5, 13, 12, glass);
    S.cyl(0, 0, 2.5, 8, 4.5, 4.5, glass, x => (x > 2 ? edgeC : glass));
    const shell = (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x);
      if (z < 10.5) return glass;
      if (Math.abs(a - 1.9) < 0.07 && z < 25) return glint;
      if (Math.abs(a - 1.65) < 0.035 && z > 14 && z < 22) return glint;
      if (nz > 0.5) return juiceHi;
      if (z > 24) return (nx + ny + nz) < 0.55 ? edgeC : null;
      return a > 1.25 ? juiceHi : juice;
    };
    S.lathe(0, 0, [[8, 9], [11, 16], [16, 21], [24, 23.5]], juice, shell);
    S.cyl(0, 0, 24, 30.5, 23.5, 24.5, glass, (x, y, z, nx, ny, nz) => (nz > 0.5 ? null : (nx + ny) < 0.5 || Math.abs(Math.atan2(y, x) - 1.9) < 0.07 ? glint : null));
    // 果物の角切り
    [[13, -6, 0], [6, 11, 1], [-6, -10, 2], [-13, 4, 3], [1, 0, 0], [16, 6, 1], [-4, 15, 2], [7, -15, 3]].forEach(([x, y, c], i) => {
      const z = 25 + Math.sin(ph * 2 + i * 1.7) * 1.6;
      S.box(x, y, z, 3, 3, 3, F[c]);
      if (i === 1 || i === 5) { S.dot(x + 3, y - 1, z, seed, true); S.dot(x + 1, y + 3, z, seed, true); S.dot(x, y, z + 3.5, "#ffffff", true); }
    });
    const rim = [];
    for (let i = 0; i <= 36; i++) { const a = i * TAU / 36; rim.push([Math.cos(a) * 24.5, Math.sin(a) * 24.5, 31]); }
    S.tube(rim, 1.2, 1.2, glass);
    // 掬い杓子
    S.rod([2, -3, 27], [8, -22, 44], 1.6, 1.6, metal);
    S.rod([8, -22, 44], [12, -24, 43], 1.6, 1.5, metal);
    S.ell(1, -2, 26, 4, 4, 2.6, metal);
    for (let i = 0; i < 6; i++) {
      const u = (t / N * 2 + i / 6) % 1;
      const a = 0.25 + i * 0.3, x = Math.cos(a) * 21, y = Math.sin(a) * 21, z = 11 + u * 13;
      S.dot(x, y, z, "#ffc0c8");
      if (i % 2) { S.dot(x, y, z + 1, "#ffffff"); S.dot(x + 1, y - 1, z, "#ffc0c8"); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fruit_punch_bowl_iso;
},
function(){
const moss_terrarium_iso = (() => {
  // ガラスのテラリウム　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 56; edge = 3; K = 0.93;
  const frame = ramp("#3a3050", 0.6), soil = ramp("#75401f"), soilHi = ramp("#a5602a"), moss = ramp("#4a9c46"), mossHi = ramp("#80c850"), mossLo = ramp("#2c7440"), stone = ramp("#d8def0", 0.45), cream = ramp("#ecd6b4"), red = ramp("#d4323a"), gold = ramp("#e2a526");
  const floorC = ramp("#a8d4ec", 0.35), floorL = flat("#e4f6ff");
  function build(t, S) {
    const ph = t * TAU / N, H = 17;
    const grain = (a, b, c) => (x, y, z) => {
      const h = ((Math.floor(x) * 11 + Math.floor(y) * 7 + Math.floor(z) * 5) % 13 + 13) % 13;
      return h < 3 ? b : h > 9 ? c : a;
    };
    S.box(0, 0, 2.5, H + 1.5, H + 1.5, 2.5, frame, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x) < 5 && Math.abs(z - 2.5) < 1 ? gold : frame));
    S.box(0, 0, 7, H - 1, H - 1, 2.2, soil, grain(soil, soilHi, soil));
    S.ell(-5, -2, 8.5, 11, 12, 10, moss, grain(moss, mossHi, mossLo));
    S.ell(7, -6, 8.5, 8, 8, 6.5, moss, grain(moss, mossHi, mossLo));
    for (const [x, y, z, l, k] of [[-12, -8, 14, 14, 0], [-7, -10, 17, 18, 1], [-2, -11, 16, 11, 2], [10, -8, 12, 14, 3], [13, -2, 9, 9, 4]]) {
      const s = Math.sin(ph + k * 0.9) * 2.4;
      S.tube([[x, y, z], [x + s * 0.3, y, z + l * 0.6], [x + s + (k % 2 ? 2.5 : -2.5), y - s * 0.5, z + l]], 1.1, 0.6, mossHi);
    }
    S.ell(9, 6, 10.5, 4.6, 4.2, 3.2, stone);
    S.ell(3, 12, 9.6, 3, 2.8, 2.2, stone);
    S.ell(-11, 10, 10, 3.4, 3.2, 2.4, cream);
    S.cyl(-2, 9, 9, 16, 1.7, 1.5, cream);
    S.ell(-2, 9, 16.5, 4.6, 4.6, 2.8, red);
    S.dot(-0.5, 10, 19, "#ffffff", true); S.dot(-4, 9, 19, "#ffffff", true);
    const A = [0, 0, 48], P = [[H, H], [-H, H], [-H, -H], [H, -H]];
    for (let i = 0; i < 4; i++) {
      const a = P[i], b = P[(i + 1) % 4];
      S.rod([a[0], a[1], 4], [a[0], a[1], 31], 1.2, 1.2, frame);
      S.rod([a[0], a[1], 31], [b[0], b[1], 31], 1.1, 1.1, frame);
      S.rod([a[0], a[1], 31], A, 1.1, 1.1, frame);
    }
    S.ell(0, 0, 49, 2.6, 2.6, 2.6, gold);
    // 面の光と水滴
    S.ln([H, 9, 27], [H, -1, 16], "#e4f6ff"); S.ln([H, 4, 27], [H, -1, 22], "#ffffff");
    S.ln([9, H, 28], [2, H, 19], "#ffffff");
    S.ln([4, 7, 43], [8, 10, 38], "#e4f6ff");
    for (const [x, y, o] of [[-9, H, 0], [H, -9, 0.5]]) {
      const u = (t / N + o) % 1, z = 29 - 21 * u * u;
      S.dot(x, y, z + 2, "#ffffff"); S.dot(x, y, z + 1, "#aedcf8"); S.dot(x, y, z, "#4f93e6"); S.dot(x + 1, y, z, "#4f93e6"); S.dot(x, y, z - 1, "#2a3f98");
      for (let k = 4; k < 8; k += 2) if (u > 0.3) S.dot(x, y, z + k, "#e4f6ff");
    }
    if (t % 24 < 8) S.spark(S.pos(10, -4, 40), 2, "#aedcf8");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return moss_terrarium_iso;
},
function(){
const fencing_mask_iso = (() => {
  // フェンシングのマスク　12fps・48コマ（アイソメトリック立体）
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

  OX = 36; OY = 61; K = 0.97; edge = 3;
  const gray = ramp("#a7abc0"), wire = ramp("#c8ccdc", 0.5), black = ramp("#362c48", 0.6), white = ramp("#e8ecf8", 0.45), seam = ramp("#b6bcd6"), blue = ramp("#3465c4"), gold = ramp("#e2a526"), red = flat("#d4323a");
  const lampOn = flat("#8cff7c"), lampOff = ramp("#1c4428");
  function build(t, S) {
    const u = t / N, hit = u >= 0.4 && u < 0.72, shake = u >= 0.4 && u < 0.5 && t % 2 ? -1 : 0;
    const c = [-4 + shake, 0, 27], A = 1.02;
    S.xf(Rz(A), c);
    const [cx, cy, cz] = c;
    // 首覆い
    S.cyl(cx, cy, 2, 15, 17, 10, white, (x, y, z) => (Math.abs(y - cy) < 0.8 || Math.abs(Math.abs(y - cy) - (15 - z) * 1.1 - 3) < 0.7 ? seam : white));
    S.ell(cx - 2, cy, cz, 15, 17, 19, black, (x, y, z) => {
      const dx = (x - cx + 2) / 15, dy = (y - cy) / 17, dz = (z - cz) / 19;
      if (dx < 0.02) return white;
      if (dx < 0.3) return gray;
      if (dx < 0.44) return black;
      if (Math.abs(dy) < 0.08 && dz > 0.45) return gray;
      const mesh = ((Math.round(y - cy) % 3) + 3) % 3 === 0 || ((Math.round(z - cz) % 3) + 3) % 3 === 0;
      return mesh ? wire : black;
    });
    for (const s of [-1, 1]) S.ell(cx - 1, cy + s * 16.5, cz, 3.8, 2, 4.4, gray);
    S.box(cx + 7, cy, 14, 4, 10, 2.2, blue, (x, y, z, nx) => (nx > 0.5 && Math.abs(y - cy) < 3.5 ? (Math.abs(y - cy) < 0.8 ? red : white) : blue));
    S.xf(null);
    // 判定灯
    S.box(3, -23, 3, 5, 5, 3, black);
    S.rod([3, -23, 5], [3, -23, 30], 1.6, 1.6, black);
    S.box(3, -23, 34, 5.5, 5.5, 5, black);
    S.ell(3, -23, 40, 4.6, 4.6, 3.6, hit ? lampOn : lampOff);
    if (hit) {
      const q = S.pos(3, -23, 41), r = t % 4 < 2 ? 0 : 1;
      for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0]]) for (let k = 7; k < 10; k++) S.at(q[0] + dx * (k + r), q[1] + dy * (k + r - 1), "#3cc848");
    }
    // 剣
    let v;
    if (u < 0.4) v = Math.pow(u / 0.4, 2);
    else if (u < 0.55) v = 1;
    else v = Math.max(0, 1 - (u - 0.55) / 0.3);
    const dir = [Math.cos(A), Math.sin(A)], d = 24 - v * 11;
    const tip = [cx + dir[0] * d, cy + dir[1] * d, 27 - (1 - v) * 3];
    const at = k => [tip[0] + k * 0.95, tip[1] + k * 0.35, tip[2] - k * 0.25];
    S.rod(tip, at(14), 0.8, 1.2, white);
    S.ell(tip[0], tip[1], tip[2], 1.7, 1.7, 1.7, gold);
    S.ell(at(15)[0], at(15)[1], at(15)[2], 2, 3.6, 3.6, gold);
    S.rod(at(16), at(22), 1.6, 1.6, black);
    if (hit && u < 0.58) S.spark(S.pos(tip[0], tip[1], tip[2]), t % 4 < 2 ? 4 : 3, "#ffd83c");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fencing_mask_iso;
},
function(){
const saiga_iso = (() => {
  // サイガ　12fps・48コマ（アイソメトリック立体）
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

  OX = 39; OY = 57; edge = 5; K = 0.93;
  const coat = ramp("#d09c62"), coatLo = ramp("#a87448"), belly = ramp("#fcecd0", 0.45), hoof = ramp("#362c48"), amber = ramp("#f0a828"), ring = ramp("#b87008"), dark = flat("#4a2418"), pink = ramp("#ec8b98");
  function build(t, S) {
    const ph = t * TAU / N, p = ph * 2, bob = Math.sin(p) * 1.4;
    const leg = (hx, hy, off, far) => {
      const a = p + off, fx = hx + Math.sin(a) * 8, fz = 1.5 + Math.max(0, Math.cos(a)) * 7;
      const hz = 17 + bob, c = far ? coatLo : coat;
      const k = [(hx + fx) / 2 + (hx < 0 ? -2.5 : 2.5), hy, (hz + fz) / 2];
      S.rod([hx, hy, hz], k, 3.4, 1.9, c);
      S.rod(k, [fx, hy, fz + 1], 1.8, 1.4, c);
      S.ell(fx + 0.8, hy, fz, 2.4, 1.9, 1.8, hoof);
    };
    leg(-13, -6, 1.2, true); leg(7, -6, 3.9, true);
    S.ell(-21, 0, 24 + bob, 3.6, 4, 4.4, belly);
    S.ell(-5, 0, 23 + bob, 17, 10, 10.5, coat, (x, y, z) => (z < 18 + bob ? belly : coat));
    S.rod([5, 0, 26 + bob], [13, 0, 35 + bob], 7.5, 5.5, coat);
    leg(-13, 6, 0, false); leg(7, 6, 2.7, false);
    // 角
    for (const s of [-1, 1]) {
      S.tube([[15, s * 4, 43 + bob], [13, s * 5, 49 + bob], [11.5, s * 5.6, 54 + bob], [13, s * 5, 58 + bob]], 2.2, 0.9, s < 0 ? ring : amber, (x, y, z, nx, ny, nz) => (z % 3 < 0.8 ? ring : s < 0 ? coatLo : amber));
      S.rod([11, s * 6, 41 + bob], [6, s * 11, 44 + bob], 2.4, 1, coat);
      S.dot(8, s * 9.8, 43.4 + bob, "#ec8b98", true);
    }
    const puff = 0.5 - 0.5 * Math.cos(ph * 4);
    S.ell(17, 0, 37 + bob, 9, 8, 8, coat);
    S.rod([20, 0, 36 + bob], [27, 0, 30 + bob], 5.8, 5.2 + puff, coat);
    S.ell(28, 0, 27 + bob, 5.6 + puff, 5.8 + puff, 6 + puff * 0.6, coat, (x, y, z) => (Math.abs((x + z) % 4) < 0.7 && z > 28 + bob ? coatLo : coat));
    for (const s of [-1, 1]) {
      S.ell(31.5 + puff * 0.7, s * 2.8, 24.5 + bob, 2, 1.7, 2.2 + puff * 0.5, dark);
      S.ell(22.6, s * 6.4, 39.5 + bob, 2.6, 2, 2.4, belly);
      S.ell(23.6, s * 7.2, 39.5 + bob, 1.6, 1.3, 1.7, dark);
      S.dot(25, s * 7.6, 40.5 + bob, "#ffffff", true);
    }
    for (let i = 0; i < 5; i++) {
      const u = (t / N * 3 + i / 5) % 1;
      const x = -14 - u * 14, y = 4 + (i % 2) * 4, z = u * 5 + (i % 2) * 2;
      S.dot(x, y, z, "#b07e50"); S.dot(x + 1, y, z, "#eac68a");
      if (u < 0.5) { S.dot(x, y, z + 1, "#eac68a"); S.dot(x + 1, y, z + 1, "#fae4b0"); }
    }
    for (let i = 0; i < 2; i++) {
      const u = (t / N * 2 + i / 2) % 1, x = 4 + (1 - u) * 8, y = 24 + i * 8;
      for (let k = 0; k < 7; k++) S.at(x + k, y, "#8ccaf0");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return saiga_iso;
},
function(){
const kicho_screen_iso = (() => {
  // 几帳　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 60; edge = 6; K = 0.9;
  const black = ramp("#362c48", 0.6), blackHi = ramp("#766c8c"), gold = ramp("#e2a526"), red = ramp("#d4323a");
  const silk = [[ramp("#f4bcc8", 0.45), ramp("#d494ac"), ramp("#ffe0e2", 0.4)], [ramp("#fae8b8", 0.45), ramp("#e0c894"), ramp("#fffbe4", 0.4)]];
  const hemA = ramp("#55c2a8"), hemB = ramp("#1b6b6c"), white = flat("#ffffff"), leafC = flat("#3a8f45"), mark = flat("#ffcb3d");
  function build(t, S) {
    const ph = t * TAU / N;
    for (const x of [-17, 17]) {
      S.box(x, 0, 1.6, 3.6, 9, 1.6, black, (lx, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y) > 7.4 ? gold : black));
      S.box(x, 0, 4, 2.6, 4, 1, blackHi);
      S.rod([x, -1.5, 4], [x, -1.5, 44], 1.6, 1.6, black);
    }
    for (let p = 0; p < 5; p++) {
      const x0 = -24 + p * 9.6, x1 = x0 + 9.3, c = silk[p % 2];
      const hem = 7 + Math.sin(ph - p * 1.1) * 2;
      const sway = u => Math.sin(ph - u * 2.4 - p * 0.55) * 4.5 * u * u + Math.sin(u * Math.PI) * 1.4 * Math.max(0, Math.sin(ph - p * 0.55));
      const zs = [43, 34, 25, 16, hem];
      const pat = (x, y, z) => {
        if (z < hem + 1.2) return hemB;
        if (z < hem + 3.6) return hemA;
        const a = (x - x0) / 9.3, v = Math.sin(a * TAU + (43 - z) / 18 + ph);
        for (const [fa, fz] of [[0.25, 33], [0.68, 20], [0.4, 39]]) {
          const d = Math.abs((a - fa) * 9.3) + Math.abs(z - fz - (p % 2) * 3);
          if (d < 0.7) return mark;
          if (d < 2.1) return p % 2 ? leafC : white;
        }
        if (z < hem + 9 && z > hem + 5 && ((Math.floor(x) + Math.floor(z)) % 5 + 5) % 5 === 0) return c[1];
        return v > 0.55 ? c[2] : v < -0.6 ? c[1] : c[0];
      };
      for (let i = 0; i < 4; i++) {
        const za = zs[i], zb = zs[i + 1];
        const ya = sway((43 - za) / 36), yb = sway((43 - zb) / 36);
        S.prism([[x0, ya, za], [x1, ya, za], [x1, yb, zb - 0.2], [x0, yb, zb - 0.2]], [0, 1.2, 0], c[0], pat);
      }
      // 赤い飾り紐
      let prev = null;
      for (let z = 43; z >= 17; z -= 2) {
        const u = (43 - z) / 36;
        const q = [x0 + 4.6 + Math.sin(ph * 2 - u * 6 + p) * u * 2, sway(u) + 2, z];
        if (prev) { S.ln(prev, q, "#ee5146"); S.ln([prev[0] + 1, prev[1], prev[2]], [q[0] + 1, q[1], q[2]], "#a81e2e"); }
        prev = q;
      }
      S.dot(prev[0] - 1, prev[1], prev[2] - 1, "#d4323a"); S.dot(prev[0] + 2, prev[1], prev[2] - 2, "#d4323a");
      S.dot(prev[0] + 0.5, prev[1], 31, "#ffcb3d");
    }
    S.box(0, 0, 45, 27, 2.2, 2, black);
    for (const x of [-26, 26]) S.box(x, 0, 45, 2, 2.7, 2.6, gold);
    S.ell(0, 0, 49, 3.4, 3.4, 2.6, gold);
    for (let x = -16; x <= 16; x += 8) S.box(x, 2.2, 45, 0.9, 0.5, 0.9, gold);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kicho_screen_iso;
},
function(){
const mist_cooler_iso = (() => {
  // 街角のミスト冷却塔　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 62; edge = 3; K = 0.92;
  const gray = ramp("#a7abc0"), silver = ramp("#c4cada", 0.55), blue = ramp("#3465c4");
  const RAIN = ["#ff6a70", "#ffa030", "#ffe03c", "#62d06a", "#48acec", "#9a6ce0"];
  function build(t, S) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 0, 3.5, 14, 13, gray);
    S.cyl(0, 0, 3.5, 10, 7, 6.4, silver);
    S.cyl(0, 0, 10, 45, 3.4, 3, silver, (x, y, z) => (z < 18 && z > 13 ? blue : silver));
    S.dot(2.6, 2.6, 23, t % 16 < 8 ? "#a6ff70" : "#2c6a3a", true);
    const ring = [];
    for (let i = 0; i <= 32; i++) { const a = i * TAU / 32; ring.push([Math.cos(a) * 13, Math.sin(a) * 13, 45]); }
    S.tube(ring, 2.1, 2.1, silver);
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; S.rod([0, 0, 45], [Math.cos(a) * 13, Math.sin(a) * 13, 45], 0.9, 0.9, gray); }
    S.ell(0, 0, 46.5, 5, 5, 4, silver);
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.3; S.dot(Math.cos(a) * 14, Math.sin(a) * 14, 42.5, "#2a3f98", true); }
    // 小さな虹
    const grow = 0.75 + 0.25 * Math.sin(ph);
    RAIN.forEach((c, k) => {
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        if (u > grow) break;
        const a = Math.PI * (1 + u);
        S.at(56 + Math.cos(a) * (15 - k), 60 + Math.sin(a) * (15 - k), c);
      }
    });
    // 霧
    for (let i = 0; i < 26; i++) {
      const u = (t / N * 2 + i * 0.137) % 1;
      const a = i * 2.39996, r = 14 + u * (5 + (i % 5) * 1.6);
      const q = S.pos(Math.cos(a) * r, Math.sin(a) * r, 42 - u * (5 + (i % 7) * 3.5) + Math.sin(u * Math.PI) * 5);
      const rad = 0.6 + u * 2.4, col = i % 3 ? "#d4eefc" : "#9cd0f0";
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy > rad * rad) continue;
          if (u > 0.55 && (dx + dy + 8) % 2) continue;
          S.at(q[0] + dx, q[1] + dy, dy < 0 && dx <= 0 ? "#ffffff" : col);
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const u = (t / N * 3 + i / 6) % 1;
      const x = 40 + (i - 2.5) * (3 + u * 3), y = 14 - u * 9 + u * u * 4;
      S.at(x, y, "#4f93e6"); S.at(x, y - 1, "#aedcf8");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mist_cooler_iso;
},
function(){
const ginkgo_avenue_iso = (() => {
  // 黄金の銀杏並木　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 50; edge = 4; K = 0.91;
  const yl = ramp("#f0c01c", 0.5), ylHi = ramp("#ffdc40", 0.4), ylLo = ramp("#c88c10", 0.5), soil = ramp("#8a5028"), soilLo = ramp("#6a3818"), road = ramp("#aaa2b2", 0.4), roadLo = ramp("#8f8a9c"), curb = ramp("#e8dcc4", 0.4), line = flat("#fffaec"), wood = ramp("#8a5028");
  function build(t, S) {
    const ph = t * TAU / N;
    const carpet = (x, y) => {
      const h = ((Math.floor(x) * 7 + Math.floor(y) * 11) % 13 + 13) % 13;
      return h < 3 ? ylHi : h > 10 ? ylLo : yl;
    };
    S.box(0, 0, -4, 20, 18, 4, soil, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(y) < 8) {
          if (Math.abs(y) > 6.6) return curb;
          if (Math.abs(y) < 0.7 && ((x + 100) % 9) < 4.5) return line;
          const h = ((Math.floor(x) * 13 + Math.floor(y) * 7) % 17 + 17) % 17;
          return h < 2 ? yl : h === 9 ? roadLo : road;
        }
        return carpet(x, y);
      }
      return z > -2 ? ylLo : ((Math.floor(x + y) * 3 + Math.floor(z) * 5) % 7 + 7) % 7 < 2 ? soilLo : soil;
    });
    // 並木（奥は小さく手前は大きく）
    for (const side of [-1, 1]) {
      [[-14, 0.82], [0, 0.94], [13.5, 1.04]].forEach(([x, size_], i) => {
        const k = side > 0 ? size_ * 0.74 : size_;
        const y = side * 13.5, sw = Math.sin(ph + i + side) * 0.7;
        S.cyl(x, y, 0, 13 * k, 1.9 * k, 1.3 * k, wood);
        S.ell(x + sw, y, 16 * k, 6.6 * k, 6.6 * k, 6.2 * k, yl, (a, b, c) => carpet(a + c * 2, b));
        S.ell(x + sw, y, 22 * k, 5.4 * k, 5.4 * k, 6 * k, yl, (a, b, c) => carpet(a + c * 3, b + 4));
        S.ell(x + sw * 1.4, y, 28 * k, 3.4 * k, 3.4 * k, 4.6 * k, ylHi, (a, b, c) => carpet(a + c * 2, b + 2));
      });
    }
    for (let i = 0; i < 14; i++) {
      const u = (t / N + i * 0.618) % 1;
      const x = 12 + (i * 37) % 56 + Math.round(Math.sin(ph * 2 + i * 2) * 3);
      const y = 10 + u * 54;
      const c = i % 3 ? "#ffda38" : "#fff184";
      const cells = Math.floor(t / N * 8 + i) % 2 ? [[-1, -1, c], [0, -1, c], [1, -1, c], [-1, 0, c], [0, 0, "#eab81c"], [1, 0, "#eab81c"], [0, 1, "#8a5a0c"]]
        : [[-1, -1, c], [-1, 0, c], [-1, 1, c], [0, -1, "#ffda38"], [0, 0, "#eab81c"], [1, 0, "#8a5a0c"]];
      for (const [dx, dy, cc] of cells) S.at(x + dx, y + dy, cc);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ginkgo_avenue_iso;
},
function(){
const oxbow_lake_iso = (() => {
  // 三日月湖　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 40; edge = 3; K = 0.87;
  const grass = ramp("#66b448", 0.5), grassHi = ramp("#8ccc58", 0.45), grassLo = ramp("#439040"), soil = ramp("#a5602a"), soilHi = ramp("#cf8840"), soilLo = ramp("#75401f"), sand = ramp("#eac68a", 0.4);
  const water = ramp("#3888d8", 0.4), deep = ramp("#2866b8"), sky = ramp("#64b4ee", 0.4), cloud = flat("#ffffff"), cloudLo = flat("#c4e8fc"), tree = ramp("#2c8440"), wood = ramp("#75401f"), cream = ramp("#fcecd0", 0.4), red = ramp("#d4323a");
  const river = x => 10 + Math.sin(x * 0.21 + 0.6) * 4.5;
  function build(t, S) {
    const u = t / N, ph = u * TAU, cx = Math.sin(ph) * 6;
    S.box(0, 0, -5, 20, 20, 5, soil, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) {
        if (ny > 0.5 && Math.abs(y - river(x)) < 0 ) return water;
        if (z > -2) return grassLo;
        const h = ((Math.floor(x + y) * 3 + Math.floor(z) * 7) % 11 + 11) % 11;
        return h < 2 ? soilHi : z < -7.5 ? soilLo : soil;
      }
      const r = Math.hypot(x + 1, y + 2), a = Math.atan2(y + 2, x + 1);
      const d = Math.abs(((a + 2.36 + 3 * Math.PI) % TAU) - Math.PI);
      if (d < 2.15) {
        const w = 1.4 + 3.4 * Math.cos(d / 2.15 * Math.PI / 2), off = Math.abs(r - 12.5);
        if (off < w) {
          for (const [dx, dk, rr] of [[0, 0, 3.2], [3.6, -1, 2.4], [-3.4, 2, 2.2]]) {
            const lx = x - (-10 + cx * 0.7 + dx), ly = y - (-9 - cx * 0.7 + dk);
            if (lx * lx + ly * ly < rr * rr) return lx + ly < 0.5 ? cloud : cloudLo;
          }
          return off > w - 1.2 ? deep : r < 12.5 ? sky : water;
        }
        if (off < w + 1.4) return sand;
      }
      const rd = Math.abs(y - river(x));
      if (rd < 2.6) return rd > 1.7 ? deep : water;
      if (rd < 3.9) return sand;
      const h = ((Math.floor(x) * 13 + Math.floor(y) * 29) % 19 + 19) % 19;
      return h < 2 ? grassLo : h > 16 ? grassHi : grass;
    });
    for (let i = 0; i < 6; i++) {
      const v = (u + i / 6) % 1, x = -19 + v * 37;
      S.dot(x, river(x), 0.5, "#ffffff"); S.dot(x - 1.2, river(x - 1.2), 0.5, "#aedcf8");
    }
    for (const [x, y, k] of [[-1, -1, 0.75], [3, 1, 0.65], [-16, 0, 1], [14, -15, 1.1], [16, -9, 0.9], [-17, 17, 1], [14, 17, 0.95], [-16, -17, 0.9]]) {
      S.cyl(x, y, 0, 3.5 * k, 0.9, 0.9, wood);
      S.ell(x, y, 6 * k, 3.3 * k, 3.3 * k, 3.8 * k, tree);
    }
    S.xf(Rz(0), [0, 0, 0], [12, -5, 0]);
    S.box(4, 3, 2.4, 3, 2.6, 2.4, cream, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x - 4) < 0.9 && z < 3 ? wood : cream));
    S.prism([[0.2, -0.4, 4.6], [0.2, 6.4, 4.6], [0.2, 3, 8.6]], [7.6, 0, 0], red);
    S.xf(null);
    if (t % 24 < 10) S.spark(S.pos(-12, 5, 1), t % 24 < 5 ? 2 : 1, "#aedcf8");
    if ((t + 12) % 24 < 10) S.spark(S.pos(7, -12, 1), 1, "#aedcf8");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return oxbow_lake_iso;
},
function(){
const kazoo_iso = (() => {
  // カズー　12fps・48コマ（アイソメトリック立体）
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

  OX = 38; OY = 59; edge = 3;
  const red = ramp("#d83038", 0.55), redHi = ramp("#ff7a62", 0.45), gold = ramp("#e8ac28"), gray = ramp("#b8bcd0"), cream = ramp("#fcecd0", 0.35), hole = flat("#2a0610"), glint = flat("#ffc0ac");
  const NOTE = [ramp("#8244b4", 0.4), ramp("#2b968a", 0.4), ramp("#d4323a", 0.4)];
  function build(t, S) {
    const ph = t * TAU / N, bob = Math.sin(ph * 2) * 1.2;
    const base = [0, 0, 11 + bob], M = Ry(Math.PI / 2 - 0.13);
    // 舟形の筒（軸を横に寝かせる）
    S.xf(M, [0, 0, 0], base);
    const paint = (x, y, z) => {
      if (Math.abs(z + 17) < 1.6 || Math.abs(z - 17) < 1.6) return gold;
      const a = Math.atan2(y, -x);
      if (Math.abs(a - 0.55) < 0.14 && z > -22 && z < 22) return glint;
      return red;
    };
    S.lathe(0, 0, [[-27, 4.6], [-12, 8.6], [4, 9], [20, 7], [27, 5]], red, paint);
    S.cyl(0, 0, -29, -27, 5.4, 5.4, redHi, (x, y, z, nx, ny, nz) => (nz < -0.5 && x * x + y * y < 12 ? hole : redHi));
    S.cyl(0, 0, 27, 29.5, 6.2, 6.2, gold, (x, y, z, nx, ny, nz) => (nz > 0.5 && x * x + y * y < 18 ? hole : gold));
    S.xf(null);
    const buzz = t % 2;
    const z0 = 17 + bob;
    S.cyl(0, 0, z0, z0 + 8, 8.6, 8.6, gray, (x, y, z) => (Math.abs(z - z0 - 3) < 0.7 ? gold : gray));
    S.cyl(0, 0, z0 + 8, z0 + 11, 10, 10, gold, (x, y, z, nx, ny, nz) => {
      const d = x * x + y * y;
      if (nz < 0.5 || d > 62) return gold;
      return d > 44 - buzz * 8 ? gray : cream;
    });
    const q = S.pos(0, 0, z0 + 11);
    S.ln([-3, 3, z0 + 12 + buzz], [1, -1, z0 + 12 + buzz], "#ffffff");
    const marks = t % 4 < 2 ? [[-14, -1, -17, -4], [14, -1, 17, -4], [0, -9, 0, -12]] : [[-15, 3, -18, 2], [15, 3, 18, 2], [-7, -8, -9, -11], [7, -8, 9, -11]];
    for (const [ax, ay, bx, by] of marks) for (let k = 0; k <= 3; k++) S.at(q[0] + ax + (bx - ax) * k / 3, q[1] + ay + (by - ay) * k / 3, t % 4 < 2 ? "#ff8c20" : "#f0ac20");
    // 跳ね出る音符
    for (let i = 0; i < 3; i++) {
      const u = (t / N * 2 + i / 3) % 1;
      const left = i === 2;
      const x = Math.round(left ? 22 - u * 12 + Math.sin(u * 6) * 2 : 58 - i * 4 + u * 8 + Math.sin(u * 6 + i) * 2);
      const y = Math.round(30 - Math.sin(u * Math.PI * 0.6) * 19);
      const c = ["#8244b4", "#2b968a", "#d4323a"][i];
      const head = hx => { for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 2; dx++) if (dx * dx / 8 + dy * dy / 4.6 <= 1) S.at(hx + dx, y + dy, c); S.at(hx - 1, y - 1, "#ffffff"); };
      head(x);
      for (let k = 0; k <= 8; k++) S.at(x + 2, y - k, c);
      if (i === 1) {
        head(x + 7);
        for (let k = 0; k <= 8; k++) S.at(x + 9, y - k - 1, c);
        for (let k = 0; k <= 7; k++) { S.at(x + 2 + k, y - 8 - Math.round(k / 7), c); S.at(x + 2 + k, y - 7 - Math.round(k / 7), c); }
      } else {
        for (let k = 0; k <= 4; k++) { S.at(x + 3 + Math.min(k, 3), y - 8 + k, c); }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kazoo_iso;
}
]);
