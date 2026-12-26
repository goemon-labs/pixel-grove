window.pixelBatch("5741-iso",[
function(){
const finish_tape_iso = (() => {
  // 歓喜のゴールテープ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.782, OX = 43.9, OY = 65.4;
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

  const skin = ramp("#ffcc9e", 0.36), skinD = ramp("#e3a67c", 0.4), shirt = ramp("#d02432"), pants = ramp("#2767b8"), shoe = ramp("#ffc22f", 0.4), hair = ramp("#73391f"), band = ramp("#ffc22f", 0.35), bib = ramp("#ffffff", 0.3), ink = flat("#251728"), cheek = flat("#f58a96"), mouth = flat("#6e0f1e"), tape = ramp("#eef2fb", 0.34), tapeS = ramp("#bcc6dc", 0.4), num = flat("#3a3f55");
  const cols = ["#d02432", "#ff9427", "#3f9ce0", "#3fa64b", "#f0668a", "#9650b8"];
  function build(t, ph) {
    const run = Math.sin(ph * 6), bob = Math.abs(run) * 2;
    const cut = t >= 12 && t < 44, u = cut ? ease((t - 12) / 16) : 0;
    for (const d of [-1, 1]) {
      const lift = Math.max(0, run * d), hip = [d * 4, 0, 20 + bob], knee = [d * 5, 2 + lift * 8, 11 + lift * 6], foot = [d * 5, 2 - lift * 4 + (1 - lift) * d * run * 3, 2.5 + lift * 8];
      S.rod(hip, knee, 3.4, 2.8, skin);
      S.rod(knee, foot, 2.6, 2.2, skinD);
      S.ell(foot[0], foot[1] + 1.5, foot[2] - 0.5, 3.2, 4.8, 2.4, shoe);
      S.ell(knee[0], knee[1], knee[2], 2.8, 2.8, 2.8, skin);
    }
    S.box(0, 0, 21.5 + bob, 7.5, 5, 3.5, pants);
    S.fpr(-4.8, 4.8, [[-7.5, 24 + bob], [7.5, 24 + bob], [10, 37 + bob], [-10, 37 + bob]], shirt, (x, y, z, nx, ny) => {
      if (ny > 0.9 && Math.abs(x) < 5 && z > 27 + bob && z < 34 + bob) return (Math.abs(Math.abs(x) - 2) < 0.9 && z > 28 + bob && z < 33 + bob) ? num : bib;
      return shirt;
    });
    for (const d of [-1, 1]) {
      const sh = [d * 9.5, 0, 35 + bob], el = [d * 17, 0, 40 + bob], hand = [d * 18, 1, 53 + bob + run * d];
      S.ell(sh[0], sh[1], sh[2], 3.2, 3.2, 3.2, shirt);
      S.rod(sh, el, 2.8, 2.4, skin);
      S.ell(el[0], el[1], el[2], 2.4, 2.4, 2.4, skin);
      S.rod(el, hand, 2.3, 2.1, skin);
      S.ell(hand[0], hand[1], hand[2] + 1, 3, 3, 3.2, skin);
    }
    const hz = 47 + bob;
    S.ell(0, 0, hz, 8.8, 8.8, 8.6, skin);
    S.ell(0, -1.2, hz + 3, 9.4, 9.2, 7.2, hair, (x, y, z) => (y > 2.5 && z < hz + 5) ? null : hair);
    S.ell(0, 0, hz, 9.2, 9.2, 9, band, (x, y, z) => Math.abs(z - (hz + 4)) < 1.2 ? band : null);
    for (const d of [-1, 1]) {
      S.art([d * 3.4 + 1, 8.6, hz + 0.5], d < 0 ? [".K.", "K.K"] : [".K.", "K.K"], C("#251728"), false);
      S.art([d * 5.4 + 0.5, 7.4, hz - 3], ["oo"], C("#f58a96"), false);
    }
    S.ell(0.5, 8, hz - 4.2, 2.8, 1.4, 2.3, mouth);
    // ゴールテープ
    const ty = 8.5, tz = 30 + bob, L = 29;
    if (!cut) {
      const slide = t >= 44 ? 1 - ease((t - 43) / 4) : 0;
      for (const d of [-1, 1]) {
        const x0 = d * slide * 22, x1 = d * L;
        if (Math.abs(x1 - x0) > 1) S.box((x0 + x1) / 2, ty, tz, Math.abs(x1 - x0) / 2, 0.8, 2.6, tape, (x, y, z) => z < tz - 1.3 ? tapeS : tape);
      }
    } else {
      for (const d of [-1, 1]) {
        let prev = [d * L, ty, tz];
        for (let k = 1; k <= 12; k++) {
          const q = k / 12;
          const p = [d * (L - q * (L - 2 - u * 16)), ty + q * u * 7 + Math.sin(q * 6 - ph * 8 + d) * 2 * q * u, tz - q * u * 15 + Math.sin(q * 7 - ph * 8 + d) * 3.5 * q * u];
          S.rod(prev, p, 1.9, 1.9, k % 4 < 2 ? tapeS : tape);
          prev = p;
        }
      }
      if (t < 18) S.spark([0, 10, tz], 8 - (t - 12), C("#fff6ae"), C("#ffc22f"));
    }
    for (let k = 0; k < 24; k++) {
      const a = (t * 2 / N + hash(k, 1)) % 1;
      const x = -27 + hash(k, 2) * 54 + Math.sin(ph * 3 + k) * 2, z = 66 - a * 64;
      const p = [x, -x * 0.25 + (k % 2 ? 6 : -6), z], c = C(cols[k % 6]), flip = (t + k * 3) % 8 < 4;
      S.dot(p, c, true); S.dot(p, c, true, 1, flip ? 0 : 1); S.dot(p, c, true, flip ? 0 : 1, 1);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return finish_tape_iso;
},
function(){
const rosti_iso = (() => {
  // かりかり芋のレシュティ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.687, OX = 30, OY = 56.1;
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

  const iron = ramp("#3f4260"), ironHi = ramp("#73789e"), ironIn = ramp("#2a2840", 0.3), gold = ramp("#e8a828"), goldHi = ramp("#ffd23a", 0.4), brown = ramp("#b56a14"), dk = ramp("#8a5412"), white = flat("#ffffff");
  function build(t, ph) {
    const half = t % 24, second = t >= 24;
    const u = clamp((half - 8) / 12), jump = Math.sin(u * Math.PI);
    S.rod([17, -17, 7], [31, -31, 12], 3.2, 2.8, iron, (x, y, z) => z > 7 && z < 9 ? ironHi : iron);
    S.cyl(0, 0, 0, 3, 19, 22, iron);
    S.cyl(0, 0, 3, 8, 22, 24, iron, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const d = Math.hypot(x, y); return d > 21.6 ? ironHi : ((x - y) < -9 && d > 17 ? iron : ironIn); }
      return iron;
    });
    for (let k = 0; k < 16; k++) {
      const a = hash(k, 5) * 6.283, r = 18.5 + hash(k, 9) * 2.5, p = [Math.cos(a) * r, Math.sin(a) * r, 8.4];
      const m = ((t >> 1) + k) % 5;
      if (m < 2) { S.dot(p, C(m === 0 ? "#fff6ae" : "#cf8d1e"), true); if (m === 0) S.dot(p, C("#ffc22f"), true, 1, 0); }
    }
    const cz = 11 + jump * 28;
    const turn = (second ? Math.PI : 0) + Math.PI * u;
    S.xf(Rax(1, -1, 0, turn), [0, 0, cz]);
    const top = (bright) => (x, y, z, nx, ny, nz) => {
      const up = nz > 0.5;
      if (Math.abs(nz) <= 0.5) {
        const s = Math.floor((Math.atan2(y, x) + 4) * 9 + z) % 3;
        return s === 0 ? dk : s === 1 ? brown : gold;
      }
      const cell = hash(Math.floor((x + y * 0.5 + 40) / 3.4), Math.floor((y - x * 0.3 + 40) / 1.5) + (up ? 0 : 57));
      if (Math.hypot(x, y) > 16) return up ? brown : dk;
      if (up) return cell > 0.74 ? goldHi : cell > 0.22 ? gold : brown;
      return cell > 0.7 ? gold : cell > 0.25 ? brown : dk;
    };
    S.cyl(0, 0, cz - 2.4, cz + 2.4, 18, 18, gold, top());
    S.xf(null);
    for (let k = 0; k < 9; k++) {
      const a = (t * 6 / N + hash(k, 11)) % 1;
      const s = (k - 4) * 5.4, z = 9 + Math.sin(a * 3.14) * (6 + k % 3 * 3);
      if (a < 0.7) {
        const p = [s * 0.65 + 13, -s * 0.65 + 13, z];
        S.dot(p, C(k % 2 ? "#ffc22f" : "#ff9427"), false);
        if (a < 0.35) S.dot(p, C("#e2621a"), false, 0, 1);
      }
    }
    for (const [s, off] of [[-9, 0], [2, 0.4], [11, 0.7]]) {
      const a = (t * 2 / N + off) % 1;
      if (jump < 0.2) for (let k = 0; k < 8; k++) {
        const z = 18 + a * 15 + k;
        S.dot([s - 3, -s - 3, z], C(a < 0.5 ? "#a5aec8" : "#c4cde0"), false, Math.round(Math.sin((z + t) * 0.6) * 1.8), 0);
      }
    }
    if (u >= 1 && half < 23) { S.spark([-10, 12, 18], half % 4 < 2 ? 2 : 1, C("#ffffff"), C("#ffe25a")); S.spark([14, -4, 17], 1, C("#ffffff"), C("#ffe25a")); }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rosti_iso;
},
function(){
const artificial_heart_iso = (() => {
  // 人工心臓ポンプ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.731, OX = 40, OY = 59.4;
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

  const base = ramp("#8893b0"), baseD = ramp("#5b6684"), steel = ramp("#bcc6dc", 0.5), steelHi = ramp("#e8eefa", 0.45), glass = ramp("#d4f3ff", 0.28), white = flat("#ffffff"), led = flat("#c4ec7a"), ledOff = flat("#14503a");
  const blood = ramp("#d02432", 0.45), bloodHi = ramp("#ff7a62", 0.3), pink = ramp("#d8406a", 0.45);
  function build(t, ph) {
    const beat = Math.sin(ph * 3), Lv = 0.5 + 0.5 * Math.tanh(beat * 2.5), Rv = 1 - Lv;
    S.vpr(0, 7, [[-27, -11], [-23, -15], [23, -15], [27, -11], [27, 11], [23, 15], [-23, 15], [-27, 11]], base, (x, y, z, nx, ny, nz) => nz > 0.5 ? steel : z < 2 ? baseD : base);
    for (let k = 0; k < 3; k++) S.box(-6 + k * 6, 15.2, 4, 1.6, 0.5, 1.6, (t % 16) / 4 > k ? led : ledOff);
    function chamber(cx, amt, m, off) {
      const r = 10 + amt * 2.6, rz = 11.5 + amt * 2.2, cz = 19 + rz * 0.6;
      S.cyl(cx, 0, 7, 11, 7, 7, steel);
      const level = cz + rz * 0.45 - (1 - amt) * 3;
      S.ell(cx, 0, cz, r, r, rz, glass, (x, y, z, nx, ny, nz) => {
        const u = (x - cx - y) / r;
        if (u < -0.55 && u > -0.8 && z > cz - rz * 0.4) return white;
        const s = level + Math.sin((x - y) * 0.45 + ph * 6 + off) * 1.1;
        if (z < s) return z > s - 2 ? bloodHi : m;
        return glass;
      });
      for (let k = 0; k < 3; k++) {
        const a = (t * 3 / N + k / 3 + off * 0.13) % 1;
        S.dot([cx + (k - 1) * 3 + r * 0.6, r * 0.6 - (k - 1) * 3, cz - rz * 0.55 + a * rz * 0.8], C("#ff7a62"), false);
      }
      S.cyl(cx, 0, cz + rz - 1.5, cz + rz + 3, 5.5, 4.5, steelHi);
      return cz + rz + 3;
    }
    function tube(pts, off) {
      S.chain(pts, 3, 3, steel, null, 1.3);
      let acc = -((t + off) % 8);
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        for (let s = acc + 8; s < l; s += 8) if (s >= 0) {
          const p = [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * s / l);
          const q = [p[0] + 1.8, p[1] + 1.8, p[2] + 1.8];
          S.dot(q, C("#d02432"), true); S.dot(q, C("#d02432"), true, 1, 0); S.dot(q, C("#ff7a62"), true, 0, -1);
        }
        acc = (acc + l) % 8; if (acc > 0) acc -= 8;
      }
    }
    const zl = chamber(-13, Lv, blood, 0), zr = chamber(13, Rv, pink, 2);
    tube([[-13, 0, zl], [-15, -2, zl + 9], [-24, 2, zl + 12]], 0);
    tube([[-12, -4, zl - 3], [-6, -10, zl + 11], [3, -12, zl + 15]], 4);
    tube([[13, 0, zr], [15, -2, zr + 9], [23, -5, zr + 9]], 2);
    tube([[12, -4, zr - 3], [5, -6, zr + 6], [-7, -8, zr + 17]], 6);
    S.rod([-4, 0, 22], [4, 0, 22], 2.8, 2.8, steel);
    for (let x = 0; x < 18; x++) {
      const yy = k => { const m = (k + t) % 16; return m === 4 ? 3 : m === 5 ? 6 : m === 6 ? -3 : m === 7 ? -1 : 0; };
      if (x) S.line([-27 + (x - 1) * 0.6, 8 - (x - 1) * 0.6, 40 + yy(x - 1)], [-27 + x * 0.6, 8 - x * 0.6, 40 + yy(x)], C("#3fa64b"), false);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return artificial_heart_iso;
},
function(){
const bath_bubbler_iso = (() => {
  // お風呂の泡ジェット器（アイソメトリック立体）
  const size = 80, N = 48, K = 0.642, OX = 40, OY = 46.4;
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

  const tub = ramp("#dbe4f4", 0.45), tubIn = ramp("#8fa0c4", 0.4), water = ramp("#3f9ce0", 0.4), waterHi = ramp("#83cdf5", 0.35), foam = ramp("#d4f3ff", 0.25), body = ramp("#5b6684", 0.55), bodyHi = ramp("#a5aec8", 0.5), dk = ramp("#3a3f55"), bub = ramp("#d4f3ff", 0.5), bubB = ramp("#a8e0fa", 0.5);
  const DX = 5, DY = 5;
  function build(t, ph) {
    const bulge = Math.sin(ph * 4);
    S.box(0, 0, -2, 26, 26, 2, tubIn);
    S.box(-23.5, 0, 12, 2.5, 26, 12, tub, (x, y, z, nx, ny, nz) => nz > 0.5 ? tub : nx > 0.5 ? tubIn : tub);
    S.box(2.5, -23.5, 12, 23.5, 2.5, 12, tub, (x, y, z, nx, ny, nz) => ny > 0.5 ? tubIn : tub);
    const surf = (x, y) => 9 + Math.sin((x + y) * 0.3 - ph * 3) * 0.7;
    S.box(0, 0, 4.5, 21, 21, 4.5, water, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x - DX, y - DY);
        if (d < 14 && Math.floor(d - t / 2 + 100) % 5 === 0) return foam;
        if (Math.floor((x - y + Math.sin((x + y) * 0.3 + ph * 2) * 3 + 100) / 2) % 8 === 0) return waterHi;
        return d < 16 ? waterHi : water;
      }
      return z > 7.5 ? foam : water;
    });
    S.box(23.5, -1, 6, 2.5, 23, 6, tub);
    S.box(-1, 23.5, 6, 23, 2.5, 6, tub);
    S.box(23.5, 23.5, 6, 2.5, 2.5, 6, tub);
    // 本体
    S.cyl(DX, DY, 9, 13.5, 13.5, 13.5, body, (x, y, z) => ((Math.floor((Math.atan2(y - DY, x - DX) + 4) * 6) & 1) ? body : dk));
    S.cyl(DX, DY, 13.5, 16, 13, 10, bodyHi, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x - DX, y - DY);
      if (nz > 0.5 && d < 8.5 && Math.floor(x + 50) % 3 === 0 && Math.floor(y + 50) % 3 === 0) return dk;
      return bodyHi;
    });
    S.dot([DX + 9, DY + 9, 14], C(t % 12 < 6 ? "#c4ec7a" : "#3fa64b"), false);
    // 盛り上がる水面
    S.ell(DX, DY, 16 + bulge * 0.5, 4.5, 4.5, 2.4 + bulge, foam);
    function bubble(p, r) {
      if (r < 1.2) { S.dot(p, C("#3f9ce0"), false); S.dot(p, C("#ffffff"), false, 0, -1); return; }
      S.ell(p[0], p[1], p[2], r, r, r, r > 3 ? bubB : bub);
      S.dot([p[0] + r * 0.2, p[1] + r * 0.6, p[2] + r * 0.6], C("#ffffff"), false);
    }
    for (let k = 0; k < 26; k++) {
      const a = (t * (2 + (k % 3 === 0 ? 1 : 0)) / N + hash(k, 1)) % 1;
      const ang = hash(k, 2) * 6.283, rr = 2 + hash(k, 4) * 6 + a * 11;
      const p = [DX + Math.cos(ang) * rr * 0.85, DY + Math.sin(ang) * rr * 0.85, 17 + a * (16 + hash(k, 6) * 14)];
      const r = (k % 5 === 0 ? 4.4 : k % 3 === 0 ? 3 : 1.8) * (0.65 + a * 0.5) * (a > 0.88 ? (1 - a) * 8 : 1);
      if (r > 0.5) bubble(p, r);
    }
    for (let k = 0; k < 6; k++) {
      const a = (t * 4 / N + k / 6) % 1;
      const p = [-14 + (k * 13) % 29, -14 + (k * 19) % 31, surf(0, 0) + 1];
      if (a < 0.55) bubble(p, 1.5 + a * 2.5);
      else {
        const d = 2 + (a - 0.55) * 10;
        for (const [ox, oy] of [[-d, 0], [d, 0], [0, -d], [-d * 0.6, -d * 0.6], [d * 0.6, -d * 0.6]]) S.dot([p[0], p[1], p[2] + 1], C("#d4f3ff"), false, Math.round(ox), Math.round(oy));
      }
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bath_bubbler_iso;
},
function(){
const board_magnets_iso = (() => {
  // 黒板の丸マグネット（アイソメトリック立体）
  const size = 80, N = 48, K = 0.861, OX = 39.1, OY = 60.2;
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

  const wood = ramp("#9d5a2c"), woodHi = ramp("#c98445"), green = ramp("#1f6a46", 0.4), greenHi = ramp("#2f8a5c", 0.4), shadow = ramp("#0f3a2a", 0.4), chalk = flat("#c4cde0"), chalkP = ramp("#ffb0bd", 0.3), chalkW = ramp("#eef2fb", 0.35);
  const red = ramp("#d02432", 0.45), blue = ramp("#2767b8", 0.45), yel = ramp("#ffc22f", 0.45);
  function build(t, ph) {
    let fx = 9, fz = 20, lift = 0, sq = 0;
    if (t < 12) { const u = (t / 12) * (t / 12); fx = 20 - 11 * u; fz = 46 - 26 * u + Math.sin(u * 3.14) * 3; lift = 17 * (1 - u); }
    else if (t < 24) { const k = t - 12; sq = Math.cos(k * 1.3) * Math.exp(-k * 0.28); }
    else if (t >= 38) { const u = ease((t - 38) / 10); fx = 9 + 11 * u; fz = 20 + 26 * u; lift = 17 * u; }
    const spots = [[-12, 31], [-9, 17]];
    const green2 = (x, y, z) => {
      for (const [mx, mz] of spots.concat(lift < 6 ? [[fx, fz]] : [])) if (Math.hypot(x - mx - 2.5, z - mz + 2.5) < 6.8) return shadow;
      if (Math.abs(z - 36 + (x - 13) * 0.5) < 0.6 && x > 8 && x < 18) return chalk;
      if (Math.abs(z - 9) < 0.6 && x > -20 && x < -6) return chalk;
      return (x + z * 1.2 < 14) && (x + z * 1.2 > 4) ? greenHi : green;
    };
    S.box(0, -2, 23, 24, 2, 20, green, green2);
    for (const [cx, cz, hx, hz] of [[0, 44, 27, 2.2], [0, 2, 27, 2.2], [-25, 23, 2.2, 21], [25, 23, 2.2, 21]]) S.box(cx, -1, cz, hx, 3.2, hz, woodHi, (x, y, z, nx, ny) => ny > 0.5 ? wood : woodHi);
    S.box(0, 3.5, 0.5, 22, 3, 1.2, woodHi);
    S.rod([5, 4.5, 3], [14, 4.5, 3], 1.5, 1.5, chalkW);
    S.rod([-10, 4.5, 3], [-4, 4.5, 3], 1.5, 1.5, chalkP);
    S.box(-17, 4.5, 3.2, 4, 2.2, 1.6, wood);
    function magnet(x, z, y, m, r, squash) {
      const rx = r + squash * 2.6;
      S.rod([x, y, z], [x, y + 2.4 - squash, z], rx, rx, m);
      S.ell(x, y + 2.4 - squash, z, rx * 0.82, 2.6, (r - squash * 2.6) * 0.82, m);
      S.dot([x - 1.5, y + 6, z + 2.5], C("#ffffff"), false); S.dot([x - 1.5, y + 6, z + 2.5], C("#ffffff"), false, 1, 0); S.dot([x - 1.5, y + 6, z + 2.5], C("#ffffff"), false, 0, 1);
    }
    magnet(-12, 31, 0, red, 6.6, 0);
    magnet(-9, 17, 0, blue, 6.6, 0);
    magnet(fx, fz, lift, yel, 7.6, sq);
    if (t < 12 && t > 2) for (let k = 0; k < 3; k++) S.line([fx + 5 + k * 2, lift + 3, fz + 9 - k * 4], [fx + 10 + k * 2, lift + 7, fz + 14 - k * 4], C("#8893b0"), false);
    if (t >= 12 && t < 18) for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.3, r = 11 + (t - 12);
      S.line([9 + Math.cos(a) * r, 4, 20 + Math.sin(a) * r], [9 + Math.cos(a) * (r + 3), 4, 20 + Math.sin(a) * (r + 3)], C(k % 2 ? "#ffe25a" : "#ffffff"), false);
    }
    if (t >= 24 && t < 38 && t % 8 < 5) S.spark([15, 6, 30], t % 8 < 3 ? 2 : 1, C("#ffffff"), C("#ffe25a"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return board_magnets_iso;
},
function(){
const klein_bottle_iso = (() => {
  // 裏表のないクラインの壺（アイソメトリック立体）
  const size = 80, N = 48, K = 0.872, OX = 31.3, OY = 61.8;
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

  const glass = ramp("#83cdf5", 0.45), glassL = ramp("#b4e2fb", 0.4), glassD = ramp("#3f9ce0", 0.45), inner = ramp("#2767b8", 0.4), white = flat("#ffffff");
  const neck = [[0, 0, 28], [0, 0, 40], [2, -2, 48], [8, -8, 53], [15, -15, 50], [20, -20, 40], [20, -20, 28], [15, -15, 18], [11, -11, 15]];
  const down = [[11, -11, 15], [6, -6, 12], [2, -2, 8], [0, 0, 1]];
  function build(t, ph) {
    const prof = [[0, 13], [3, 18], [9, 19.5], [16, 17], [23, 11], [30, 6]];
    const gl = (x, y, z) => {
      const u = (x - y) / Math.max(5, Math.hypot(x, y));
      if (z > 4 && z < 24 && u < -0.72 && u > -1.0 && x + y > 0) return white;
      // 胴の中を通る首を透かして見せる
      const sx = x - y, sy = (x + y) / 2 - z;
      for (let i = 0; i < down.length - 1; i++) {
        const a = down[i], b = down[i + 1], ax = a[0] - a[1], ay = (a[0] + a[1]) / 2 - a[2], bx = b[0] - b[1], by = (b[0] + b[1]) / 2 - b[2];
        const dx = bx - ax, dy = by - ay, k = clamp(((sx - ax) * dx + (sy - ay) * dy) / (dx * dx + dy * dy));
        const d = Math.hypot(ax + dx * k - sx, ay + dy * k - sy);
        if (d < 3.2) return glassL; if (d < 4.8) return inner;
      }
      return z < 3 ? glassD : glass;
    };
    for (let i = 0; i < prof.length - 1; i++) S.cyl(0, 0, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], glass, gl);
    S.chain(neck, 6, 5, glass, (x, y, z, nx, ny, nz) => (nz * 0.6 + ny * 0.6 - nx * 0.3 > 0.78 ? glassL : glass), 1.1);
    for (let k = 0; k < 40; k++) {
      const a = k / 40 * Math.PI * 2;
      S.dot([11 + Math.cos(a) * 3.6, -11 + Math.cos(a) * 3.6, 15 + Math.sin(a) * 5.4], C("#1d3a7a"), false);
      S.dot([Math.cos(a) * 9, Math.sin(a) * 9, 0.5], C("#d4f3ff"), false);
    }
    S.path(neck.slice(0, 5).map(p => [p[0] - 2, p[1] + 2, p[2] + 4]), C("#ffffff"), false);
  }
  function dot(p, c, ox, oy) { const s = scr(p); put(s[0] + (ox || 0), s[1] + (oy || 0), C(c), 0, false); }
  function lights(t) {
    const route = neck.concat(down.slice(1), [[-6, 8, 2], [-10, 12, 9], [-7, 10, 18], [-3, 6, 24], [0, 0, 28]]);
    const lens = []; let tot = 0;
    for (let i = 0; i < route.length - 1; i++) { const a = route[i], b = route[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); lens.push(l); tot += l; }
    const at = s => {
      s = ((s % tot) + tot) % tot; let i = 0;
      while (i < lens.length - 1 && s > lens[i]) { s -= lens[i]; i++; }
      const a = route[i], b = route[i + 1], k = s / lens[i];
      return [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * k + (j === 2 ? 0 : 0));
    };
    for (let n = 0; n < 2; n++) {
      const head = (t / N + n * 0.5) * tot, c = n ? "#f0668a" : "#ffc22f";
      for (let k = 14; k > 0; k -= 2) { const p = at(head - k); dot(p, c); dot(p, c, 0, 1); }
      const p = at(head);
      for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) dot(p, c, ox, oy);
      const s = scr(p), tip = C(n ? "#ffb0bd" : "#ffe25a");
      for (let k = -2; k <= 2; k++) {
        const w = Math.abs(k) === 2 ? tip : C("#ffffff");
        put(s[0] + k, s[1], w, 0, false); put(s[0], s[1] + k, w, 0, false);
      }
    }
  }
  // 壺は動かないので最初の1回だけ描き、毎コマは光だけを重ねる
  const full = render;
  let still = null;
  render = function(t) {
    if (still) px.set(still);
    else { full(t); still = px.slice(); }
    lights(t);
    ctx.putImageData(img, 0, 0);
  };
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return klein_bottle_iso;
},
function(){
const park_bbq_hearth_iso = (() => {
  // 公園の共同かまど（アイソメトリック立体）
  const size = 80, N = 48, K = 0.756, OX = 40, OY = 51.7;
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

  const s1 = ramp("#b8a27c"), s2 = ramp("#73789e"), s3 = ramp("#a5aec8"), soot = ramp("#2a2440", 0.3), ash = ramp("#6a5e66"), grate = ramp("#3a3f55"), log = ramp("#73391f"), logEnd = ramp("#c98445");
  const f1 = flat("#d02432"), f2 = flat("#ff9427"), f3 = flat("#ffe25a"), smoke = ramp("#bcc6dc", 0.34), smoke2 = ramp("#d8deec", 0.3);
  function build(t, ph) {
    S.box(0, 0, -1.5, 24, 20, 1.5, ramp("#5b6684"));
    S.box(0, 0, 0.5, 14, 12, 0.6, ash);
    let k = 0;
    const stone = (cx, cy, z, hx, hy) => {
      const m = [s1, s2, s3][(k * 7 + (z > 5 ? 1 : 0)) % 3];
      S.box(cx, cy, z, hx - 0.35, hy - 0.35, 3.4, m, (x, y, zz) => hash(Math.floor(x + y), Math.floor(zz) + k) > 0.93 ? soot : m);
      k++;
    };
    for (let row = 0; row < 2; row++) {
      const z = 3.6 + row * 7, o = row % 2 ? 4 : 0;
      for (let x = -21; x < 21; ) { const w = Math.min(21 - x, row % 2 && x === -21 ? 7 : 11); stone(x + w / 2, -15, z, w / 2, 4); x += w; }
      stone(-18, -5.5 + (o ? 0.5 : 0), z, 4, 5.5); stone(-18, 6, z, 4, 6); stone(-18, 15.5, z, 4, 3.5);
      stone(18, -5.5 + (o ? 0.5 : 0), z, 4, 5.5); if (!row) { stone(18, 6, z, 4, 6); stone(18, 15.5, z, 4, 3.5); }
    }
    S.rod([-11, 8, 3], [9, -4, 3], 3, 3, log, (x, y, z) => z < 0.5 || z > 23 ? logEnd : log);
    S.rod([11, 9, 3], [-8, -5, 4], 3, 3, log, (x, y, z) => z < 0.5 || z > 23 ? logEnd : log);
    const flames = [[-8, 0, 21, 0], [0, -3, 28, 2], [8, 1, 22, 4], [-3, 7, 14, 1], [6, 8, 15, 5]];
    for (const [x, y, h, off] of flames) {
      const hh = h + Math.sin(ph * 5 + off) * 3.5, sw = Math.sin(ph * 4 + off * 2) * 2.2;
      S.cyl(x, y, 2, 8, 3.5, 5, f1);
      S.rod([x, y, 8], [x + sw, y - sw, 2 + hh], 5, 0.3, f1, (lx, ly, lz) => lz > 6 ? f1 : f2);
      S.ell(x + 1.5, y + 1.5, 8, 3, 3, 5 + Math.sin(ph * 5 + off), f2);
      S.ell(x + 2.5, y + 2.5, 6, 1.8, 1.8, 3, f3);
    }
    // 鉄網
    for (let x = -18; x <= 18; x += 9) S.box(x, -5, 15.3, 0.8, 12, 0.8, grate);
    for (const y of [-16, 6]) S.box(0, y, 15.3, 21, 1.1, 1.1, grate);
    for (let i = 0; i < 6; i++) {
      const a = (t * 2 / N + i / 6) % 1;
      const d = (i % 2 ? 5 : -5) * (1 - a * 0.3) + Math.sin(a * 6 + i) * 4;
      const r = (2.2 + a * 4) * (a > 0.75 ? (1 - a) * 4 : 1);
      if (r > 1.2) S.ell(d - 4, -d - 4, 31 + a * 20, r, r, r * 0.85, a < 0.5 ? smoke : smoke2);
    }
    for (let n = 0; n < 10; n++) {
      const a = (t * 3 / N + hash(n, 4)) % 1;
      const u = -12 + hash(n, 6) * 24 + Math.sin(a * 8 + n) * 3, p = [u * 0.7 + 4, -u * 0.7 + 4, 22 + a * 26];
      if (a < 0.8) { S.dot(p, C(a < 0.4 ? "#ffc22f" : "#ff9427"), false); if (a < 0.3) S.dot(p, C("#e2621a"), false, 0, 1); }
    }
    if (t % 24 >= 18 && t % 24 < 22) S.spark(t < 24 ? [12, -8, 30] : [-10, 8, 31], t % 24 < 20 ? 3 : 2, C("#ffffff"), C("#ffc22f"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return park_bbq_hearth_iso;
},
function(){
const platform_boots_iso = (() => {
  // 超厚底ブーツ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.819, OX = 47.4, OY = 56.8;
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

  const leather = ramp("#4a2468", 0.5), leatherHi = ramp("#7a3fa0"), cuff = ramp("#9650b8"), sole1 = ramp("#4c4a70"), sole2 = ramp("#322e4a"), sole3 = ramp("#2a2440", 0.4), metal = ramp("#bcc6dc", 0.55), gold = ramp("#ffc22f", 0.4), lace = flat("#e8eefa"), laceD = flat("#8893b0"), strap = ramp("#1e1b2e", 0.3), dust = ramp("#c4cde0", 0.4);
  function build(t, ph) {
    const step = p => { const q = p % 24; return q < 8 ? ease(q / 8) * 6 : q < 12 ? 6 : q < 15 ? 6 * (1 - (q - 12) / 3) : 0; };
    const foot = (cx, y0, y1, r) => [[cx - r + 3, y0], [cx + r - 3, y0], [cx + r, y0 + 3], [cx + r, y1 - 5], [cx + r - 4, y1], [cx - r + 4, y1], [cx - r, y1 - 5], [cx - r, y0 + 3]];
    function boot(cx, lift, k) {
      const z = lift;
      S.vpr(z, z + 4, foot(cx, -10, 17, 9), sole3, (x, y, zz, nx, ny, nz) => nz < 0.5 && zz < z + 1.8 && Math.floor((x + y + 60) / 3) % 2 ? sole1 : sole3);
      S.vpr(z + 4, z + 8, foot(cx, -9.5, 16.5, 8.6), sole2);
      S.vpr(z + 8, z + 12, foot(cx, -9, 16, 8.3), sole1);
      S.vpr(z + 12, z + 16, foot(cx, -8, 14, 7.6), leather);
      S.ell(cx, 8, z + 16, 7.4, 7.5, 5, leather, (x, y, zz) => y > 10.5 ? leatherHi : leather);
      S.cyl(cx, -1, z + 14, z + 37, 7.2, 8, leather, (x, y, zz) => (x - cx) < -4.5 ? leatherHi : leather);
      S.cyl(cx, -1, z + 37, z + 41, 8.8, 9, cuff, (x, y, zz, nx, ny, nz) => nz > 0.5 && Math.hypot(x - cx, y + 1) < 6.8 ? strap : cuff);
      for (let j = 0; j < 4; j++) {
        const zz = z + 22 + j * 4.2, y = -1 + 7.6 + j * 0.15;
        S.line([cx - 3.5, y, zz], [cx + 3.5, y, zz + 3.6], C("#e8eefa"), false);
        S.line([cx + 3.5, y, zz], [cx - 3.5, y, zz + 3.6], C("#8893b0"), false);
        S.dot([cx - 4, y, zz], C("#ffffff"), false); S.dot([cx + 4, y, zz], C("#ffffff"), false);
      }
      S.line([cx, 7.5, z + 38], [cx - 4, 10, z + 42], C("#8893b0"), false); S.line([cx, 7.5, z + 38], [cx + 4, 10, z + 41], C("#e8eefa"), false);
      S.cyl(cx, -1, z + 18, z + 21, 8.2, 8.2, strap);
      S.box(cx, 7.4, z + 19.5, 2.4, 1, 2.4, gold, (x, y, zz) => Math.abs(x - cx) < 0.9 && Math.abs(zz - z - 19.5) < 0.9 ? strap : gold);
      for (let j = 0; j < 4; j++) {
        const p = [cx + 9, -6 + j * 5.6, z + 10];
        S.ell(p[0], p[1], p[2], 1.4, 1.4, 1.4, metal);
        if ((t + j * 2 + k * 12) % 24 < 3) S.spark([p[0] + 1, p[1], p[2] + 1], 2, C("#ffffff"), C("#e8eefa"));
      }
      for (const x of [-4, 0, 4]) S.ell(cx + x, 16.6, z + 10, 1.2, 1.2, 1.2, metal);
    }
    boot(-14, Math.round(step(t)), 0);
    boot(12, Math.round(step(t + 12)), 1);
    for (const [p, cx] of [[t % 24, -14], [(t + 12) % 24, 12]]) {
      if (p >= 15 && p < 22) {
        const d = p - 15;
        for (const s of [-1, 1]) {
          const x = cx + s * (11 + d * 0.8), y = 14 + d * 0.5;
          if (d < 5) S.ell(x, y, 1.5 + d * 0.3, 2.6 - d * 0.3, 2.6 - d * 0.3, 2.2 - d * 0.25, dust);
          S.dot([x + s * 2, y, 5 + d], C("#a5aec8"), false);
        }
      }
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return platform_boots_iso;
},
function(){
const luffa_fiber_iso = (() => {
  // 乾いたへちまの繊維（アイソメトリック立体）
  const size = 80, N = 48, K = 0.8, OX = 41.2, OY = 46.4;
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

  const f0 = ramp("#9d8a62", 0.45), f1 = ramp("#cdb884", 0.45), f2 = ramp("#efe2b6", 0.4), hole = ramp("#6a5436", 0.4), core = ramp("#b8a27c"), seed = ramp("#322e4a", 0.5);
  function build(t, ph) {
    const hop = Math.max(0, Math.sin(ph * 2)), sq = Math.max(0, -Math.sin(ph * 2)) * 1.2;
    const net = (a, b) => {
      const p = ((a + b + Math.sin(b * 0.4) * 1.6) % 5.2 + 520) % 5.2, q = ((a - b + Math.sin(a * 0.35) * 1.6) % 5.2 + 520) % 5.2;
      return p < 1.5 || q < 1.5;
    };
    // 横たわる長い繊維の筒
    const z = 9 + hop * 3;
    const A = [-23, 1, z], Bm = [-8, -6, z + 1.5], B = [10, -15, z + 2.5], E = [17, -18.5, z + 3];
    const tex = (len, r0) => (x, y, zz, nx, ny, nz) => {
      if (nz > 0.5 || nz < -0.5) return f1;
      return net(Math.atan2(y, x) * 9, zz) ? f2 : f0;
    };
    S.rod([-27, 3, z - 1], A, 2.5, 7 + sq, f1, tex());
    S.rod(A, Bm, 7 + sq, 10 + sq, f1, tex());
    S.rod(Bm, B, 10 + sq, 10.5 + sq, f1, tex());
    S.rod(B, E, 10.5 + sq, 9.5, f1, (x, y, zz, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; if (Math.hypot(x - Math.cos(a) * 4.5, y - Math.sin(a) * 4.5) < 2.8) return hole; }
        return r > 7.5 ? f2 : net(x * 1.4, y * 1.4) ? core : f2;
      }
      return net(Math.atan2(y, x) * 9, zz) ? f2 : f0;
    });
    // 輪切り
    const cz = 1 + Math.max(0, Math.sin(ph * 2 - 1)) * 3, cx = 8, cy = 11;
    S.cyl(cx, cy, cz, cz + 8, 13, 13, f1, (x, y, zz, nx, ny, nz) => {
      if (nz > 0.5) {
        const u = x - cx, v = y - cy, r = Math.hypot(u, v);
        if (r > 11.4) return f2;
        for (let k = 0; k < 3; k++) {
          const a = k * 2.094 + 0.9, d = Math.hypot(u - Math.cos(a) * 5.6, v - Math.sin(a) * 5.6);
          if (d < 3) return hole; if (d < 4.2) return f2;
        }
        return net(u * 1.5, v * 1.5) ? f2 : core;
      }
      return net(Math.atan2(y - cy, x - cx) * 12, zz * 1.3) ? f2 : f0;
    });
    for (const k of [0, 1]) { const a = k * 2.094 + 0.9; S.ell(cx + Math.cos(a) * 5.6, cy + Math.sin(a) * 5.6, cz + 8, 1.6, 1.6, 1.3, seed); }
    // 落ちる黒い種
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 / N + k / 3) % 1;
      const x = -12 - a * 6 + k * 3, y = 10 + a * 12 - k * 4;
      const h = a < 0.6 ? 2 + 14 * (1 - Math.pow(a / 0.6, 2)) : 2 + Math.sin((a - 0.6) / 0.4 * Math.PI) * 5;
      const flip = Math.floor(a * 16) % 2;
      S.ell(x, y, h, flip ? 2.8 : 2.1, flip ? 2.1 : 2.8, 2, seed);
      S.dot([x - 0.5, y + 1, h + 2], C("#a5a8d0"), false);
    }
    if (t % 24 < 8) S.spark([-20, 6, 26], t % 24 < 4 ? 2 : 1, C("#ffffff"), C("#ffe25a"));
    if ((t + 12) % 24 < 8) S.spark([22, -8, 20], t % 24 < 16 ? 1 : 2, C("#ffffff"), C("#ffe25a"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return luffa_fiber_iso;
},
function(){
const bucket_wheel_excavator_iso = (() => {
  // 巨大な回転バケット掘削機（アイソメトリック立体）
  const size = 80, N = 48, K = 0.708, OX = 42.8, OY = 50.3;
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

  const yel = ramp("#f2b51c", 0.5), yelHi = ramp("#ffd23a", 0.45), yelD = ramp("#cf8d1e"), steel = ramp("#8893b0"), steelD = ramp("#4a5070"), track = ramp("#3a3f55"), dirt = ramp("#9d5a2c"), dirtD = ramp("#73391f"), dirtHi = ramp("#c98445"), glass = ramp("#3f9ce0"), red = flat("#ff5040"), redOff = flat("#7a1420");
  function build(t, ph) {
    // 履帯
    for (const y of [-8, 8]) {
      S.fpr(y - 3.5, y + 3.5, [[0, 0], [28, 0], [32, 3], [30, 7], [-2, 7], [-4, 3]], track, (x, yy, z, nx, ny, nz) => {
        if (nz > 0.5 || z < 1.2 || z > 5.8) return Math.floor((x + t * 1 + 60) / 2) % 2 ? steelD : track;
        const d = Math.min(...[2, 10, 18, 26].map(c => Math.hypot(x - c, z - 3.5)));
        return d < 1.2 ? steel : d < 2.7 ? steelD : track;
      });
    }
    // 車体と運転席
    S.box(14, 0, 11, 16, 11, 4, yel, (x, y, z, nx) => z < 8.5 ? yelD : yel);
    S.box(23, 2, 20, 7, 8, 5, yelHi);
    S.box(23, 10.3, 21, 5, 0.6, 2.8, glass);
    S.box(30.3, 2, 21, 0.6, 5.5, 2.8, glass);
    S.line([20, 11.5, 20], [23, 11.5, 23], C("#d4f3ff"), false);
    for (let k = 0; k < 8; k++) S.dot([6 + k * 2.6, 11.4, 11], C(k % 2 ? "#322e4a" : "#ffe25a"), false);
    // 塔とワイヤー
    for (const y of [-6, 3]) S.rod([10, y, 14], [15, -2, 46], 1.8, 1.4, y < 0 ? yelD : yel);
    S.rod([11.5, -5, 24], [13, 0, 33], 0.9, 0.9, yel);
    S.line([15, -2, 46], [-13, 0, 24], C("#5b6684"), false);
    S.line([15, -2, 46], [-6, 0, 22], C("#5b6684"), false);
    S.line([15, -2, 46], [31, -4, 16], C("#4a5070"), false);
    const blink = t % 12 < 6;
    S.box(15, -2, 48, 2, 2, 1.8, blink ? red : redOff);
    if (blink) S.spark([15, -2, 52], 1, C("#ffe25a"));
    // 腕と搬送帯
    const W = [-24, 2, 19];
    S.rod([W[0], -3, W[2]], [6, -3, 15], 2.8, 3.6, yel);
    S.rod([-9, 6, 11], [4, 6, 9], 2.2, 2.2, track);
    for (let k = 0; k < 4; k++) {
      const u = (k / 4 + t * 4 / N) % 1;
      S.ell(-9 + 13 * u, 6, 13.5 - 2 * u, 2.6, 2.4, 1.8, k % 2 ? dirt : dirtHi);
    }
    // 大車輪
    const rot = -t * Math.PI * 2 / N;
    const P = (r, a, y) => [W[0] + Math.cos(a) * r, y, W[2] + Math.sin(a) * r];
    S.rod([W[0], 1, W[2]], [W[0], 5, W[2]], 13, 13, yel, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) <= 0.5) return steelD;
      const r = Math.hypot(x, y), a = Math.atan2(-y, x) - rot;
      if (r > 9.5) return r > 11.8 ? yelD : yel;
      if (r < 3) return steel;
      return Math.abs(Math.sin(a * 2)) * r < 2.2 ? yelHi : track;
    });
    S.rod([W[0], 5, W[2]], [W[0], 7, W[2]], 2.8, 2.8, steel);
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4;
      S.rod(P(12, a - 0.08, 3.5), P(16.5, a + 0.08, 3.5), 3.4, 2.6, k % 2 ? steel : yelHi);
      S.rod(P(16, a + 0.08, 3.5), P(17.5, a + 0.32, 3.5), 1.3, 0.2, steelD);
    }
    // 土の山と削れる土
    S.cyl(-34, 4, 0, 6.5, 9, 1.5, dirt, (x, y, z) => hash(Math.floor(x), Math.floor(y + z)) > 0.75 ? dirtHi : z < 3 ? dirtD : dirt);
    for (let k = 0; k < 10; k++) {
      const a = (t * 4 / N + hash(k, 2)) % 1;
      const p = [-32 - a * 5 + hash(k, 3) * 8, 5 + hash(k, 5) * 4, 6 + Math.sin(a * 3.14) * 7 - a * 4];
      S.dot(p, C(k % 2 ? "#9d5a2c" : "#c98445"), false);
      if (k % 3 === 0) { S.dot(p, C("#73391f"), false, 1, 0); S.dot(p, C("#73391f"), false, 0, 1); }
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bucket_wheel_excavator_iso;
}
]);
