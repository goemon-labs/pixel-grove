window.pixelBatch("5731-iso",[
function(){
const survey_total_station_iso = (() => {
  // 測量用の光波測距儀（アイソメトリック立体）
  const size = 80, N = 48, K = 0.829, OX = 28.4, OY = 58.7;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c98445"), woodD = ramp("#9d5a2c"), metal = ramp("#8893b0"), metalD = ramp("#4a5070"), yel = ramp("#f2b51c", 0.5), yelHi = ramp("#ffd23a", 0.45), glassB = ramp("#3f9ce0"), screen = flat("#83cdf5"), ink = ramp("#322e4a");
  function build(t, ph) {
    for (const [a, m] of [[-2.1, woodD], [0.25, wood], [2.3, wood]]) {
      const foot = [Math.cos(a) * 17, Math.sin(a) * 17, 0], top = [Math.cos(a) * 3, Math.sin(a) * 3, 24];
      S.rod(foot, top, 1.6, 2.1, m);
      S.rod(foot, [foot[0] * 0.84, foot[1] * 0.84, 4], 0.8, 2, metal);
    }
    S.cyl(0, 0, 23, 26, 7, 7, metal);
    S.cyl(0, 0, 26, 28, 4.5, 4.5, metalD);
    const yaw = 0.55 * Math.sin(ph), tilt = 0.12 - 0.38 * Math.sin(ph * 2);
    const Y = Rz(yaw), piv = [0, 0, 40];
    S.xf(Y, piv);
    S.box(0, 0, 30.5, 7, 9, 2.5, yel);
    for (const s of [-1, 1]) S.box(0, s * 7.5, 39, 5.5, 2, 7, yel);
    S.box(0, 8, 47, 3.5, 1.5, 1.5, yelHi);
    S.box(0, -8, 47, 3.5, 1.5, 1.5, yelHi);
    S.box(0, 10, 39, 1.6, 0.8, 1.6, ink);
    S.box(7.2, 0, 30.5, 0.6, 5, 1.8, ink, (x, y, z) => x > 7.6 ? ((Math.abs(z - 31) < 0.6 && y > -3) ? flat("#1d3a7a") : screen) : ink);
    const M = mul(Y, Rax(0, 1, 0, -tilt));
    S.xf(M, piv);
    S.rod([-10, 0, 40], [-7, 0, 40], 3, 3, ink);
    S.rod([-7, 0, 40], [9, 0, 40], 4.8, 4.8, yelHi, (x, y, z) => z > 9 && z < 11 ? metalD : yelHi);
    S.rod([9, 0, 40], [13, 0, 40], 5.6, 5.6, metalD);
    S.rod([13, 0, 40], [13.8, 0, 40], 3.6, 3.6, glassB);
    S.dot([14.5, 1.5, 41.5], C("#ffffff"), false);
    const beam = C("#f0668a"), red = C("#d02432");
    for (let k = 1; k < 22; k++) S.dot([14 + k, 0, 40], (k - t * 2 + 960) % 8 < 3 ? beam : red, false);
    S.spark([37, 0, 40], t % 8 < 4 ? 3 : 2, C("#ffffff"), C("#f0668a"));
    const u = (t * 3 / N) % 1;
    S.art([37 - 23 * u, 0, 42], ["qq", "qq"], C("#3fa64b"), false);
    S.xf(null);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return survey_total_station_iso;
},
function(){
const frozen_pond_rink_iso = (() => {
  // 凍った池の冬景色（アイソメトリック立体）
  const size = 80, N = 48, K = 0.667, OX = 40, OY = 48.3;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const snow = ramp("#e8eefa", 0.4), soil = ramp("#5b6684"), rim = ramp("#bcc6dc", 0.4), ice = ramp("#3f9ce0", 0.35), iceHi = ramp("#83cdf5", 0.3), leaf = ramp("#1f7a43"), leafHi = ramp("#2f9150"), trunk = ramp("#73391f");
  const post = ramp("#3a3f55"), lampC = ramp("#ffc22f", 0.2), glow = ramp("#ffdf9a", 0.3);
  const lamps = [[-20, 15], [20, -13]];
  function build(t, ph) {
    S.box(0, 0, -4, 25, 25, 4, soil, (x, y, z, nx, ny, nz) => nz > 0.5 || z > -2.5 - hash(Math.floor(x + y), 3) * 1.6 ? snow : soil);
    S.box(0, 0, 0.3, 25, 25, 0.4, snow, (x, y) => {
      for (const [lx, ly] of lamps) { const d = Math.hypot(x - lx, y - ly); const big = Math.sin(ph * 3 + lx) > 0; if (d < (big ? 9 : 7.5) && ((Math.floor(x) + Math.floor(y)) & 1 || d < 4.5)) return glow; }
      return snow;
    });
    S.cyl(3, 3, 0, 1.4, 18.5, 18.5, rim);
    S.cyl(3, 3, 1.4, 1.8, 16.5, 16.5, ice, (x, y) => {
      const u = x - 3, v = y - 3;
      if (Math.hypot(u + 4, v - 3) < 7 && ((Math.floor(u - v) + 100) % 7) < 2) return iceHi;
      return Math.hypot(u, v) > 13.5 ? iceHi : ice;
    });
    const eight = a => [3 + 10 * Math.sin(a) + 5 * Math.sin(a * 2), 3 - 10 * Math.sin(a) + 5 * Math.sin(a * 2), 2.2];
    for (let k = 0; k < 110; k++) {
      const d = (k - t * 110 / N + 220) % 110;
      S.dot(eight(k / 110 * Math.PI * 2), d > 94 ? C("#ffffff") : d > 72 ? C("#d4f3ff") : C("#a8d8f5"), true);
    }
    S.spark(eight(ph), 2, C("#ffffff"), C("#d4f3ff"));
    for (const [x, y, h] of [[-18, -18, 30], [-7, -20, 21], [4, -20, 26], [-20, -6, 23], [-19, 5, 16], [15, -20, 17]]) {
      S.cyl(x, y, 0, 5, 1.5, 1.5, trunk);
      for (let i = 0; i < 3; i++) {
        const z0 = 3 + i * h * 0.23, r = 7.2 - i * 1.5 - (h < 20 ? 1 : 0);
        S.cyl(x, y, z0, z0 + h * 0.42, r, 0.3, leaf, (lx, ly, lz) => lz > z0 + h * 0.27 ? snow : lz < z0 + 1.2 ? leaf : leafHi);
      }
    }
    for (const [lx, ly] of lamps) {
      S.rod([lx, ly, 0], [lx, ly, 11], 0.9, 0.9, post);
      S.box(lx, ly, 13.5, 2.6, 2.6, 2.6, lampC);
      S.cyl(lx, ly, 16, 18.5, 4, 1, post);
      S.dot([lx + 1, ly + 2.8, 14.5], C("#fff6ae"), false);
    }
    for (let k = 0; k < 24; k++) {
      const fall = (t / N + hash(k, 7)) % 1;
      const x = -22 + hash(k, 3) * 44 + Math.sin(ph * 2 + k) * 1.8, y = -22 + hash(k, 5) * 44, z = 40 * (1 - fall) + 3;
      S.dot([x, y, z], C(k % 3 ? "#83a0d8" : "#ffffff"), true);
      if (k % 4 === 0) { S.dot([x, y, z], C("#ffffff"), true, 1, 0); S.dot([x, y, z], C("#83a0d8"), true, 0, 1); }
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return frozen_pond_rink_iso;
},
function(){
const lava_tube_iso = (() => {
  // 溶岩が抜けた洞道（アイソメトリック立体）
  const size = 80, N = 48, K = 0.872, OX = 41.7, OY = 52.2;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const rock = ramp("#57577c"), rockHi = ramp("#73739e"), rockD = ramp("#3b3553"), r1 = flat("#1e1b2e"), r2 = flat("#2a2440"), r3 = flat("#4a2418"), r4 = flat("#73391f"), r5 = flat("#322e4a"), floor = flat("#5a3424"), floorHi = flat("#8a5030");
  const moss = ramp("#3fa64b"), mossHi = ramp("#7fcb52"), sky = ramp("#83cdf5", 0.25), white = flat("#ffffff"), beam = flat("#bfe6fb"), beamD = flat("#83b8e8");
  function build(t, ph) {
    const prof = [[-23, 0], [23, 0], [24, 14], [20, 27], [11, 35], [0, 38], [-12, 35], [-20, 27], [-24, 14]];
    S.fpr(-12, 9, prof, rock, (x, y, z, nx, ny) => {
      if (ny > 0.9) {
        const d = q => Math.hypot(x - q[0], (z - q[1]) * 0.95);
        if (z > 2 && d([0, 14]) < 18) {
          const fl = z < 9 - Math.abs(x) * 0.15;
          const mid = -2 + (26 - z) * 0.38 * -1 + 6;
          const light = Math.abs(x - mid) < 2 + (28 - z) * 0.13 && z < 29;
          if (fl) return light || Math.hypot(x + 3, (z - 5) * 2.4) < 9 ? floorHi : floor;
          if (light) return ((Math.floor(x + z) + (t >> 3)) & 1) ? beam : (Math.abs(x - mid) < 1.5 ? beamD : r5);
          if (d([2.5, 17]) < 5) return r1;
          if (d([2, 16.5]) < 8) return r2;
          if (d([1.5, 16]) < 11) return (Math.floor(z) % 4 === 0) ? r4 : r3;
          if (d([0.8, 15]) < 14.5) return r5;
          return (Math.floor(z + x * 0.2) % 5 === 0) ? r4 : r3;
        }
        if (z > 1 && d([0, 14]) < 20.5) return rockHi;
      }
      const h = hash(Math.floor(x / 3 + 20), Math.floor((z + y) / 3 + 20));
      return Math.floor(z + Math.sin(x * 0.3 + y * 0.2) * 2) % 7 === 0 ? rockD : h > 0.78 ? rockHi : rock;
    });
    // 天窓と苔
    S.cyl(1, -2, 36.5, 39.2, 7, 6, rockHi, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.hypot(x - 1, y + 2) < 2.6 ? white : sky) : rockHi);
    for (const [x, y, z, r] of [[-14, 6, 32.5, 4], [16, 2, 31, 4.2], [-21, 8, 20, 3], [13, -8, 34, 3.4], [21, 9, 12, 2.6]]) {
      S.ell(x, y, z, r, r, r * 0.55, moss);
      S.ell(x - 1.5, y + 1, z + 1.2, r * 0.55, r * 0.55, r * 0.4, mossHi);
    }
    for (const [x, y, z, r] of [[-19, 13, 3, 6], [18, 14, 4, 7], [-9, 14, 1.5, 3], [7, 16, 1, 2.4]]) S.ell(x, y, z, r, r * 0.8, r * 0.75, rock);
    S.ell(17, 15, 9.5, 4, 3, 2, mossHi); S.ell(-19, 14, 8, 3.5, 2.8, 1.8, moss);
    for (const [x, z0, off] of [[-11, 27, 0], [11, 28, 0.5]]) {
      const a = (t * 2 / N + off) % 1;
      if (a < 0.75) S.art([x, 10, z0 - (z0 - 3) * (a / 0.75) * (a / 0.75)], [".q.", ".E.", "EEE", ".E."], C("#83cdf5"), false);
      else for (const d of [-2, 2]) S.dot([x + d, 10 - d, 4], C("#d4f3ff"), false);
    }
    for (let k = 0; k < 7; k++) {
      const a = (t / N + k / 7) % 1, z = 28 - a * 23;
      S.dot([-2 + (26 - z) * -0.38 + 6 + Math.sin(k * 5 + ph) * 3, 9.5, z], C("#ffffff"), false);
    }
    if (t % 24 < 8) S.spark([-2, 11, 6], t % 24 < 4 ? 2 : 1, C("#ffffff"), C("#c4ec7a"));
    if ((t + 12) % 24 < 8) S.spark([-14, 8, 35], 2, C("#ffffff"), C("#c4ec7a"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lava_tube_iso;
},
function(){
const cuckoo_clock_iso = (() => {
  // からくり鳩時計（アイソメトリック立体）
  const size = 80, N = 48, K = 0.907, OX = 42.7, OY = 69.5;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#9d5a2c"), woodD = ramp("#73391f"), woodHi = ramp("#c98445"), dk = ramp("#4a2418"), face = ramp("#f6ecca", 0.3), gold = ramp("#e8a828"), leaf = ramp("#3fa64b"), leafHi = ramp("#7fcb52"), bird = ramp("#ffc22f", 0.4), beak = ramp("#e2621a"), ink = flat("#251728"), hole = flat("#1e1b2e");
  function build(t, ph) {
    const sw = Math.sin(ph * 4);
    const openA = ease((t - 8) / 4) * (1 - ease((t - 34) / 4));
    const out = ease((t - 11) / 5) * (1 - ease((t - 30) / 5));
    // 重りと振り子
    for (const [x, s] of [[-7, 1], [7, -1]]) {
      const z = 9 + s * Math.sin(ph) * 2.5;
      S.line([x, 3, 22], [x, 3, z + 5], C("#cf8d1e"), false);
      S.ell(x, 3, z, 3.3, 3.3, 5.5, woodD, (lx, ly, lz) => ((Math.floor(lz / 2.2) + Math.floor((lx - ly) / 2.2 + 40)) & 1) ? woodHi : woodD);
    }
    const bx = sw * 8, bz = 10 + Math.abs(sw) * 2;
    S.rod([0, 6, 24], [bx, 6, bz], 0.8, 0.8, woodHi);
    S.rod([bx, 5, bz], [bx, 7.5, bz], 4.5, 4.5, gold);
    // 家
    S.box(0, 0, 23, 17, 10, 2, wood);
    S.box(0, -0.5, 36, 14, 8, 11, woodD, (x, y, z, nx) => (Math.floor((nx > 0.5 ? y : x) + 60) % 5 === 0) ? dk : (nx > 0.5 ? woodD : wood));
    S.fpr(-8.5, 7.5, [[-14, 47], [14, 47], [0, 59]], wood, (x) => Math.floor(x + 60) % 4 === 0 ? woodD : wood);
    for (const s of [-1, 1]) S.fpr(-11, 11, [[s * 20, 45], [s * 20, 48.5], [0, 64], [0, 60.5]], woodHi, (x, y, z, nx, ny, nz) => nz > 0.2 && (Math.floor(y + 40) % 5 === 0 || Math.floor(z + (y > 0 ? 0 : 1)) % 6 === 0) ? wood : woodHi);
    // 文字盤
    S.fpr(7.5, 9, Array.from({ length: 16 }, (_, k) => [Math.cos(k * Math.PI / 8) * 8.5, 35 + Math.sin(k * Math.PI / 8) * 8.5]), woodHi, (x, y, z) => {
      const d = Math.hypot(x, z - 35);
      return d < 6.8 ? face : woodHi;
    });
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; S.dot([Math.sin(a) * 5.4, 9.4, 35 + Math.cos(a) * 5.4], C("#4a2418"), false); }
    S.line([0, 9.4, 35], [Math.sin(ph) * 5, 9.4, 35 + Math.cos(ph) * 5], C("#3a3f55"), false);
    S.line([0, 9.4, 35], [3, 9.4, 37], C("#251728"), false);
    S.dot([0, 9.4, 35], C("#d02432"), false);
    // 扉
    S.box(0, 7.4, 49.5, 5, 0.6, 4.5, hole);
    for (const s of [-1, 1]) {
      const hinge = [s * 5, 8.6, 49.5];
      S.xf(Rz(s * openA * 1.9), hinge);
      S.box(s * 2.5, 8.6, 49.5, 2.5, 0.6, 4.5, s < 0 ? woodHi : wood);
      S.dot([s * 1, 9.5, 49.5], C("#ffc22f"), false);
      S.xf(null);
    }
    // 鳥
    if (out > 0.05) {
      const y = 8 + out * 9, z = 48;
      S.box(0, y * 0.5 + 3, z - 4.5, 1.5, y * 0.5 - 2, 0.8, woodHi);
      S.ell(0, y, z, 4, 4.6, 3.6, bird);
      S.ell(0, y + 2.5, z + 4, 3.1, 3.1, 3.1, bird);
      const sing = t % 6 < 3;
      S.rod([0, y + 4.5, z + 4.3], [0, y + 9, z + (sing ? 5.5 : 4)], 1.6, 0.2, beak);
      if (sing) S.rod([0, y + 4.5, z + 3], [0, y + 8, z + 1.5], 1.1, 0.2, beak);
      S.dot([1.8, y + 4.6, z + 5], C("#251728"), false);
      S.ell(3.6, y - 0.5, z + 0.5, 1.4, 3, 2.2 + (t % 4 < 2 ? 0.8 : 0), beak);
      if (out > 0.9 && t % 8 < 5) for (const s of [-1, 1]) { const n = (t % 8) >> 1; S.line([s * (8 + n), y - s * 3, z + 6], [s * (11 + n), y - s * 5, z + 9], C("#e2621a"), false); S.line([s * (9 + n), y - s * 3, z + 1], [s * (13 + n), y - s * 6, z + 1], C("#e2621a"), false); }
    }
    // 葉
    for (const [x, y, z, rx, ry] of [[-17, 6, 44, 5, 3], [17, 6, 44, 5, 3], [-17, 9, 26, 5.5, 3], [17, 9, 26, 5.5, 3], [-10, 11, 56, 4.5, 3], [10, 11, 56, 4.5, 3], [-16, 8, 34, 3.5, 2.5], [16, 8, 34, 3.5, 2.5]]) {
      S.ell(x, y, z, rx, ry, 2.8, leaf);
      S.ell(x - 1, y + 1.5, z + 1.2, rx * 0.55, ry * 0.6, 1.6, leafHi);
    }
    S.ell(0, 10, 61, 3, 3, 3, gold);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cuckoo_clock_iso;
},
function(){
const vuvuzela_iso = (() => {
  // 応援のブブゼラ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.8, OX = 36.4, OY = 62;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const yel = ramp("#ffc92f", 0.5), yelHi = ramp("#ffe25a", 0.4), band = ramp("#e8901e"), inside = flat("#8a5412"), deep = flat("#4a2418");
  function build(t, ph) {
    const jit = t % 2;
    const a = [-15, 15, 0], b = [10 + jit * 0.4, -10 - jit * 0.4, 45 + jit * 0.6];
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
    let u = [d[0] / L, d[1] / L, d[2] / L];
    const at = s => [a[0] + u[0] * s, a[1] + u[1] * s, a[2] + u[2] * s];
    S.rod(at(-3), at(1.5), 4, 3, band);
    S.rod(at(1.5), at(L * 0.64), 2.5, 4.2, yel);
    for (const s of [9, 22]) S.rod(at(s), at(s + 1.8), 2.8 + s * 0.06, 2.9 + s * 0.06, band);
    S.rod(at(L * 0.64), at(L * 0.82), 4.2, 6, yelHi);
    S.rod(at(L * 0.82), at(L * 0.93), 6, 8.5, yel);
    // ベル口は手前に少し向けて開く
    const f = [u[0] + 0.45, u[1] + 0.55, u[2] + 0.2], fl = Math.hypot(f[0], f[1], f[2]);
    const n = [f[0] / fl, f[1] / fl, f[2] / fl];
    const c = at(L * 0.96);
    const off = k => [c[0] + n[0] * k, c[1] + n[1] * k, c[2] + n[2] * k];
    S.rod(off(-4), off(0), 7, 11, yel);
    S.rod(off(0), off(1.2), 11.5, 11.5, yelHi);
    S.rod(off(1.2), off(1.6), 8.6, 8.6, inside);
    S.rod(off(1.6), off(1.9), 4.5, 4.5, deep);
    // 音の輪
    const e1 = [u[0], u[1], u[2]];
    let s1 = [0.707, 0.707, 0];
    const s2 = [s1[1] * e1[2] - s1[2] * e1[1], s1[2] * e1[0] - s1[0] * e1[2], s1[0] * e1[1] - s1[1] * e1[0]];
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 / N + k / 3) % 1;
      const r = 12 + q * 9, fwd = 4 + q * 15;
      const col = C(q < 0.4 ? "#e2621a" : q < 0.75 ? "#ff9427" : "#ffc22f");
      const ring = [];
      for (let i = -10; i <= 10; i++) {
        const g = i / 10 * (1.15 - q * 0.25) + Math.PI / 2;
        const rr = r * 0.95;
        ring.push([0, 1, 2].map(j => c[j] + e1[j] * (fwd + Math.sin(g) * rr * 0.45 - 4) + (s1[j] * Math.cos(g) + s2[j] * Math.sin(g) * 0.35) * rr));
      }
      S.path(ring, col, false);
      if (q < 0.65) S.path(ring.map(p => [p[0] + u[0], p[1] + u[1], p[2] + u[2]]), col, false);
    }
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 / N + k * 0.5) % 1;
      const p = k ? [18 + Math.sin(q * 7) * 2, 4, 2 + q * 10] : [-20 + Math.sin(q * 7) * 2, 2, 16 + q * 18];
      S.art(p, ["..TT.", "..T.T", "..T..", "TTT..", "TTT.."], C("#8a3fae"), false);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return vuvuzela_iso;
},
function(){
const expressive_brows_iso = (() => {
  // 表情ゆたかな眉毛（アイソメトリック立体）
  const size = 80, N = 48, K = 0.932, OX = 39.5, OY = 61.4;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#ffcc9e", 0.36), skinD = ramp("#e3a67c", 0.4), hair = ramp("#73391f"), hairHi = ramp("#9d5a2c"), brow = ramp("#4a2418"), white = flat("#ffffff"), ink = flat("#251728"), cheek = flat("#f58a96"), mouth = flat("#6e0f1e"), tongue = flat("#d85a72");
  const fnorm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const F = fnorm([0.55, 0.83, 0.1]), R = fnorm([0.83, -0.55, 0]), U = fnorm([-F[2] * F[0], -F[2] * F[1], F[0] * F[0] + F[1] * F[1]]);
  const Cn = [0, 0, 23], RX = 21;
  const surf = (a, b, lift) => { const w = Math.sqrt(Math.max(0, 1 - a * a - b * b)); const r = RX + (lift || 0); return [0, 1, 2].map(i => Cn[i] + r * (a * R[i] + b * U[i] + w * F[i])); };
  function build(t, ph) {
    const poses = [{ in: 0.4, out: 0.36, mid: 0.52, gap: 0.2 }, { in: 0.14, out: 0.56, mid: 0.34, gap: 0.08 }, { in: 0.54, out: 0.2, mid: 0.38, gap: 0.16 }];
    const g = (t + 4) % 48, i = Math.floor(g / 16), k = ease((g % 16) / 4);
    const A = poses[(i + 2) % 3], B = poses[i], m = n => A[n] + (B[n] - A[n]) * k;
    const bounce = g % 16 < 4 ? 0 : Math.sin(t * Math.PI / 4) * 0.025;
    const blink = g % 16 === 10, big = i === 0 ? k * 0.025 : 0;
    S.ell(0, 0, 23, RX, RX, RX, skin, (x, y, z, nx, ny, nz) => {
      const a = nx * R[0] + ny * R[1], b = nx * U[0] + ny * U[1] + nz * U[2], w = nx * F[0] + ny * F[1] + nz * F[2];
      if (nz > 0.93 - (w < 0.3 ? 0.5 : 0) || (w < 0.1 && b > -0.25) || (w < 0.45 && b > 0.5) || b > 0.82) return ((Math.floor(x + y * 0.5 + 60) % 6) < 2) ? hairHi : hair;
      if (w > 0) {
        for (const s of [-1, 1]) {
          const ex = a - s * 0.33, ey = b + 0.03;
          if (blink) { if (Math.abs(ex) < 0.15 && Math.abs(ey) < 0.03) return ink; }
          else {
            const e = Math.hypot(ex, ey / 1.1);
            if (e < 0.16 + big) {
              if (Math.hypot(ex + s * (i === 1 ? 0.03 : 0), ey + (i === 2 ? 0.04 : 0)) < 0.09) return Math.hypot(ex + 0.04, ey - 0.03) < 0.04 ? white : ink;
              return white;
            }
            if (e < 0.19 + big) return skinD;
          }
          if (Math.hypot((a - s * 0.56) / 1.6, b + 0.26) < 0.09) return cheek;
        }
        if (Math.abs(a) < 0.05 && b < -0.18 && b > -0.26) return skinD;
        if (i === 0) { const e = Math.hypot(a / 0.14, (b + 0.5) / (0.07 + 0.11 * k)); if (e < 1) return b < -0.54 ? tongue : mouth; }
        else if (i === 1) { const curve = -0.45 - a * a * 2.6; if (Math.abs(a) < 0.27 && Math.abs(b - curve) < 0.045) return mouth; }
        else if (Math.abs(a) < 0.27 && Math.abs(b + 0.47 - Math.sin(a * 26) * 0.035) < 0.035) return mouth;
      }
      return skin;
    });
    for (const s of [-1, 1]) {
      const e = [0, 1, 2].map(j => Cn[j] + R[j] * s * 21 - F[j] * 2 - U[j] * 2);
      S.ell(e[0], e[1], e[2], 4, 4, 6, skin);
      S.ell(e[0] + F[0] * 3, e[1] + F[1] * 3, e[2], 1.6, 1.6, 3, skinD);
    }
    // 太い眉
    const gap = m("gap");
    for (const s of [-1, 1]) {
      const p0 = surf(s * gap, m("in") + bounce, 1.4), p1 = surf(s * (gap + 0.24), m("mid") + bounce, 1.8), p2 = surf(s * (gap + 0.54), m("out") + bounce, 1.4);
      S.chain([p0, p1], 2.7, 3, brow, null, 0.9);
      S.chain([p1, p2], 3, 1.3, brow, null, 0.9);
    }
    const nose = surf(0, -0.22, 0.4);
    S.ell(nose[0], nose[1], nose[2], 2.2, 2.2, 2, skin);
    if (i === 1 && k > 0.6) {
      const p = [10, -10, 46];
      S.art(p, ["cc.cc", "c...c", ".....", "c...c", "cc.cc"], C("#d02432"), false);
    }
    const q = (t % 16) / 16;
    if (q < 0.85) for (const s of [-1, 1]) {
      const x = s * (22 + q * 4), z = 38 + Math.sin(q * 3.14) * 9 - q * 8, p = [x * 0.68, -x * 0.68, z];
      S.art(p, ["..D..", "..D..", ".DED.", "DEqED", "DEEED", ".DDD."], C("#2767b8"), false);
      S.art(p, ["...", "...", ".q.", "..."], C("#d4f3ff"), false);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return expressive_brows_iso;
},
function(){
const hide_and_seek_iso = (() => {
  // 木陰のかくれんぼ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.701, OX = 40, OY = 55.1;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const grass = ramp("#3fa64b"), dirt = ramp("#73391f"), bark = ramp("#9d5a2c"), barkD = ramp("#73391f"), leaf = ramp("#2f9150"), leafHi = ramp("#5fbc4c"), leafTop = ramp("#9ad860", 0.45);
  const skin = ramp("#ffcc9e", 0.34), hair = ramp("#2e2b4a", 0.4), hairB = ramp("#73391f"), shirt = ramp("#ff9427"), pants = ramp("#2767b8"), shoe = ramp("#73391f"), red = ramp("#d02432"), white = flat("#ffffff"), ink = flat("#251728"), cheek = flat("#f58a96"), sock = ramp("#83cdf5"), ball = ramp("#ffc22f", 0.4);
  function build(t, ph) {
    const counting = t < 26;
    const look = t < 28 ? 0 : t < 36 ? -1 : t < 44 ? 1 : 0;
    const peek = Math.sin(ph * 3);
    S.cyl(0, 0, -5, -1, 29, 29, dirt);
    S.cyl(0, 0, -1, 0.5, 29.5, 29.5, grass, (x, y) => hash(Math.floor(x), Math.floor(y)) > 0.9 ? leafHi : grass);
    // 幹と根
    S.cyl(3, -7, 0, 40, 8, 6.5, bark, (x, y, z) => (Math.floor((Math.atan2(y + 7, x - 3) + 4) * 5) % 3 === 0 && (z + x * 2) % 11 < 7) ? barkD : bark);
    for (const a of [0.2, 1.7, 3.2]) S.rod([3 + Math.cos(a) * 5, -7 + Math.sin(a) * 5, 5], [3 + Math.cos(a) * 13, -7 + Math.sin(a) * 13, 0.5], 3.2, 1.4, barkD);
    const s = Math.sin(ph) * 0.8;
    for (const [x, y, z, r] of [[-7, -10, 44, 10], [13, -13, 43, 10], [2, -16, 50, 11], [3, -5, 49, 10], [-3, -15, 40, 8], [9, 0, 43, 7]]) {
      S.ell(x + s, y - s, z, r, r, r * 0.78, leaf, (lx, ly, lz) => { const h = hash(Math.floor(lx / 2 + 40), Math.floor((ly + lz) / 2 + 40)); return lz > z + r * 0.35 ? (h > 0.7 ? leafTop : leafHi) : h > 0.8 ? leafHi : leaf; });
    }
    // 隠れる子：頭の先と靴がのぞく
    const hx0 = 12.5 + peek, hy0 = -13 - peek;
    S.ell(hx0, hy0, 23, 6.5, 6.5, 6.5, skin);
    S.ell(hx0 - 0.5, hy0 - 0.5, 26.5, 7.2, 7.2, 4.6, hairB);
    S.ell(hx0 + 2, hy0 + 5.6, 23, 1.2, 1.2, 1.6, ink);
    S.dot([hx0 + 2, hy0 + 7, 24], C("#ffffff"), true);
    S.ell(hx0 + 4, hy0 + 4.6, 20.6, 1.6, 1.4, 1, cheek);
    S.cyl(13, -9, 5, 18, 3.6, 3.6, sock);
    const up = t % 24 < 6 ? 1.5 : 0;
    S.ell(14.5, -7, 3, 4.5, 3.6, 3, red);
    S.ell(20, -10, 2.5 + up, 4.5, 3.6, 2.6, red);
    S.cyl(15, -9, 0.5, 2, 4, 4, white);
    // 鬼
    const hop = !counting && t % 8 < 4 ? 1.5 : 0;
    const px = -8, py = 12;
    for (const s2 of [-1, 1]) {
      S.rod([px + s2 * 3.3, py, 3], [px + s2 * 3, py, 11], 2.4, 2.6, pants);
      S.ell(px + s2 * 3.6, py + 1.5, 1.8, 3, 4, 2, shoe);
    }
    S.cyl(px, py, 10 + hop, 22 + hop, 7, 5.2, shirt, (x, y, z) => z < 12 + hop ? barkD : shirt);
    const hx = px + look * 0.8, hy = py - look * 0.8, hz = 30 + hop - (counting ? 1.5 : 0);
    S.ell(hx, hy, hz, 8.5, 8.5, 8.2, skin);
    S.ell(hx, hy, hz + 3, 9.2, 9.2, 7, hair, (x, y, z) => ((x - hx) * 0.5 + (y - hy) * 0.87 > 3.5 && z < hz + 5.5) ? null : hair);
    S.ell(hx - 2, hy - 3, hz - 0.5, 8.4, 8.4, 7, hair);
    const F = [0.5, 0.866], R = [0.866, -0.5];
    const face = (u, z, d) => [hx + F[0] * d + R[0] * u, hy + F[1] * d + R[1] * u, z];
    if (counting) {
      for (const s2 of [-1, 1]) {
        const hand = face(s2 * 3.8, hz - 0.5, 9.5);
        S.rod([px + R[0] * s2 * 6, py + R[1] * s2 * 6, 19], [hand[0], hand[1], hz - 3], 2.2, 1.9, shirt);
        S.ell(hand[0], hand[1], hand[2], 3, 3, 3.4, skin);
        S.line([hand[0] + 2, hand[1] + 2, hz + 2], [hand[0] + 2, hand[1] + 2, hz - 1], C("#b9805f"), false);
      }
      S.art(face(0, hz - 6, 9), ["aaa"], C("#6e0f1e"), true);
      const n = Math.floor(t / 8) + 1;
      for (let k = 0; k < n && k < 3; k++) S.ell(-18 + k * 6, 14 - k * 6, 46 + (t % 8 < 3 && k === n - 1 ? 2 : 0), 2.6, 2.6, 2.6, ball);
    } else {
      for (const s2 of [-1, 1]) {
        const a = [px + R[0] * s2 * 5.5, py + R[1] * s2 * 5.5, 20 + hop], b = [px + R[0] * s2 * 10, py + R[1] * s2 * 10, 13 + hop];
        S.rod(a, b, 2.2, 2, shirt);
        S.ell(b[0], b[1], b[2], 2.3, 2.3, 2.3, skin);
        S.art(face(s2 * 3.3 + look, hz, 8.6), ["qK", "KK", "KK"].map(r => r), C("#251728"), false);
        S.dot(face(s2 * 3.3 + look, hz, 8.6), C("#ffffff"), false, -1, -1);
        S.art(face(s2 * 5.2, hz - 3, 8), ["oo"], C("#f58a96"), false);
      }
      S.art(face(look, hz - 4.5, 9), ["aa", "aa"], C("#a3162a"), false);
      if (t < 34) S.art([-12, 10, 50], ["cc", "cc", "cc", "cc", "..", "cc"], C("#d02432"), false);
      else S.art([-12, 10, 50], [".BBB.", "B...B", "...B.", "..B..", ".....", "..B.."], C("#2767b8"), false);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hide_and_seek_iso;
},
function(){
const ladder_shelf_iso = (() => {
  // はしご型の飾り棚（アイソメトリック立体）
  const size = 80, N = 48, K = 0.716, OX = 43.9, OY = 61.1;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c98445"), woodD = ramp("#9d5a2c"), woodHi = ramp("#eab373"), pot = ramp("#e2621a"), leaf = ramp("#2f9150"), leafHi = ramp("#7fcb52"), jar = ramp("#83cdf5", 0.45), cork = ramp("#73391f"), page = ramp("#f6ecca", 0.3), white = ramp("#e8eefa", 0.4), purple = ramp("#9650b8"), blue = ramp("#2767b8"), red = ramp("#d02432"), green = ramp("#2f9150"), yellow = ramp("#e8a828");
  function build(t, ph) {
    // 壁に立てかけたはしご
    const yAt = z => 7 - z * 0.24;
    for (const s of [-1, 1]) {
      S.rod([s * 23, yAt(0), 0], [s * 18, yAt(60), 60], 2.2, 2, s < 0 ? wood : woodD);
      S.ell(s * 18, yAt(60), 60.5, 2.4, 2.4, 2.4, woodHi);
    }
    const shelves = [[6, 10], [23, 8.5], [40, 7]];
    for (const [z, d] of shelves) {
      const w = 25 - z * 0.08;
      S.box(0, yAt(z) + 1, z, w, d, 1.4, woodHi, (x, y, zz, nx, ny, nz) => nz > 0.5 ? woodHi : wood);
    }
    // 上段
    S.cyl(8, yAt(40) + 2, 41.4, 49, 3.6, 5, pot);
    S.cyl(8, yAt(40) + 2, 48, 50, 5.6, 5.6, pot);
    for (const [dx, dy, dz, r] of [[-2, 0, 53, 4], [3, -1, 54, 4.2], [0, 1, 56, 4]]) S.ell(8 + dx, yAt(40) + 2 + dy, dz, r, r, r * 0.85, leaf, (x, y, z) => z > dz + 1.5 ? leafHi : leaf);
    S.cyl(-10, yAt(40) + 2, 41.4, 49, 4.2, 4.2, jar, (x, y, z) => z > 44 && z < 46 ? white : jar);
    S.cyl(-10, yAt(40) + 2, 49, 51, 2, 2, jar);
    S.cyl(-10, yAt(40) + 2, 51, 53, 2.6, 2.6, cork);
    // 中段：本と丸びん
    let x = -18;
    for (const [w, h, m] of [[3.6, 12, red], [3.4, 10, green], [4.4, 13, blue], [2.8, 9, yellow]]) {
      S.box(x + w / 2, yAt(23) + 2, 24.4 + h / 2, w / 2 - 0.2, 5, h / 2, m, (px, py, z, nx, ny) => ny > 0.5 && (Math.floor(z - 24) === 2 || Math.floor(z - 24) === h - 3) ? page : m);
      x += w;
    }
    S.rod([0, yAt(23) + 4, 24.5], [5, yAt(23) + 4, 34], 2, 2, purple);
    S.ell(13, yAt(23) + 3, 29, 5, 5, 4.8, white, (px, py, z) => Math.abs(z - 29) < 0.8 ? blue : white);
    S.cyl(13, yAt(23) + 3, 33, 36, 2, 2.4, white);
    // 下段：積んだ本・小びん・鉢
    S.box(-12, yAt(6) + 3, 9.4, 8, 6, 2, red, (px, py, z, nx) => nx > 0.5 ? page : red);
    S.box(-12.5, yAt(6) + 3, 13.2, 7, 5.4, 1.8, green, (px, py, z, nx) => nx > 0.5 ? page : green);
    S.ell(-11, yAt(6) + 3, 18, 3.4, 3.4, 3.2, purple);
    S.cyl(-11, yAt(6) + 3, 20.5, 22.5, 1.4, 1.4, cork);
    S.cyl(11, yAt(6) + 3, 7.4, 16, 4.5, 6, white, (px, py, z) => z > 11 && z < 13 ? blue : white);
    for (const [dx, dy, dz] of [[-3, 0, 18], [1, -2, 20], [3, 2, 18]]) S.ell(11 + dx, yAt(6) + 3 + dy, dz, 3.6, 3.6, 3.2, leaf, (px, py, z) => z > dz + 1 ? leafHi : leaf);
    // そよぐ蔓
    function vine(x0, y0, z0, n, amp, off) {
      for (let k = 0; k <= n; k++) {
        const sway = Math.sin(k * 0.28 + off) * 1.4 + Math.sin(ph * 2 - k * 0.15 + off) * amp * k / n;
        const p = [x0 + sway, y0 - sway * 0.3, z0 - k];
        S.dot(p, C("#14503a"), true); S.dot(p, C("#2f9150"), true, 1, 0);
        if (k % 5 === 3) {
          const d = (k % 10 === 3) ? -1 : 1;
          const flap = Math.sin(ph * 4 + k + off) * 0.8;
          S.ell(p[0] + d * 2.4, p[1] - d * 1.2, p[2] + flap, 2.4, 2.4, 1.6, d < 0 ? leaf : leafHi);
        }
      }
    }
    vine(12, yAt(40) + 9, 49, 25, 3, 0);
    vine(3, yAt(40) + 8.5, 48, 15, 2, 2);
    vine(16, yAt(6) + 12, 16, 13, 2, 4);
    if (t % 24 < 8) S.spark([-9, yAt(40) + 7, 48], t % 24 < 4 ? 2 : 1, C("#ffffff"), C("#d4f3ff"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ladder_shelf_iso;
},
function(){
const kompot_iso = (() => {
  // 果実ごと煮たコンポート水（アイソメトリック立体）
  const size = 80, N = 48, K = 0.782, OX = 38, OY = 60.3;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const glass = ramp("#d4f3ff", 0.28), glassR = ramp("#83cdf5", 0.35), juice = ramp("#d02432", 0.45), juiceHi = ramp("#f0668a", 0.35), plum = ramp("#663089"), apricot = ramp("#ff9427"), white = flat("#ffffff");
  function build(t, ph) {
    const tilt = -0.72 - 0.07 * Math.sin(ph);
    const M = Rax(1, 1, 0, tilt), piv = [9, -9, 34];
    const tr = (x, y, z) => { const q = ap(M, [0, 0, 0], x - piv[0], y - piv[1], z - piv[2]); return [q[0] + piv[0], q[1] + piv[1], q[2] + piv[2]]; };
    const surfZ = 33;
    const liquid = (x, y, z) => {
      const w = tr(x, y, z), s = surfZ + Math.sin((w[0] - w[1]) * 0.35 + ph * 4) * 0.8;
      if (Math.abs((x - piv[0]) - (y - piv[1]) + 13) < 1.2 && x + y > 4) return white;
      if (w[2] < s) return w[2] > s - 1.8 ? juiceHi : juice;
      return glass;
    };
    S.xf(M, piv);
    S.chain([[15, -15, 46], [21, -21, 43], [21, -21, 28], [16, -16, 23]], 2.3, 2.3, glassR);
    S.cyl(9, -9, 18, 22, 10, 12.5, glassR, liquid);
    S.cyl(9, -9, 22, 40, 12.5, 11, glass, liquid);
    S.cyl(9, -9, 40, 49, 11, 10, glass, liquid);
    S.cyl(9, -9, 49, 51, 11.5, 11.5, glassR, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x - 9, y + 9) < 9 ? glass : glassR);
    S.xf(null);
    // 果実（水差しの手前に透けて見える）
    const fruit = [[4, 33, 4.3, plum, 0], [13, 30, 4.2, apricot, 2], [9, 23, 4, apricot, 4], [16, 38, 3.4, plum, 1]];
    for (const [u, z, r, m, off] of fruit) {
      const w = tr(9, -9, z + 2), bz = w[2] + Math.sin(ph * 2 + off) * 2;
      const x = w[0] + 9.5 + (u - 9) * 0.6, y = w[1] + 9.5 - (u - 9) * 0.6;
      S.ell(x, y, bz, r, r, r, m);
      S.dot([x - 1, y + 2.5, bz + 3], C("#ffffff"), false);
      S.dot([x, y + 2, bz + r + 1], C("#73391f"), false);
    }
    // 杯
    const cx = -13, cy = 13, level = 13 + 3 * (0.5 - 0.5 * Math.cos(ph));
    S.cyl(cx, cy, 0, 2.5, 8, 8, glassR);
    S.cyl(cx, cy, 2.5, 25, 7.5, 9.5, glass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const d = Math.hypot(x - cx, y - cy); return d > 8 ? glassR : juiceHi; }
      if (Math.abs((x - cx) - (y - cy) + 8) < 1.2) return white;
      return z < level ? (z > level - 1.8 ? juiceHi : juice) : glass;
    });
    const fz = 6 + level * 0.3 + Math.sin(ph) * 1.5;
    S.ell(cx + 7, cy + 5, fz, 3, 3, 3, plum);
    // 注ぎ
    const lip = tr(1.2, -1.2, 50);
    for (let k = 0; k <= 36; k++) {
      const u = k / 36;
      const p = [lip[0] + (cx - lip[0]) * u, lip[1] + (cy - lip[1]) * u, lip[2] + (level + 9 - lip[2]) * u * u];
      const w = Math.sin(k * 0.9 - ph * 8);
      S.dot(p, C(w > 0.5 ? "#f0668a" : "#d02432"), false);
      S.dot(p, C("#d02432"), false, 1, 0);
      S.dot(p, C(w > 0 ? "#a3162a" : "#d02432"), false, -1, 0);
    }
    for (let k = 0; k < 4; k++) {
      const u = (t * 4 / N + k / 4) % 1, d = k % 2 ? 1 : -1;
      S.dot([cx + d * (2 + u * 6), cy - d * (2 + u * 6), 25.5 + Math.sin(u * 3.14) * 5], C(u < 0.5 ? "#d02432" : "#f0668a"), false);
    }
    if (t % 24 < 12) S.spark([cx + 2, cy + 8, 20], 1, C("#ffffff"), C("#83cdf5"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kompot_iso;
},
function(){
const rag_doll_iso = (() => {
  // 手縫いの布人形（アイソメトリック立体）
  const size = 80, N = 48, K = 0.872, OX = 40, OY = 56.6;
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 248, 226];
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const C = h => pack(rgb(h));
  const OUT = pack([37, 23, 40]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, t, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], fx = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? ap(curM, curT, o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const world = p => curM ? ap(curM, curT, p[0], p[1], p[2]) : p;
  const S = {
    xf(M, pivot, T) { // pivot を中心に M で回し、T だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, [0, 0, 0], p[0], p[1], p[2]);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に伸びる多角柱（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.001;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l;
      let M = Math.hypot(ux, uy) < 1e-4 ? (uz > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1]) : Rax(-uy, ux, 0, Math.acos(uz));
      const keepM = curM, keepT = curT;
      curT = keepM ? ap(keepM, keepT, a[0], a[1], a[2]) : a;
      curM = keepM ? mul(keepM, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = keepM; curT = keepT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから上書き描画（光・粒・線）。test=true なら手前の立体に隠れる
    dot(p, c, test, ox, oy) { const w = world(p); fx.push([0, w, c, test, ox || 0, oy || 0]); },
    line(a, b, c, test) { fx.push([1, world(a), world(b), c, test]); },
    path(pts, c, test) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, test); },
    spark(p, r, c1, c2) { fx.push([2, world(p), r, c1, c2 || c1]); },
    art(p, rows, c, test) { const w = world(p); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") fx.push([0, w, c, test, i - (row.length >> 1), j - (rows.length >> 1)]); }); }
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
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const inv = A < 0; // 視線が円すいの軸に近いときは内側が2根の外側になる
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = inv ? za : (sa > za ? sa : za);
      if (inv ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = inv ? sa : sb;
        if (s < lo) return false;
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

  const scr = w => [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  function put(x, y, c, d, test) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (test && col[i] && d < dep[i] - 2.5) return;
    px[i] = c;
  }
  function render(t) {
    prims = []; fx = []; curM = null; curT = null;
    build(t, t * Math.PI * 2 / N);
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6.5;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of fx) {
      if (q[0] === 0) {
        const s = scr(q[1]);
        put(s[0] + q[4], s[1] + q[5], q[2], q[1][0] + q[1][1] + q[1][2], q[3]);
      } else if (q[0] === 1) {
        const a = scr(q[1]), b = scr(q[2]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const u = k / n, d = q[1][0] + q[1][1] + q[1][2] + (q[2][0] + q[2][1] + q[2][2] - q[1][0] - q[1][1] - q[1][2]) * u;
          put(Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), q[3], d, q[4]);
        }
      } else {
        const s = scr(q[1]), r = q[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[4] : q[3];
          put(s[0] + k, s[1], c, 0, false); put(s[0], s[1] + k, c, 0, false);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const yarn = ramp("#d02432"), yarnD = ramp("#a3162a"), yarnHi = ramp("#ec3d3c"), skin = ramp("#ffd8b0", 0.36), dress = ramp("#3f9ce0"), dressD = ramp("#2767b8"), dot = flat("#d4f3ff"), white = ramp("#e8eefa", 0.4), patch = ramp("#ffc22f", 0.35), leg = ramp("#f6ecca", 0.34), stripe = ramp("#d02432"), shoe = ramp("#73391f"), sleeve = ramp("#2767b8"), ink = flat("#251728"), navy = flat("#3a3f55"), blue = flat("#2767b8"), btnHi = flat("#bcc6dc"), cheek = flat("#f58a96"), thread = flat("#6e0f1e");
  function build(t, ph) {
    const F = [0.5, 0.866, 0], R = [0.866, -0.5, 0];
    const at = (r, f, z) => [R[0] * r + F[0] * f, R[1] * r + F[1] * f, z];
    // 脚
    for (const d of [-1, 1]) {
      const flap = Math.max(0, Math.sin(ph * 4) * d) * 5;
      const hip = at(d * 6, 5, 5), foot = at(d * 12, 23, 4 + flap);
      S.rod(hip, foot, 3.6, 3.4, leg, (x, y, z) => Math.floor(z / 3.2) % 2 ? stripe : leg);
      S.ell(foot[0], foot[1], foot[2] + 0.5, 4.6, 4.8, 4.4, shoe);
      S.dot(at(d * 12, 28, 6 + flap), C("#f6ecca"), true);
    }
    // 服
    S.cyl(0, 0, 0, 7, 15, 13, dressD);
    S.cyl(0, 0, 7, 23, 13, 6.5, dress, (x, y, z) => ((Math.floor((x - y) / 4 + 40) + Math.floor(z / 4) * 2) % 4 === 0 && z % 4 < 1.4) ? dot : dress);
    const pp = at(5.5, 11.3, 9);
    S.box(pp[0], pp[1], pp[2], 2.8, 2.8, 2.8, patch);
    for (const k of [-1.5, 0, 1.5]) { S.dot([pp[0] + k, pp[1] + 2.9, pp[2] + k], C("#e2621a"), true); S.dot([pp[0] + k, pp[1] + 2.9, pp[2] - k], C("#e2621a"), true); }
    for (const d of [-1, 1]) { const c = at(d * 4, 6, 22); S.ell(c[0], c[1], c[2], 4.6, 4.6, 2.4, white); }
    // 腕
    for (const d of [-1, 1]) {
      const sh = at(d * 7, 1, 20), hand = at(d * 17, 5, 10 + Math.sin(ph * 2 + d * 1.5) * 2);
      S.rod(sh, hand, 3.2, 2.6, sleeve);
      S.ell(hand[0], hand[1], hand[2], 3.2, 3.2, 3.2, skin);
    }
    // 首をかしげる頭
    S.xf(Rax(0.5, 0.866, 0, 0.2 * Math.sin(ph)), [0, 0, 23]);
    const H = [0, 0, 37];
    S.ell(0, 0, 37, 14.5, 14.5, 13.5, skin, (x, y, z, nx, ny, nz) => {
      const u = nx * R[0] + ny * R[1], w = nx * F[0] + ny * F[1], v = nz;
      if (w > 0.2) {
        for (const d of [-1, 1]) {
          const e = Math.hypot(u - d * 0.34, v - 0.0);
          const r = d < 0 ? 0.19 : 0.165;
          if (e < r) {
            if ((Math.abs(u - d * 0.34 - 0.06) < 0.035 || Math.abs(u - d * 0.34 + 0.06) < 0.035) && Math.abs(v) < 0.035) return btnHi;
            if (Math.abs(v) < 0.025 && Math.abs(u - d * 0.34) < 0.07) return btnHi;
            return e > r - 0.05 ? ink : d < 0 ? navy : blue;
          }
          if (Math.hypot((u - d * 0.57) / 1.5, v + 0.27) < 0.095) return cheek;
        }
        const curve = -0.36 + u * u * 1.2;
        if (Math.abs(u) < 0.26 && Math.abs(v - curve) < 0.038) return thread;
        if (Math.abs(v - curve) < 0.1 && (Math.abs(u) < 0.025 || Math.abs(Math.abs(u) - 0.13) < 0.025)) return thread;
      }
      return skin;
    });
    // 毛糸の髪
    S.ell(0, 0, 39, 15.6, 15.6, 13.8, yarn, (x, y, z, nx, ny, nz) => {
      const u = x * R[0] + y * R[1], w = x * F[0] + y * F[1];
      if (w > 4 && z < 46 - Math.abs(u) * 0.28 + Math.sin(u * 1.2) * 1.2) return null;
      if (z < 30) return null;
      const s = Math.floor((Math.atan2(ny, nx) + 4) * 7 + nz * 3) % 3;
      return s === 0 ? yarnD : s === 1 ? yarn : yarnHi;
    });
    for (const d of [-1, 1]) {
      const swing = Math.sin(ph * 2 + d) * 1.3;
      for (let k = 0; k < 5; k++) {
        const c = at(d * (14.5 + k * 1.2) + swing * k / 4, 3, 36 - k * 4.4);
        S.ell(c[0], c[1], c[2], 4.3 - k * 0.3, 4.3 - k * 0.3, 3.2, k % 2 ? yarnD : yarnHi);
      }
      const e = at(d * 20 + swing, 3, 14.5);
      S.ell(e[0], e[1], e[2], 3.4, 3.4, 1.6, patch);
      S.ell(e[0], e[1], e[2] - 2.6, 2.6, 2.6, 2.4, yarn);
    }
    S.xf(null);
    if (t % 24 < 8) S.spark([16, -18, 52], t % 24 < 4 ? 2 : 1, C("#ffffff"), C("#f58a96"));
    if ((t + 12) % 24 < 8) S.spark([-18, 16, 50], t % 24 < 16 ? 1 : 2, C("#ffffff"), C("#ffc22f"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rag_doll_iso;
}
]);
