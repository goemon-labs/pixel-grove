window.pixelBatch("4801-iso",[
function(){
const gulab_jamun_iso = (() => {
  // グラブジャムン　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 41, OY = 57, K = 0.921;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const silver = S.ramp('#aeb6cc'), syrup = S.ramp('#e08c1c'), ball = S.ramp('#8a3814');
    S.cyl(0, 0, 0, 5, 14, 11, silver);
    S.cyl(0, 0, 4, 17, 14, 25, silver, (x, y, z) => (Math.abs(z - 9) < 0.8 ? S.ramp('#787e9c') : silver));
    S.cyl(0, 0, 16, 19, 26, 26, silver, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.5 || r > 23) return silver;
      const w = Math.sin(r * 0.8 - ph * 3);
      return S.flat(w > 0.7 ? '#ffc247' : x + y > 14 ? '#c96d14' : '#ee9a22');
    });
    const list = [[-11, -9, 0], [6, -13, 1], [-13, 7, 2], [12, -1, 3], [0, 13, 4], [-1, 0, 5]];
    list.forEach(([x, y, k]) => {
      const z = (k === 5 ? 30 : 21) + Math.round(Math.sin(ph * 2 + k * 1.9) * 1.1);
      S.ell(x, y, z, 8.6, 8.6, 8, ball);
      const g = Math.sin(ph + k) * 0.8;
      S.pt(x - 2 + g, y + 3 - g, z + 7, '#f7b45a', 3, 2, 4);
      S.pt(x - 2 + g, y + 3 - g, z + 7, '#fff0c8', 1, 1, 5);
      S.pt(x + 1, y - 2, z + 8, '#8cd24c', 2, 2, 5);
      S.pt(x + 4, y + 2, z + 7, '#b8ec70', 1, 1, 5);
      S.pt(x + 2, y + 5, z + 5, '#4c9c3c', 2, 1, 5);
    });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.2; S.pt(Math.cos(a) * 20, Math.sin(a) * 20, 19, '#8cd24c', 2, 1, 2); }
    S.spark(-22, 14, 22, t % 24 < 12 ? 2 : 1, '#ffffff');
    S.spark(12, -20, 40, (t >> 3) % 3, '#f0b020', '#fff6c0');
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gulab_jamun_iso;
},
function(){
const pygmy_marmoset_iso = (() => {
  // ピグミーマーモセット　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 26, OY = 59, K = 0.972;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const fur = S.ramp('#b87c28'), furD = S.ramp('#7a461c'), furL = S.ramp('#dfae4c');
    const skin = S.ramp('#eaa888'), face = S.ramp('#f0c690');
    // 人の指と手
    S.cyl(-3, 3, 0, 40, 8.5, 6.6, skin);
    S.ell(-3, 3, 40, 6.6, 6.6, 7, skin);
    S.ell(-1.5, 4.5, 43, 4, 4, 3.6, S.ramp('#ffd8d0'));
    S.ell(0, 0, 1, 14, 14, 8, skin);
    S.ell(6, -8, 4, 7, 6, 6, skin);
    const dx = 6, dy = -6, mv = p => [p[0] + dx, p[1] + dy, p[2]];
    // しっぽ（しま模様）
    const w = Math.sin(ph * 2);
    S.chain([[6, -2, 18], [12, -10, 13], [13, -18, 18], [11 + w, -21, 29], [9 + w * 2, -19, 39], [8 + w * 2, -12, 40], [8 + w * 2, -12, 35]].map(mv), 3.8, 3.2,
      (u, j) => ((j >> 1) & 1 ? furD : furL), 2);
    // 胴
    S.ell(12, -1, 22, 8.5, 8.5, 11, fur);
    S.ell(10, -3, 14, 7.5, 7.5, 7, fur);
    S.ell(15, 2, 23, 5, 5, 7, furL);
    // 腕と脚で抱きつく
    for (const [a, b, c] of [[[13, -5, 28], [10, -7, 31], [3, -2, 30]], [[8, 3, 27], [3, 8, 31], [-2, 10, 30]], [[14, -3, 15], [10, -7, 13], [4, -3, 14]], [[8, 4, 14], [3, 9, 12], [-3, 11, 13]]]) {
      S.chain([a, b, c], 3.2, 2.4, fur);
      S.ball(c, 2.6, skin);
    }
    // 頭（首をかしげる）
    const h = [14, 2, 39];
    S.xf(S.Rax(1, 1, 1, 0.22 * Math.sin(ph)), h);
    for (let k = 0; k < 14; k++) {
      const a = k * Math.PI / 7;
      const dx = Math.cos(a) * 0.707, dz = Math.sin(a), r = 11 + (k & 1) * 2.5;
      S.chain([[h[0] + dx * 6 - 2, h[1] - dx * 6 - 2, h[2] + dz * 6], [h[0] + dx * r - 3, h[1] - dx * r - 3, h[2] + dz * r]], 3.6, 1, k < 8 ? furL : fur, 1.6);
    }
    S.ball(h, 10.5, fur);
    S.ell(h[0] + 3.5, h[1] + 3.5, h[2] - 1.5, 8, 8, 7.5, face);
    const blink = t === 30 || t === 31;
    for (const m of [-1, 1]) {
      const e = [h[0] + 8.6 + m * 2.8, h[1] + 8.6 - m * 2.8, h[2]];
      if (blink) S.pt(e[0], e[1], e[2], '#251728', 4, 1, 8);
      else {
        S.pt(e[0], e[1], e[2] + 1.5, '#251728', 3, 4, 8);
        S.pt(e[0], e[1], e[2] + 1.5, '#ffffff', 1, 2, 9);
      }
    }
    S.pt(h[0] + 9.5, h[1] + 9.5, h[2] - 3, '#7a461c', 2, 2, 8);
    S.pt(h[0] + 9, h[1] + 9, h[2] - 6, '#7a2c24', 3, 1, 8);
    S.xf(null);
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pygmy_marmoset_iso;
},
function(){
const nue_iso = (() => {
  // 鵺　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 41, OY = 61, K = 0.814;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const brown = S.ramp('#8a6038'), belly = S.ramp('#d8b884'), tiger = S.ramp('#ec8c20'), stripe = S.ramp('#3c2430');
    const green = S.ramp('#48a44c'), greenL = S.ramp('#a8d860'), red = S.ramp('#d8483c'), skin = S.ramp('#eab088');
    const cloud = S.ramp('#544078'), cloudL = S.ramp('#76609c');
    // 黒雲
    [[-14, -8, 8], [-2, -13, 7], [12, -9, 8], [18, 3, 7], [11, 13, 8], [-2, 14, 7], [-15, 8, 8], [0, 0, 11]].forEach((c, i) => {
      S.ell(c[0] + Math.cos(ph + i) * 1.6, c[1] + Math.sin(ph + i) * 1.6, 5 + Math.sin(ph * 2 + i * 2), c[2], c[2], c[2] * 0.66, i & 1 ? cloud : cloudL);
    });
    for (let i = 0; i < 5; i++) {
      for (let k = 0; k < 9; k++) {
        const a = k * 0.55 + ph * 2 + i, r = 1 + k * 0.5, c = [[-12, 12], [2, 17], [15, 12], [20, 0], [-18, 4]][i];
        S.pt(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 9, '#b09cd8', 1, 1, 8);
      }
    }
    S.xf(S.Rz(0), [0, 0, 0], [0, 0, bob]);
    // 虎の脚
    const step = Math.sin(ph * 2) * 1.5;
    const leg = (x, y, d) => {
      const mat = (x2, y2, z) => ((Math.floor(z / 2.6) & 1) ? stripe : tiger);
      S.cyl(x + d, y, 11, 23, 3.6, 4.6, tiger, mat);
      S.ell(x + d + 2, y, 11.5, 5, 4, 3, tiger);
      S.pt(x + d + 6, y + 2, 11, '#fff6e0', 2, 1, 5);
      S.pt(x + d + 6, y - 1, 11, '#fff6e0', 1, 2, 5);
    };
    leg(-10, -6, -step); leg(9, -6, step); leg(-10, 7, step); leg(9, 7, -step);
    // 狸の胴
    S.ell(-2, 0, 27, 15, 10.5, 10, brown);
    S.ell(0, 1, 23, 11, 10, 7, belly);
    // 蛇の尾
    const w = Math.sin(ph * 2) * 2;
    S.chain([[-15, 0, 28], [-22, 0, 31], [-23, -2, 40], [-19, -3, 45], [-16, -3 + w, 51]], 3.4, 2.8, (u, j) => ((j >> 1) & 1 ? green : greenL), 1.6);
    const hx = -13, hy = -3 + w;
    S.ell(hx, hy, 53, 5.5, 4.2, 3.6, green);
    S.pt(hx + 3, hy + 3, 55, '#ffe660', 2, 2, 5);
    S.pt(hx + 4, hy + 3, 55, '#251728', 1, 2, 6);
    if (t % 16 < 9) {
      const l = t % 16 < 3 || t % 16 > 6 ? 4 : 7;
      S.line([hx + 5, hy, 52], [hx + 5 + l, hy, 52], '#e8303c', 6);
      S.line([hx + 5 + l, hy, 52], [hx + 8 + l, hy - 2, 52], '#e8303c', 6);
      S.line([hx + 5 + l, hy, 52], [hx + 8 + l, hy + 2, 52], '#e8303c', 6);
    }
    // 猿の顔
    const c = [14, 2, 34];
    for (let k = 0; k < 10; k++) {
      const a = k * Math.PI / 5;
      S.ball([c[0] - 2 + Math.cos(a) * -5, c[1] + Math.cos(a) * 7, c[2] + Math.sin(a) * 9], 3.6, brown);
    }
    S.ball(c, 10, brown);
    S.ball([c[0] - 1, c[1] - 9, c[2] + 4], 3.2, skin);
    S.ball([c[0] - 1, c[1] + 9, c[2] + 4], 3.2, skin);
    S.ell(c[0] + 4.5, c[1] + 2.5, c[2] + 0.5, 7.5, 7.5, 7.5, red);
    S.ell(c[0] + 8.5, c[1] + 4.5, c[2] - 3, 4.8, 4.8, 3.8, skin);
    for (const m of [-1, 1]) {
      const e = [c[0] + 10.6 + m * 2.4, c[1] + 7 - m * 3, c[2] + 3];
      S.pt(e[0], e[1], e[2], '#ffe660', 3, 3, 7);
      S.pt(e[0] + 0.5, e[1] - 0.5, e[2], '#251728', 1, 3, 8);
      S.line([e[0] + m * 2, e[1] - m * 2, e[2] + 3.5], [e[0] - m * 1, e[1] + m * 1, e[2] + 1.5], '#251728', 9);
    }
    const mx = c[0] + 12.4, my = c[1] + 8;
    S.line([mx + 2, my - 3, c[2] - 3], [mx - 2, my + 2, c[2] - 3], '#6e0f24', 7);
    S.pt(mx - 1, my + 1.5, c[2] - 4, '#ffffff', 1, 2, 8);
    S.pt(mx + 1.5, my - 2, c[2] - 4, '#ffffff', 1, 2, 8);
    S.xf(null);
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return nue_iso;
},
function(){
const perfumer_iso = (() => {
  // 調香師　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 41, OY = 59, K = 0.745;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, wave = Math.sin(ph * 3);
    const shirt = S.ramp('#e8ecf6'), skin = S.ramp('#f2bc94'), hair = S.ramp('#6a4232'), wood = S.ramp('#a86a34');
    // 体とシャツ
    S.cyl(-4, -8, 6, 30, 12, 9, shirt);
    S.ell(-4, -8, 30, 10, 10, 5, shirt);
    S.line([3.5, -1, 33], [5.5, 1, 22], '#8e96b8', 6);
    S.pt(6, 1.5, 26, '#646d8c', 1, 2, 7);
    S.cyl(-4, -8, 32, 36, 3.5, 3.5, skin);
    // 頭
    const h = [-3, -7, 45];
    S.ball(h, 11, skin);
    S.ell(h[0] - 1.5, h[1] - 1.5, h[2] + 2, 11.8, 11.8, 11.2, hair, (x, y, z) => {
      const f = (x - h[0]) + (y - h[1]);
      return z - h[2] < 5.5 - Math.max(0, 6 - f) * 1.6 && f > -1 ? null : hair;
    });
    S.ball([h[0] - 9, h[1] - 7, h[2] + 7], 5, hair);
    const blink = t === 20 || t === 21;
    const at = (az, z) => [h[0] + Math.cos(az) * 11, h[1] + Math.sin(az) * 11, z];
    for (const az of [0.42, 1.15]) {
      const e = at(az, h[2]);
      if (blink) S.pt(e[0], e[1], e[2] - 1, '#251728', 3, 1, 5);
      else { S.pt(e[0], e[1], e[2], '#251728', 2, 3, 5); S.pt(e[0], e[1], e[2], '#ffffff', 1, 1, 6); }
    }
    // 片眼鏡と鎖
    const m = at(0.42, h[2] - 1);
    for (let k = 0; k < 14; k++) {
      const a = k * Math.PI / 7;
      S.pt(m[0] + Math.cos(a) * 2.6 + 0.6, m[1] - Math.cos(a) * 2.6 + 0.6, m[2] + Math.sin(a) * 3.6, '#d89a18', 1, 1, 7);
    }
    S.path([[m[0] + 2.5, m[1] - 2, m[2] - 3], [10, -5, 37], [8, -4, 32]], '#d89a18', 6);
    S.line(at(0.62, h[2] - 5.5), at(0.95, h[2] - 5.5), '#8a3a34', 4);
    // 作業台
    S.box(2, 9, 10, 22, 8, 2, wood);
    for (const x of [-18, 22]) for (const y of [3, 15]) S.box(x, y, 4, 1.6, 1.6, 5, wood);
    // 小瓶
    const bottle = (x, y, hgt, color, round) => {
      const m2 = S.ramp(color);
      if (round) S.ell(x, y, 12 + hgt / 2, 4.2, 4.2, hgt / 2 + 0.5, m2);
      else S.cyl(x, y, 12, 12 + hgt, 3.6, 3.6, m2);
      S.cyl(x, y, 12 + hgt - 0.5, 12 + hgt + 2, 1.6, 1.6, S.ramp('#c8cede'));
      S.cyl(x, y, 14 + hgt, 17 + hgt, 2.3, 2.3, S.ramp('#e8b430'));
      S.line([x - 1, y + 3.6, 14], [x - 1, y + 3.6, 11 + hgt], '#ffffff', 4);
    };
    bottle(-15, 9, 9, '#a070d0', false);
    bottle(-5, 11, 7, '#38b0a0', true);
    bottle(8, 12, 11, '#e8709c', false);
    bottle(19, 10, 8, '#f0b830', true);
    // 試香紙を振る腕
    const hand = [14, -6, 33 + wave * 1.2];
    S.chain([[3, -14, 29], [13, -11, 23], hand], 3.6, 2.8, shirt);
    S.ball(hand, 3, skin);
    S.chain([[hand[0] + 1, hand[1], hand[2] + 1], [hand[0] + 3 + wave * 3, hand[1] - wave, hand[2] + 17]], 1.1, 1.1, S.ramp('#fff4dc'), 0.7);
    S.ball([hand[0] + 3 + wave * 3, hand[1] - wave, hand[2] + 17], 1.6, S.ramp('#f088b0'));
    // 香りの渦
    const cols = ['#e86098', '#9060c8', '#20a090', '#e86098'];
    for (let k = 0; k < 30; k++) {
      const u = (k / 30 + t / S.N) % 1;
      const a = u * Math.PI * 5 + ph, r = 2 + u * 6;
      const p = [18 + Math.cos(a) * r, -8 + Math.sin(a) * r, 46 + u * 20];
      const c = cols[(k >> 2) % 4];
      S.dot(p[0], p[1], p[2], c);
      if (u < 0.6) S.dot(p[0], p[1], p[2], c, 1, 0);
    }
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return perfumer_iso;
},
function(){
const dotera_iso = (() => {
  // 綿入れどてら　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 41, OY = 63, K = 0.986;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, puff = Math.sin(ph * 2) * 0.9;
    const blue = S.ramp('#2e4a86'), navy = S.ramp('#1f2c5c'), red = S.ramp('#cc4238'), cream = S.ramp('#f0d7a4');
    const black = S.ramp('#34304a');
    const check = (x, y, z, nx) => {
      const h = Math.abs(nx) > 0.6 ? y + 20 : x + 1.5;
      const a = Math.floor(h / 6 + 10) & 1, b = Math.floor((z + 3) / 6) & 1;
      if ((h + 60) % 6 < 1.1 || (z + 3) % 6 < 1) return a || b ? cream : red;
      return a && b ? navy : a || b ? blue : red;
    };
    // 身頃
    S.ypr(-8 - puff * 0.4, 8 + puff * 0.4, [[-15 - puff, 3], [-12, 0], [12, 0], [15 + puff, 3], [13, 24], [11, 38], [7, 42], [-7, 42], [-11, 38], [-13, 24]], blue, check);
    // 袖
    for (const m of [-1, 1]) {
      const pts = [[m * 10, 40], [m * 13, 24], [m * 18, 14], [m * (26 + puff), 15], [m * (27 + puff), 22], [m * 19, 37]];
      if (m > 0) pts.reverse();
      S.ypr(-6 - puff * 0.3, 6 + puff * 0.3, pts.slice().reverse(), blue, check);
      S.chain([[m * (26.5 + puff), 5, 16], [m * (27 + puff), 5, 22]], 1.8, 1.8, black);
    }
    // 黒い襟
    S.cyl(0, 0, 40, 42.5, 6, 6, S.ramp('#201c30'));
    const collar = [];
    for (let k = 0; k <= 16; k++) { const a = k * Math.PI / 8; collar.push([Math.cos(a) * 7, Math.sin(a) * 6.4, 43]); }
    S.chain(collar, 2.2, 2.2, black, 1);
    for (const m of [-1, 1]) {
      S.chain([[m * 6.5, 7, 41.5], [m * 3, 9.6, 30], [m * 1.8, 9.6, 14], [m * 1.8, 9.2, 1.5]], 2.4, 2.4, black, 1);
    }
    // ひも
    S.ball([0, 12.4, 21], 2.6, cream);
    S.chain([[0, 12.4, 20], [-4 - puff, 12.4, 12]], 1.2, 1.2, cream);
    S.chain([[0, 12.4, 20], [5 + puff, 12.4, 13]], 1.2, 1.2, cream);
    for (let z = 6; z < 34; z += 8) {
      S.line([-10, 9, z], [-7, 9, z - 1], '#f7e8c0', 3);
      S.line([7, 9, z - 1], [10, 9, z], '#f7e8c0', 3);
    }
    // ぽかぽかの湯気
    const spots = [[-24, 2, 34], [10, -8, 45], [28, 0, 30]];
    for (let w = 0; w < 3; w++) {
      const u = (t / S.N * 2 + w / 3) % 1, b = spots[w];
      for (let k = 0; k < 10; k++) {
        if (k >= 10 - u * 6) break;
        const x = b[0] + Math.sin(k * 0.8 - ph * 3 + w) * 1.4, z = b[2] + u * 8 + k;
        S.dot(x, b[1], z, '#e88c5c');
        S.dot(x, b[1], z, '#f8c8a0', 1, 0);
      }
    }
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dotera_iso;
},
function(){
const electronic_balance_iso = (() => {
  // 電子てんびん　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 58, K = 0.854;

  function build(t, S) {
    const dip = [0, 0, 1, 2, 2, 2, 1, 1][(t % 24) >> 1];
    const body = S.ramp('#aab4cc'), steel = S.ramp('#c8d0e2'), dark = S.ramp('#3a3a54'), white = S.ramp('#f4f4fa');
    const lit = S.flat(t % 24 < 3 ? '#a8f0b0' : '#6ed48a'), seg = S.flat('#14452c');
    const seed = t % 24 < 8 ? t >> 1 : 5;
    const DIG = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];
    const digit = (u, v, d) => { // u:0..3 v:0..7
      const b = DIG[d];
      if (v >= 6) return u >= 0 && u < 3 && b[0] === '1';
      if (v < 1) return u >= 0 && u < 3 && b[6] === '1';
      if (v >= 3 && v < 4) return b[3] === '1';
      const top = v >= 4;
      if (u < 1) return b[top ? 1 : 4] === '1';
      if (u >= 2) return b[top ? 2 : 5] === '1';
      return false;
    };
    for (const x of [-18, 18]) for (const y of [-13, 13]) S.cyl(x, y, 0, 3, 2.6, 2.6, dark);
    S.box(0, 0, 8, 22, 18, 6, body, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (x > -18 && x < 6 && z > 3.5 && z < 13) {
          const i = Math.floor((x + 16) / 5), u = x + 16 - i * 5, v = z - 4.5;
          if (i >= 0 && i < 4 && u >= 0 && u < 3.4 && v >= 0 && v < 7 && digit(u, v, (seed * (i + 3) + i) % 10)) return seg;
          return lit;
        }
        if (x > -19 && x < 7 && z > 2.6 && z < 13.6) return dark;
        if (Math.hypot(x - 11, z - 8) < 2.6) return S.ramp('#30a890');
        if (Math.hypot(x - 18, z - 8) < 2.6) return S.ramp('#d8483c');
      }
      return nz > 0.5 ? steel : body;
    });
    // 支柱と皿、薬包紙と粉
    S.cyl(0, 0, 14, 18 - dip, 5, 5, dark);
    S.cyl(0, 0, 17 - dip, 20 - dip, 15, 15, steel);
    S.vpr(20 - dip, 21 - dip, [[-11, 0], [0, -11], [11, 0], [0, 11]], white);
    const powder = S.ramp('#f6d8cc');
    S.cyl(0, 0, 21 - dip, 28 - dip, 7, 1.2, powder);
    S.ell(0, 0, 27 - dip, 2.2, 2.2, 1.8, powder);
    S.pt(2, 3, 25 - dip, '#ffffff', 2, 1, 6);
    S.pt(4, 0, 23 - dip, '#d992a4', 1, 1, 6);
    // 透明な風よけ
    const X = 20, Y = 17, Z0 = 14, Z1 = 42;
    const c = [[-X, -Y], [X, -Y], [X, Y], [-X, Y]];
    for (let i = 0; i < 4; i++) {
      const a = c[i], b = c[(i + 1) % 4];
      S.line([a[0], a[1], Z1], [b[0], b[1], Z1], '#5c9ccc');
      S.line([a[0], a[1], Z1 - 1], [b[0], b[1], Z1 - 1], '#c8e8fc');
      S.line([a[0], a[1], Z0], [a[0], a[1], Z1], '#5c9ccc');
      S.line([a[0], a[1], Z0], [b[0], b[1], Z0], '#8cc4e8');
    }
    const g = (t * 2) % 48;
    if (g < 30) {
      S.line([-17 + g * 0.5, Y, 20 + g * 0.4], [-12 + g * 0.5, Y, 30 + g * 0.4], '#8cc8f0', 6);
      S.line([X, 10 - g * 0.6, 24], [X, 6 - g * 0.6, 32], '#8cc8f0', 6);
    }
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return electronic_balance_iso;
},
function(){
const syrup_medicine_spoon_iso = (() => {
  // シロップ薬と計量スプーン　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 36, OY = 62, K = 0.833;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, lvl = Math.sin(ph * 2) * 0.8;
    const amber = S.ramp('#9c5418'), white = S.ramp('#eceff8'), red = S.ramp('#e03058'), glass = S.ramp('#bcd8f0'), steel = S.ramp('#a8b0c8');
    // 柄と計量カップ
    S.chain([[8, 0, 10], [20, 0, 8], [29, 0, 3]], 2.6, 3.2, steel);
    S.cyl(0, 0, 0, 16, 10, 13.5, glass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        if (r > 11.5) return white;
        if (Math.hypot(x - Math.sin(ph * 4) * 3, y - 3) < 3.2) return S.flat('#ff8ca0');
        return S.flat(x + y < -5 ? '#b81c44' : '#ea3c62');
      }
      const a = Math.atan2(y, x);
      if (a > 0.45 && a < 1.0 && (z % 4) < 1 && z > 2) return S.flat('#3c4260');
      if (a > 2.0 && a < 2.2) return S.flat('#ffffff');
      return z < 9 + lvl ? red : glass;
    });
    // 傾けた茶色の瓶
    const tip = [0, -5, 31];
    const M = S.Rax(1, 0, 0, -2.15);
    S.xf(M, [0, 0, 0], tip);
    S.cyl(0, 0, -27, -9, 10, 10, amber, (x, y, z) => (z > -23 && z < -13 ? white : amber));
    S.ell(0, 0, -9, 10, 10, 5, amber);
    S.cyl(0, 0, -7, -1, 4.2, 4.2, amber);
    S.cyl(0, 0, -2, 0, 5, 5, S.ramp('#c87c28'));
    for (const [x, z] of [[9.2, -19], [6.5, -17]]) S.ball([x, 3.5, z], 2.4, red);
    S.pt(9.6, 3.5, -15, '#48a44c', 2, 2, 5);
    S.line([7, 7.2, -25], [7, 7.2, -11], '#f4c070', 5);
    S.xf(null);
    // 注ぐ薬
    const path = [[0, -5.5, 30], [0, -2, 28], [0, -0.5, 24], [0, 0, 15]];
    S.chain(path, 2.2, 2, red, 0.8);
    for (let k = 0; k < 3; k++) {
      const z = 28 - ((t * 1.5 + k * 5) % 13);
      S.pt(0, 0.5, z, '#ffc0cc', 1, 3, 6);
    }
    // 艶の滴
    const d = t % 24;
    if (d < 21) {
      const fall = d < 12 ? 0 : (d - 12) * 1.4;
      const r = d < 12 ? 1.4 + d * 0.1 : 2.4;
      S.ell(-9, 9.5, 14 - fall, r, r, r + 0.5, red);
      S.pt(-9, 11, 15 - fall, '#ffc0cc', 1, 1, 5);
    }
    S.spark(22, -6, 24, t % 16 < 8 ? 2 : 1, '#f0b020', '#fff6c0');
    S.spark(-20, 6, 34, (t >> 3) % 3, '#ff708a', '#ffc0cc');
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return syrup_medicine_spoon_iso;
},
function(){
const bun_hair_iso = (() => {
  // お団子ヘア　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 56, K = 0.724;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, b = Math.sin(ph * 2);
    const hair = S.ramp('#3a3054'), shine = S.ramp('#6c629c'), skin = S.ramp('#f4c098'), red = S.ramp('#dc3c44'), gold = S.ramp('#f0b830');
    // 着物の襟元
    S.cyl(0, 0, 0, 10, 18, 9, red, (x, y, z, nx, ny, nz) => {
      const d = Math.abs(x - y);
      return x + y > 0 && d < 4 + z && d > 1 + z * 0.9 ? S.ramp('#f4f0e8') : red;
    });
    S.cyl(0, 0, 9, 14, 5, 5, skin);
    // 顔
    const h = [0, 0, 26];
    S.ell(h[0], h[1], h[2], 14.5, 14.5, 14, skin);
    // 髪（顔の面だけ抜く）
    S.ell(-1, -1, 28.5, 16, 16, 15, hair, (x, y, z) => {
      const f = (x + y + 2) * 0.707, side = (x - y) * 0.707;
      const edge = 35.5 + (Math.abs((side + 40) % 6 - 3) < 1.4 ? -2 : 0) - Math.abs(side) * 0.12;
      if (f > 6 && z < edge && Math.abs(side) < 12.5) return null;
      return z > 37 && z < 40 && f > 2 ? shine : hair;
    });
    S.ball([-8, 8, 20], 4.5, hair);
    S.ball([8, -8, 20], 4.5, hair);
    const at = (az, z) => [h[0] + Math.cos(az) * 14.6, h[1] + Math.sin(az) * 14.6, z];
    const blink = t >= 34 && t < 37;
    for (const az of [0.38, 1.19]) {
      const e = at(az, 27.5);
      if (blink) S.pt(e[0], e[1], 25, '#251728', 4, 1, 5);
      else { S.pt(e[0], e[1], e[2], '#251728', 3, 5, 5); S.pt(e[0], e[1], e[2], '#ffffff', 2, 2, 6); S.pt(e[0], e[1], e[2] - 3, '#c8708c', 2, 1, 6); }
    }
    for (const az of [0.1, 1.47]) { const p = at(az, 21); S.pt(p[0], p[1], p[2], '#f08890', 3, 2, 5); }
    const mo = at(0.785, 19);
    S.pt(mo[0] - 0.5, mo[1] + 0.5, mo[2], '#8a2c34', 3, 2, 5);
    // お団子と飾り紐
    for (const m of [-1, 1]) {
      const cx = m * 10.5 - 2, cy = -m * 10.5 - 2, cz = 44 + b * 1.2;
      S.ell(cx, cy, cz, 8.4 + b * 0.5, 8.4 + b * 0.5, 7.8 - b * 0.7, hair);
      for (let k = 0; k < 8; k++) { const a = k * 0.28; S.pt(cx - 4 + a * 2.4, cy + 4 + Math.sin(a) * 1.5, cz + 5.5, '#8c82c0', 1, 1, 5); }
      const ring = [];
      for (let k = 0; k <= 16; k++) { const a = k * Math.PI / 8; ring.push([cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, cz - 5]); }
      S.chain(ring, 1.7, 1.7, red, 1.2);
      const sw = Math.sin(ph * 2 - 1.2) * 2.6 * m;
      const x = m * 17.5, y = -m * 17.5;
      const end = [x + m * 1.5 + sw * 0.6, y - m * 1.5 - sw * 0.6, 23 + b];
      S.chain([[cx + m * 5.5, cy - m * 5.5, cz - 5], [x, y, 34], end], 1.2, 1.2, red);
      S.ball(end, 2.4, gold);
      S.chain([[end[0], end[1], end[2] - 3], [end[0] + sw * 0.3, end[1] - sw * 0.3, end[2] - 8]], 1.6, 2.6, red);
    }
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bun_hair_iso;
},
function(){
const peg_solitaire_iso = (() => {
  // ペグソリティア　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 47, K = 0.897;

  function build(t, S) {
    const wood = S.ramp('#c8863c'), woodD = S.ramp('#8a521c'), hole = S.flat('#5a2e14');
    const G = 7.4;
    const pos = (c, r) => [(c - 3) * G, (r - 3) * G];
    const valid = (c, r) => (c >= 2 && c <= 4) || (r >= 2 && r <= 4);
    const top = (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return woodD;
      const c = Math.round(x / G) + 3, r = Math.round(y / G) + 3;
      if (valid(c, r)) { const p = pos(c, r); if (Math.hypot(x - p[0], y - p[1]) < 2.7) return hole; }
      return (y + 60 + Math.sin(x * 0.3) * 1.5) % 6 < 0.9 ? S.ramp('#b06e2c') : wood;
    };
    S.box(0, 0, 3, 26.5, 11.5, 3, wood, top);
    S.box(0, 0, 3, 11.5, 26.5, 3, wood, top);
    const jumps = [[[3, 1], [3, 3]], [[1, 2], [3, 2]], [[2, 0], [2, 2]], [[1, 4], [1, 2]]];
    const has = {};
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (valid(c, r)) has[c + ',' + r] = !(c === 3 && r === 3);
    const step = Math.floor(t / 12), u0 = t % 12;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    for (let k = 0; k < step; k++) { const [a, b] = jumps[k]; has[a] = false; has[b] = true; has[mid(a, b)] = false; }
    const [a, b] = jumps[step], m = mid(a, b);
    has[a] = false;
    if (u0 >= 7) has[m] = false;
    const cols = ['#e03c44', '#2c6cd8', '#38a848', '#f0b820', '#9c58c8'];
    const peg = (x, y, z, color) => {
      const mat = S.ramp(color);
      S.cyl(x, y, z + 4, z + 8, 0.9, 1.1, mat);
      S.ball([x, y, z + 8.5], 1.95, mat);
      S.pt(x - 0.7, y + 0.7, z + 10, '#ffffff', 1, 1, 4);
    };
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      if (has[c + ',' + r]) { const p = pos(c, r); peg(p[0], p[1], 0, cols[(c + r * 2) % 5]); }
    }
    const u = Math.max(0, Math.min(1, (u0 - 2) / 8));
    const p = pos(a[0], a[1]), q = pos(b[0], b[1]);
    peg(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.sin(u * Math.PI) * 12, cols[(a[0] + a[1] * 2) % 5]);
    if (u0 >= 7) {
      const c = pos(m[0], m[1]), rr = (u0 - 6) * 1.5;
      for (let k = 0; k < 8; k++) {
        const an = k * Math.PI / 4;
        S.dot(c[0] + Math.cos(an) * rr, c[1] + Math.sin(an) * rr, 10 + u0 - 7, k & 1 ? '#ffffff' : '#ffd030');
      }
    }
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return peg_solitaire_iso;
},
function(){
const pet_camera_iso = (() => {
  // 見守りペットカメラ　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 62, K = 0.897;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, turn = Math.sin(ph) * 0.62;
    const white = S.ramp('#dce0ee'), dark = S.ramp('#363654'), pink = S.ramp('#f090a8'), blue = S.ramp('#2c58b4');
    S.cyl(0, 0, 0, 6, 17, 16, white);
    S.cyl(0, 0, 6, 16, 9, 7, white, (x, y, z) => (z < 8 ? dark : white));
    // 青い灯
    const on = t % 16 < 11;
    const led = [Math.cos(0.785) * 16.4, Math.sin(0.785) * 16.4, 3.5];
    S.pt(led[0] - 1, led[1] + 1, led[2] + 1, on ? '#48c8ff' : '#2a4a80', 4, 2, 4);
    if (on) S.pt(led[0] - 1, led[1] + 1, led[2] + 1, '#ffffff', 1, 1, 5);
    if (t % 16 < 6) for (const d of [-7, 0, 7]) S.dot(led[0] + d * 0.7 + 3, led[1] - d * 0.7 + 3, 1, '#48a8f0');
    // 首を振る頭
    const h = [0, 0, 31];
    S.xf(S.Rz(turn), h);
    S.ball(h, 17, white, (x, y, z) => {
      const fx = (x + y) * 0.707, fy = (y - x) * 0.707, dz = z - h[2];
      if (fx > 6) {
        const r = Math.hypot(fy, dz);
        if (r < 3.2) return S.ramp('#181c38');
        if (r < 6.6) return blue;
        if (r < 8) return S.ramp('#8890ac');
        if (r < 12) return dark;
      }
      return white;
    });
    for (const m of [-1, 1]) {
      const x = m * 9, y = -m * 9;
      S.cyl(x, y, 42, 55, 6, 0.8, white, (lx, ly) => ((lx - x + ly - y) > 2.5 ? pink : white));
    }
    const f = [12.2, 12.2, 31];
    S.pt(f[0] - 1.6, f[1] + 1.6, f[2] + 4, '#ffffff', 2, 2, 8);
    S.pt(f[0] + 1.6, f[1] - 1.6, f[2] - 2, '#9ed4ff', 1, 1, 8);
    S.xf(null);
    // 骨形おやつ
    const bone = S.ramp('#f4d89c');
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 24;
      if (u >= 1) continue;
      const m = k ? -1 : 1;
      const c = [m * (8 + u * 7) + 8, -m * (8 + u * 7) + 8, 9 + Math.sin(u * Math.PI) * 24 - u * 6];
      const a = u * Math.PI * 3 * m;
      S.xf(S.Rax(1, 1, 1, a), c);
      S.chain([[c[0] - 2.6, c[1] + 2.6, c[2]], [c[0] + 2.6, c[1] - 2.6, c[2]]], 1.4, 1.4, bone, 0.8);
      for (const sd of [-1, 1]) for (const dz of [-1.6, 1.6]) S.ball([c[0] + sd * 3, c[1] - sd * 3, c[2] + dz], 1.9, bone);
      S.xf(null);
    }
  }

  const N = 48;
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
  const DARK = [38, 20, 52], LIGHT = [255, 246, 222], memo = {};
  // 基準色から5段階（暗→明）の階段を作る
  function ramp(h) {
    let m = memo[h];
    if (!m) { const b = rgb(h); m = memo[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return m;
  }
  function flat(h) { let m = memo["!" + h]; if (!m) { const c = pack(rgb(h)); m = memo["!" + h] = [c, c, c, c, c]; } return m; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function poly(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形（反時計回り）を押し出す。axis: 2=上下, 1=前後(y), 0=左右(x)
  function prism(axis, lo, hi, pts, mat, pat) {
    const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const n = [0, 0, 0];
      n[i] = ey / l; n[j] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const v of [lo, hi]) { const w = [0, 0, 0]; w[i] = p[0]; w[j] = p[1]; w[axis] = v; all.push(w); }
    }
    const u = [0, 0, 0], v = [0, 0, 0];
    u[axis] = 1; v[axis] = -1;
    pl.push(u[0], u[1], u[2], hi, v[0], v[1], v[2], -lo);
    poly(pl, all, mat, pat);
  }

  const S = {
    N, ramp, flat, Rz, Rax,
    pack: h => pack(rgb(h)),
    xf(M, pivot, move) { // pivot を中心に回して move だけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ・腕）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(a, b, color, bias) { // 立体に隠れる1ドット線
      const p = screen(world(a[0], a[1], a[2])), q = screen(world(b[0], b[1], b[2]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), c = pack(rgb(color));
      for (let i = 0; i <= n; i++) post.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, da + (db - da) * i / n + (bias || 2)]);
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    pt(x, y, z, color, w, h, bias) { // 目や模様の点（立体に隠れる）
      const wp = world(x, y, z), p = screen(wp), c = pack(rgb(color));
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) post.push([p[0] + i, p[1] + j, c, wp[0] + wp[1] + wp[2] + (bias || 2.5)]);
    },
    dot(x, y, z, color, dx, dy) { // 手前に浮く粒
      const p = screen(world(x, y, z));
      post.push([p[0] + (dx || 0), p[1] + (dy || 0), pack(rgb(color)), 1e9]);
    },
    spark(x, y, z, r, color, core) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? color : core || color;
        S.dot(x, y, z, c, k, 0);
        if (k) S.dot(x, y, z, c, 0, k);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = Math.abs(dz) < 1e-9 ? -1e9 : (q[2] - oz) / dz, zb = Math.abs(dz) < 1e-9 ? 1e9 : (q[3] - oz) / dz;
      if (Math.abs(dz) < 1e-9 && (oz < q[2] || oz > q[3])) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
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
    // 部品の境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 && col[i - 1], r = x < size - 1 && col[i + 1], u = y > 0 && col[i - size], d = y < size - 1 && col[i + size];
        if (!col[i]) { px[i] = l || r || u || d ? OUT : 0; continue; }
        const z = dep[i] + 6, o = oid[i];
        px[i] = (l && oid[i - 1] !== o && dep[i - 1] > z) || (r && oid[i + 1] !== o && dep[i + 1] > z) ||
          (u && oid[i - size] !== o && dep[i - size] > z) || (d && oid[i + size] !== o && dep[i + size] > z) ? lin[i] : col[i];
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pet_camera_iso;
}
]);
