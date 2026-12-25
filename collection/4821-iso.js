window.pixelBatch("4821-iso",[
function(){
const thermal_camera_iso = (() => {
  // サーモグラフィカメラ　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 39, OY = 68, K = 0.959;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const body = S.ramp('#f0bc20'), grey = S.ramp('#8c94ac'), dark = S.ramp('#38364c'), red = S.ramp('#d8303c');
    const CS = ['#1c2a8a', '#2a6ad8', '#2cc0c8', '#4cd050', '#ffe040', '#ff8a1c', '#e8262c'].map(c => S.flat(c));
    // グリップ
    S.xpr(-7, 3, [[-6, 2], [5, 0], [7, 24], [-5, 24]], dark, (x, y, z) => (z > 3 && z < 17 && (z % 3) < 1 && y > 1 ? S.ramp('#24223a') : dark));
    S.box(-2, 0, 1.6, 7, 8, 2, body);
    S.chain([[4, 0, 22], [7, 1, 17], [6, 1, 14]], 1.8, 1.6, red);
    S.path([[5, 5, 22], [12, 5, 21], [12, 5, 11], [4, 5, 9]], '#38364c', 3);
    // 本体
    const cx = Math.sin(ph) * 5, cz = 37 + Math.sin(ph * 2) * 1.5;
    S.box(0, 0, 37, 20, 7, 14, body, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (x > -16 && x < 16 && z > 27 && z < 47.5) {
          if (x > 11.5) return x > 12.5 && x < 15 ? CS[Math.max(0, Math.min(6, Math.floor((z - 28) / 2.7)))] : dark;
          const dx = x - cx + 2, hd = Math.hypot(dx / 6.5, (z - cz - 4) / 5.5), bd = Math.hypot(dx / 10, (z - cz + 8) / 8);
          const n = Math.sin(x * 0.55 + ph * 3) * Math.sin(z * 0.65 - ph * 2) * 0.14;
          return CS[Math.max(0, Math.min(6, Math.floor(7 - (Math.min(hd, bd) + n) * 3.7)))];
        }
        if (x > -17.5 && x < 17.5 && z > 25.5 && z < 49) return dark;
      }
      if (nz > 0.5) return Math.abs(y) < 3 && Math.abs(x) < 14 ? grey : body;
      if (nx > 0.5 && (Math.abs(z - 31) < 0.8 || Math.abs(z - 34.5) < 0.8)) return dark;
      return body;
    });
    S.box(-4, -1, 52.5, 10, 5, 2, grey);
    // レンズ部
    S.box(21.5, 0, 39, 2.5, 5.5, 8, grey);
    S.pt(24.2, 2, 43, '#181c38', 3, 4, 3);
    S.pt(24.2, 2, 43, '#9ed4ff', 1, 1, 4);
    S.pt(24.2, -1, 36, '#e8262c', 2, 2, 3);
    // 照準
    const tx = Math.sin(ph - 0.5) * 5 - 2, tz = 40 + Math.sin(ph * 2 - 1) * 2;
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; S.pt(tx + Math.cos(a) * 3.6, 7.1, tz + Math.sin(a) * 3.6, '#ffffff', 1, 1, 3); }
    S.line([tx - 7, 7.1, tz], [tx - 2.5, 7.1, tz], '#ffffff', 3);
    S.line([tx + 2.5, 7.1, tz], [tx + 7, 7.1, tz], '#ffffff', 3);
    S.line([tx, 7.1, tz - 6], [tx, 7.1, tz - 2.5], '#ffffff', 3);
    S.line([tx, 7.1, tz + 2.5], [tx, 7.1, tz + 6], '#ffffff', 3);
    S.pt(tx, 7.1, tz, '#ffffff', 1, 1, 3);
    S.pt(10, 7.2, 25, t % 24 < 12 ? '#ff6470' : '#98242c', 3, 2, 3);
    if (t % 24 < 10) {
      S.spark(25, -3, 48, t % 24 < 5 ? 2 : 1, '#ff6470', '#ffd8d0');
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
return thermal_camera_iso;
},
function(){
const aerogel_block_iso = (() => {
  // エアロゲル　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 43, OY = 62, K = 0.795;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, bz = Math.sin(ph) * 2.5, glow = Math.sin(ph * 2);
    const skin = S.ramp('#f4bc94');
    // 指先
    S.chain([[-16, 20, -2], [-6, 9, 3], [0, 1, 8]], 7.5, 5.4, skin);
    S.ell(1, 0, 11, 4, 4, 2, S.ramp('#ffd8d0'));
    const c = [0, 0, 36 + bz], A = 16;
    const faces = [['#86a4d4', '#a4c0e8', '#c4dcf6'], ['#a0c0e8', '#bcd8f4', '#dcf0ff'], ['#c4e0f8', '#dcf0ff', '#ffffff']];
    S.box(c[0], c[1], c[2], A, A, 14, S.ramp('#a8c8ea'), (x, y, z, nx, ny, nz, sx, sy) => {
      const i = nx > 0.5 ? 0 : ny > 0.5 ? 1 : 2;
      const u = i === 0 ? y : x - c[0], v = i === 2 ? y : z - c[2];
      const d = Math.hypot(u, v) / (11 + glow * 2.5);
      let k = d < 0.55 ? 2 : d < 0.95 ? 1 : d < 1.2 && ((sx + sy) & 1) ? 1 : 0;
      const wisp = Math.sin(u * 0.32 + ph * 2 + v * 0.2 + i * 2) * 3;
      if (Math.abs(v - wisp + (i - 1) * 4) < 0.9 && (sx & 1)) k = 2;
      return S.flat(faces[i][k]);
    });
    const P = (x, y, z) => [c[0] + x * A, c[1] + y * A, c[2] + z * 14];
    S.path([P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)], '#ffffff', 3);
    S.line(P(1, 1, 1), P(1, 1, -1), '#ffffff', 3);
    S.path([P(-1, 1, 1), P(-1, -1, 1), P(1, -1, 1)], '#e8f6ff', 3);
    S.line([c[0] - 12, c[1] + 4, c[2] + 14], [c[0] - 4, c[1] - 6, c[2] + 14], '#ffffff', 4);
    const pts = [[-20, 18], [22, -16], [-14, 24], [20, -8], [6, -22], [10, 16]];
    for (let k = 0; k < 6; k++) {
      const u = (k / 6 + t / S.N) % 1;
      if (u < 0.7) S.spark(pts[k][0], pts[k][1], 12 + u * 42 + (k % 2) * 3, u < 0.35 ? 1 : 0, '#6ca0e0', '#a8d0ff');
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
return aerogel_block_iso;
},
function(){
const plastic_wrap_iso = (() => {
  // 食品ラップの箱　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 39, OY = 54, K = 0.753;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const green = S.ramp('#38a048'), greenD = S.ramp('#1f7040'), white = S.ramp('#eceff8'), steel = S.ramp('#a8b0c8');
    const blue = S.ramp('#3c78d0'), red = S.ramp('#e03c44'), yellow = S.ramp('#f4c424'), leaf = S.ramp('#58b83c');
    const k = t % 48, pull = Math.min(1, k / 20), edge = 14 + pull * 11;
    // 器と料理
    S.cyl(0, 7, 0, 11, 12, 18, white, (x, y, z) => (z > 3 && z < 5.5 ? blue : white));
    S.cyl(0, 7, 10, 12, 19, 19, white, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y - 7) < 16 ? leaf : white));
    S.ell(-8, 4, 13, 6, 6, 4, leaf);
    S.ell(8, 2, 13, 6, 6, 4, leaf);
    S.ball([-3, 13, 14], 4.2, red);
    S.ball([8, 11, 14], 4.2, red);
    S.ell(2, 5, 14, 5.5, 5.5, 4, yellow);
    // 箱（奥）
    S.box(0, -15, 16, 25, 6.5, 8, green, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (z < 10) return greenD;
        if (x > -20 && x < 8 && z > 13 && z < 21) {
          if (Math.hypot(x + 15, z - 17) < 2.8) return red;
          if (x > -9 && x < 6 && (Math.abs(z - 18.5) < 0.8 || (Math.abs(z - 15.5) < 0.8 && x < 1))) return greenD;
          return white;
        }
        if (Math.hypot(x - 16, z - 16) < 4.4) return yellow;
      }
      if (nz > 0.5 && y > -14) return S.ramp('#80cc50');
      return green;
    });
    S.cyl(-12, -15, 0, 8, 2, 2, greenD);
    S.cyl(12, -15, 0, 8, 2, 2, greenD);
    // 刃
    for (let x = -24; x <= 24; x += 4) S.ypr(-8.8, -8, [[x - 1.8, 24], [x, 21], [x + 1.8, 24]], steel);
    S.box(0, -8.2, 24.4, 25, 0.8, 0.8, steel);
    // 透明な膜
    const Z = y => (y < -8 ? 24 : y < -3 ? 24 - (y + 8) * 1.6 : 16.5);
    const far = -8 + edge * 1.3;
    const rows = [-8, -3, far];
    for (const x of [-20, 20]) S.path(rows.map(y => [x * (y > -5 ? 1 : 1.05), y, Z(y)]), '#70a8dc', 4);
    S.path([[-20, far, Z(far)], [-8, far + 2, 16], [8, far + 2, 16], [20, far, Z(far)]], '#70a8dc', 8);
    S.path([[-19, far - 1.5, 16.6], [-8, far + 0.5, 17], [8, far + 0.5, 17], [19, far - 1.5, 16.6]], '#ffffff', 9);
    for (let n = 0; n < 4; n++) {
      const o = ((n * 12 + t) % 48) - 24;
      const a = [], step = 3;
      for (let y = -7; y <= far - 2; y += step) {
        const x = o + (y + 8) * 0.55;
        if (x > -18 && x < 18) a.push([x, y, Z(y) + 1.5]);
      }
      S.path(a, n & 1 ? '#ffffff' : '#d4ecff', 8);
    }
    if (k >= 22 && k < 40) S.spark(-23 + (k - 22) * 2.7, -8, 24, 3, '#f0a800', '#ffffff');
    if (k >= 40) {
      S.spark(-24, 14, 22 - (k - 40), 2, '#70a8dc', '#ffffff');
      S.spark(22, 2, 26 - (k - 40), 1, '#70a8dc', '#ffffff');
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
return plastic_wrap_iso;
},
function(){
const spotlight_beams_iso = (() => {
  // 交差するスポットライト　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 52, K = 0.714;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, sw = Math.sin(ph);
    const dark = S.ramp('#4a4668'), steel = S.ramp('#929cb6'), floor = S.ramp('#453c68');
    const YL = ['#f0b42c', '#ffd84e', '#fff3a0'], PK = ['#e4628a', '#ff90a8', '#ffd0dc'];
    // 舞台の床
    const LA = [-17, 17, 52], LB = [17, -17, 52];
    const TA = [sw * 11 + 5, -sw * 11 - 5, 2], TB = [-sw * 11 - 5, sw * 11 + 5, 2];
    S.vpr(-4, 1, [[-24, -16], [-16, -24], [16, -24], [24, -16], [24, 16], [16, 24], [-16, 24], [-24, 16]], floor, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return floor;
      const da = Math.hypot(x - TA[0] - 2, y - TA[1] - 2), db = Math.hypot(x - TB[0] - 2, y - TB[1] - 2);
      if (da < 9 && db < 9) return S.flat('#fff8e0');
      if (da < 9) return S.flat(da < 5 ? YL[2] : YL[1]);
      if (db < 9) return S.flat(db < 5 ? PK[2] : PK[1]);
      return (Math.floor(x / 8 + 10) + Math.floor(y / 8 + 10)) & 1 ? floor : S.ramp('#383058');
    });
    // 光の筒
    const beam = (L, T, col, odd) => {
      const d = [L[0] - T[0], L[1] - T[1], L[2] - T[2]], l = Math.hypot(d[0], d[1], d[2]);
      const u = [d[0] / l, d[1] / l, d[2] / l];
      const ang = Math.acos(u[2]);
      S.xf(S.Rax(-u[1], u[0], 0.0001, ang), [0, 0, 0], T);
      S.cyl(0, 0, 0, l, 8.5, 3, S.flat(col[1]), (x, y, z, nx, ny, nz, sx, sy) => {
        if (z < 0.8) return null;
        const side = Math.abs(nx * u[2] * 0 + (x - y) * 0.707) / (8.5 - 5.5 * z / l);
        if (side < 0.4) return S.flat(col[2]);
        if (side < 0.72) return (sx + sy + odd) & 1 ? S.flat(col[1]) : S.flat(col[2]);
        return (sx + sy + odd) & 1 ? S.flat(col[0]) : null;
      });
      S.xf(null);
      // 灯体
      S.xf(S.Rax(-u[1], u[0], 0.0001, ang), [0, 0, 0], L);
      S.cyl(0, 0, -1, 9, 5.6, 5, dark);
      S.cyl(0, 0, -3, 0, 6.6, 6.6, steel);
      S.cyl(0, 0, 3, 5, 6, 6, S.flat(col[0]));
      S.xf(null);
    };
    beam(LA, TA, YL, 0);
    beam(LB, TB, PK, 1);
    // 吊りバー
    S.chain([[-22, 22, 63], [22, -22, 63]], 1.6, 1.6, steel, 1);
    S.line(LA, [-19, 19, 63], '#929cb6', 1);
    S.line(LB, [19, -19, 63], '#929cb6', 1);
    // 交点の輝き
    const s0 = LA[0] - LA[1], s1 = TA[0] - TA[1], e0 = LB[0] - LB[1], e1 = TB[0] - TB[1];
    const den = (s1 - s0) - (e1 - e0), u = den ? (e0 - s0) / den : 0.5;
    const x = s0 + (s1 - s0) * u, z = 52 - 50 * u;
    S.spark(x / 2, -x / 2, z, 3 + (t >> 2) % 3, '#fff3a0', '#ffffff');
    for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) S.dot(x / 2, -x / 2, z, '#ffffff', a, b);
    for (let k = 0; k < 14; k++) {
      const v = (k * 0.19 + t / S.N) % 1;
      const h = -20 + (k * 17) % 41 + Math.sin(ph * 2 + k) * 2;
      const c = k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? YL[1] : PK[1];
      S.dot(h + 6, -h + 6, 4 + v * 40, c);
      if (v < 0.3) S.dot(h + 6, -h + 6, 4 + v * 40, '#ffffff', 0, -1);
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
return spotlight_beams_iso;
},
function(){
const reed_boat_iso = (() => {
  // 葦舟　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 51, K = 0.814;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, bz = Math.sin(ph) * 1.4, billow = Math.sin(ph * 2) * 1.4;
    const reed = S.ramp('#e0ac28'), reedD = S.ramp('#b07c18'), rope = S.ramp('#7a4a18'), wood = S.ramp('#8a5c28'), sail = S.ramp('#f0e0b0');
    // 高原の青い水
    S.vpr(-6, 0, [[-32, -8], [-24, -18], [24, -18], [32, -8], [32, 10], [22, 19], [-22, 19], [-32, 10]], S.ramp('#2874c8'), (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return S.ramp('#2874c8');
      const w = Math.sin(x * 0.45 + Math.sin(y * 0.5) * 1.5 - ph * 2) + Math.sin(y * 0.8 + ph);
      return S.flat(w > 1.35 ? '#a0e0fc' : w < -1.1 ? '#2468b8' : '#3490e0');
    });
    S.xf(S.Rax(0, 1, 0, Math.sin(ph - 1) * 0.03), [0, 0, 0], [0, 0, bz]);
    // 葦を束ねた舟
    const bundle = (y0, z0, r, mat, lift) => {
      const pts = [];
      for (let i = -7; i <= 7; i++) {
        const u = i / 7;
        pts.push([u * 29, y0 * (1 - u * u * u * u * 0.9), z0 + Math.pow(Math.abs(u), 3.4) * lift]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const u = Math.abs((i - 6.5) / 7);
        const rr = r * (1 - u * u * u * 0.6);
        const band = i % 3 === 1;
        S.chain([pts[i], pts[i + 1]], rr, rr, band ? rope : mat, 3.4);
      }
    };
    bundle(-7, 7, 4.6, reed, 18);
    bundle(0, 3, 5.4, reedD, 15);
    bundle(7, 7, 4.6, reed, 18);
    S.path([[-22, 9, 14], [-10, 11, 11.5], [10, 11, 11.5], [22, 9, 14]], '#ffe680', 5);
    // 帆柱と帆
    S.cyl(2, 0, 5, 49, 1.4, 1.4, wood);
    for (let j = 0; j < 6; j++) {
      const v = (j + 0.5) / 6, b = Math.sin(v * Math.PI) * (4.5 + billow);
      for (let i = 0; i < 4; i++) {
        const u = (i + 0.5) / 4, y = -12 + u * 24;
        S.box(3 + b * (0.6 + Math.sin(u * Math.PI) * 0.4), y, 17 + v * 27, 1, 3.1, 2.4, j % 2 === 0 ? S.ramp('#d0b878') : sail);
      }
    }
    S.chain([[3, -13, 44.5], [3, 13, 44.5]], 1.2, 1.2, wood, 1);
    S.chain([[3, -12, 17], [3, 12, 17]], 1.1, 1.1, wood, 1);
    S.ypr(-0.5, 0.5, [[2, 46], [11 + billow, 49], [2, 52]], S.ramp('#d83840'));
    S.line([2, 0, 48], [28, 0, 20], '#8a5c28', 3);
    S.line([2, 0, 48], [-28, 0, 20], '#8a5c28', 3);
    S.xf(null);
    for (let k = 0; k < 6; k++) {
      const x = -24 + ((k * 11 + t) % 48), y = 13 + (k % 3) * 2;
      S.line([x, y, 0], [x + 4, y, 0], k & 1 ? '#a0e0fc' : '#ffffff', 1);
    }
    if (t % 24 < 9) S.spark(20, -16, 44, t % 24 < 5 ? 2 : 1, '#70b8f0', '#ffffff');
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
return reed_boat_iso;
},
function(){
const sanity_gauge_iso = (() => {
  // 正気度ゲージ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 36.5, OY = 62.8, K = 0.9;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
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
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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

  function render(f) {
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const level = 0.62 + 0.38 * Math.cos(ph), bad = level < 0.5, mid = level < 0.75;
  const sh = bad ? (f % 2 ? 1 : -1) : mid ? (f % 4 < 2 ? 0 : 0.6) : 0;
  const hi = bad ? ["#4e2378", "#d02432", "#d84c80"] : mid ? ["#4e2378", "#7c3cae", "#d84c80"] : ["#4e2378", "#7c3cae", "#a866d8"];
  // 台座
  S.box(0, -2, 2.5, 20, 9, 2.5, R("#5e647c"));
  S.box(0, -2, 6.5, 13, 6, 1.6, R("#8e96ac"));
  const cz = 32;
  // 円形の胴（手前向きの厚い円盤）
  S.xf(Rx(-Math.PI / 2), [0, 0, cz]);
  S.cyl(0, 0, cz - 9, cz, 25, 25, R("#8e96ac"), (x, y) => {
    const d = Math.hypot(x, y - 0);
    return R("#8e96ac");
  });
  // 文字盤の渦
  S.cyl(0, 0, cz, cz + 2, 20.5, 20.5, R("#2a1c40"), (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return R("#5e647c");
    const r = Math.hypot(x, y);
    let a = Math.atan2(x, -y); if (a < 0) a += Math.PI * 2;
    const w = Math.sin(3 * a + r * 0.45 - ph * 3);
    if (a > level * Math.PI * 2) return F(w > 0.55 ? "#3a3c50" : "#140e1c");
    return F(w > 0.55 ? hi[2] : w > -0.35 ? hi[1] : hi[0]);
  });
  S.xf(null);
  // 縁の飾り鋲
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + Math.PI / 8;
    S.ball(22.8 * Math.cos(a), 0.8, cz + 22.8 * Math.sin(a), 2.2, R("#cf8d1e"));
  }
  S.ball(0, 0, cz + 26, 3.2, R("#cf8d1e"));
  // 目玉
  const look = bad ? sh : 1.8 * Math.sin(ph * 2);
  S.ell(sh, 3, cz, 13, 5, 8.4, R("#e8e0e8"));
  S.ell(sh + look, 7, cz, 6.2, 2.6, 6.2, R(bad ? "#d02432" : mid ? "#d84c80" : "#7c3cae"));
  S.ell(sh + look, 9, cz, bad ? 1.6 : 2.8, 1.4, bad ? 4.6 : 3, F("#140e1c"));
  S.dot(sh + look - 2, 11, cz + 3, "#ffffff");
  S.dot(sh + look - 2, 11, cz + 2, "#ffffff");
  if (bad) {
    S.line([-11 + sh, 8, cz + 1], [-7 + sh, 9, cz - 1], "#d02432");
    S.line([11 + sh, 7, cz - 2], [7 + sh, 9, cz - 1], "#d02432");
  }
  S.star(-13, 3, cz + 15, f % 16 < 8 ? 2 : 1, "#c0c8d8", "#ffffff");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sanity_gauge_iso;
},
function(){
const kabuki_theater_iso = (() => {
  // 芝居小屋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.3, OY = 55.3, K = 0.884;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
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
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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

  function render(f) {
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  S.box(0, 0, 1.5, 23, 15, 1.5, R("#8e96ac"));
  // 本体と柱
  S.box(0, -1, 13, 19, 11, 10, R("#e2c8a4"), (x, y, z, nx, ny) => {
    if (ny > 0.5) {
      if (Math.abs(x) < 8 && z < 16) return F(z > 12 ? (Math.floor((x + 8) / 4) % 2 ? "#2c4fa0" : "#1c2a5e") : "#2a1820");
      if (Math.abs(x) > 10 && z < 15 && Math.floor(x + 40) % 3 === 0) return R("#7e4a30");
    }
    if (Math.abs(x) > 17.5 || (nx > 0.5 && Math.abs(y) > 9.5) || z > 21 || Math.abs(z - 16.5) < 0.8) return R("#6a3a24");
    return R("#e2c8a4");
  });
  // 瓦屋根
  S.hip(0, -1, 23, 33, 24, 16, 14, 4, R("#5e647c"), (x, y, z, nx, ny) => {
    if (z < 24.2) return R("#c0c8d8");
    const u = Math.abs(ny) > Math.abs(nx) ? x : y;
    return R(Math.floor(u + 60) % 4 === 0 ? "#3a3c50" : "#5e647c");
  });
  S.box(0, -1, 33.6, 15, 3, 1.2, R("#c0c8d8"));
  for (const s of [-1, 1]) S.ball(s * 15, -1, 35, 2.2, R("#cf8d1e"));
  // 太鼓やぐら
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) S.box(sx * 7, -1 + sy * 4, 39, 1, 1, 5, R("#6a3a24"));
  S.xf(Rx(-Math.PI / 2), [0, -1, 39]);
  S.cyl(0, -1, 36, 42, 4.4, 4.4, R("#c23a20"), (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y + 1) < 2 ? R("#c23a20") : R("#f6e6c4")) : R("#c23a20")));
  S.xf(null);
  S.hip(0, -1, 44, 50, 11, 8, 1.5, 1, R("#5e647c"));
  S.ball(0, -1, 51, 1.6, R("#cf8d1e"));
  // 木戸口の上の提灯
  for (let k = 0; k < 4; k++) {
    const x = -13.5 + k * 9, d = Math.round(Math.sin(ph * 2 + k) * 0.8);
    S.ell(x + d, 12.5, 18.5, 3.2, 3.2, 4, R("#d02432"), (a, b, z) => (Math.abs(z - 18.5) < 0.6 ? R(k % 2 === (f >> 3) % 2 ? "#fff09a" : "#cf8d1e") : R("#d02432")));
    S.box(x + d, 12.5, 23, 1.6, 1.6, 0.8, F("#251728"));
  }
  // のぼり旗（左右）
  const flags = [[-22, 13, "#d02432", 0], [23, 8, "#2c4fa0", 2.2]];
  for (const [fx, fy, c, o] of flags) {
    S.cyl(fx, fy, 0, 40, 0.9, 0.9, R("#8a5412"));
    S.ball(fx, fy, 41, 1.8, R("#cf8d1e"));
    for (let k = 0; k < 9; k++) {
      const z = 36 - k * 3, w = Math.sin(k * 0.8 - ph * 3 + o), d = w * 1.4 * Math.min(1, (k + 1) / 4);
      S.box(fx + 4.6, fy + d, z, 3.8, 0.8, 1.6, R(k === 1 || k === 7 ? "#f6e6c4" : c));
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kabuki_theater_iso;
},
function(){
const banyan_gajumaru_iso = (() => {
  // ガジュマル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 60, K = 0.913;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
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
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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

  function render(f) {
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  S.cyl(0, 0, 0, 3, 24, 21, R("#4d8a48"), (x, y, z) => (z > 2.4 ? R((Math.floor(x + 40) * 7 + Math.floor(y + 40) * 3) % 11 < 2 ? "#5fbc78" : "#3a8030") : R("#7e4a30")));
  const bark = R("#94633c"), barkHi = R("#b8977c");
  S.cyl(0, 0, 3, 28, 7.5, 6, bark, (x, y) => (Math.floor(Math.atan2(y, x) * 5 + 20) % 3 === 0 ? R("#6a3a24") : bark));
  const roots = [[[-4, 2, 26], [3, 8, 16], [-10, 10, 3]], [[5, -2, 27], [2, 7, 15], [12, 9, 3]], [[2, 4, 24], [9, 3, 14], [4, 14, 3]], [[-4, -3, 25], [-10, 0, 14], [-15, -4, 3]], [[5, -4, 26], [11, -5, 15], [16, -10, 3]]];
  for (const r of roots) S.chain(r, 2.6, 1.8, barkHi);
  // 樹冠
  const crown = [[-13, -2, 34, 13, 10], [2, -13, 35, 12, 10], [13, -1, 33, 12, 9], [-1, 10, 33, 12, 9], [0, -1, 44, 15, 11]];
  crown.forEach(([x, y, z, r, h], k) => {
    S.ell(x, y, z, r, r, h, R("#3a8030"), (a, b, c) => {
      const n = Math.sin(a * 1.3 + k) + Math.sin(b * 1.3 + 2 * k) + Math.sin(c * 1.6);
      return R(n > 1.1 ? "#6cc84a" : n < -1.1 ? "#1f6b3a" : "#3a9a3e");
    });
  });
  // 垂れる気根
  const air = [[-21, 2, 32, 12], [-12, 14, 30, 5], [1, 20, 29, 14], [13, 10, 29, 4], [21, -1, 31, 13], [-4, 18, 29, 18]];
  air.forEach(([x, y, z, e], k) => {
    const d = 1.6 * Math.sin(ph * 2 + k * 1.7);
    S.chain([[x, y, z], [x + d * 0.4, y - d * 0.4, (z + e) / 2], [x + d, y - d, e]], 0.9, 0.7, R("#b8977c"), null, 0.9);
  });
  // 精気の灯り
  [[-17, 10, 14], [15, 9, 18], [0, 17, 9], [19, -6, 8]].forEach(([x, y, z], k) => {
    const dx = 2 * Math.sin(ph + k * 2), dz = 2 * Math.sin(ph * 2 + k), on = Math.sin(ph * 3 + k * 1.9) > 0.2;
    S.star(x + dx, y, z + dz, on ? 3 : 2, on ? "#d02432" : "#a6182a", "#ff7a62");
    S.star(x + dx, y, z + dz, 0, on ? "#fff09a" : "#cf8d1e");
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return banyan_gajumaru_iso;
},
function(){
const atlatl_iso = (() => {
  // 投槍器と投げ槍　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 45.5, K = 0.818;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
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
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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

  function render(f) {
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const ease = u => u * u * (3 - 2 * u);
  let ang = 0, fly = 0, bend = 0, gone = false;
  if (f < 20) { const u = ease(f / 20); ang = -0.18 * u; bend = 3 * u; }
  else if (f < 26) { const u = ease((f - 20) / 6); ang = -0.18 + 0.82 * u; bend = 3 + Math.sin(u * Math.PI) * 2; }
  else if (f < 36) { ang = 0.64; fly = Math.min(1, (f - 25) / 4); bend = Math.sin((f - 26) * 2) * 2.5 * (36 - f) / 10; gone = true; }
  else { const u = ease((f - 36) / 12); ang = 0.64 * (1 - u); gone = f < 40; }
  // 2:1の斜めの縦面に置く。u=画面右向き v=下向き
  const P = (u, v, d) => [(d || 0), -(u - 35) + (d || 0), 40 - v];
  const Gx = 38, Gy = 50, L = 25, a0 = Math.PI - 0.34 + ang;
  const Hx = Gx + L * Math.cos(a0), Hy = Gy + L * Math.sin(a0);
  const dx = 0.8, dy = -0.6;
  let bx = f < 26 ? Hx : f < 36 ? 16 + fly * 4 : Hx, by = f < 26 ? Hy - 2 : f < 36 ? 42 - fly * 2.5 : Hy - 2;
  if (f >= 36 && f < 40) { bx = 20 - (f - 36) * 1.5; by = 36.8 + (f - 36) * 3; gone = false; }
  // 投槍器
  S.chain([P(Gx, Gy), P(Hx, Hy)], 3, 2.4, R("#b8772e"), null, 1.2);
  for (let k = 1; k < 5; k++) S.ball(...P(Gx + (Hx - Gx) * k / 5, Gy + (Hy - Gy) * k / 5, 1.2), 2.6, R(k % 2 ? "#5a2a18" : "#ffd070"), null);
  S.chain([P(Hx, Hy), P(Hx - 2, Hy - 5)], 2, 1.1, R("#e2c8a4"));
  S.ell(...P(Gx + 2, Gy + 1), 4, 6, 5, R("#94633c"));
  S.ball(...P(Gx + 2, Gy + 1, 4), 1.8, F("#251728"));
  S.chain([P(Gx + 5, Gy + 3), P(Gx + 10, Gy + 9)], 1.5, 1, R("#d02432"));
  S.ell(...P(Gx + 11, Gy + 12), 2.2, 2.2, 3, R("#d02432"));
  // 槍
  const len = 45;
  const Q = (u, w) => [bx + dx * len * u - dy * (bend * Math.sin(u * Math.PI) + (w || 0)), by + dy * len * u + dx * (bend * Math.sin(u * Math.PI) + (w || 0))];
  const shaft = [];
  for (let k = 0; k <= 8; k++) shaft.push(P(...Q(k / 8), 2));
  S.chain(shaft, 1.4, 1.4, R("#d8a866"), null, 0.9);
  const tip = Q(1), T = (s, w) => P(tip[0] + dx * s - dy * w, tip[1] + dy * s + dx * w, 2);
  S.chain([T(0, 0), T(3.5, 0)], 2, 3.2, R("#c0c8d8"), null, 0.8);
  S.chain([T(3.5, 0), T(10, 0)], 3.2, 0.6, R("#c0c8d8"), null, 0.8);
  S.ball(...T(-0.5, 0), 2.2, R("#d02432"));
  for (const side of [1, -1]) {
    S.chain([P(...Q(0.01, side * 4.6), 2), P(...Q(0.12, side * 3.8), 2), P(...Q(0.22, side * 1.2), 2)], 2, 1, R(side > 0 ? "#dec3d3" : "#d02432"), (x, y, z) => (Math.floor(y + z + 80) % 4 === 0 ? R("#6e0f1e") : R(side > 0 ? "#f6e6c4" : "#d02432")), 1);
  }
  S.ball(...P(...Q(0.25), 2), 2, R("#cf8d1e"));
  if (f >= 26 && f < 35) {
    for (let k = 0; k < 3; k++) {
      const s = (f - 26) * 1.2 + k * 3, u = 10 + k * 8 + s, v = 29 - k * 7 - s * 0.5;
      S.line(P(u, v), P(u - 6, v + 4.5), "#8e96ac");
    }
  }
  if (f >= 22 && f < 28) S.star(...P(Hx + 3, Hy - 5, 4), 2, "#ffd070", "#fff09a");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return atlatl_iso;
},
function(){
const drop_spindle_iso = (() => {
  // 手回し紡錘　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.4, OY = 68.7, K = 0.918;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = new Map();
  // 基準色から5段階（暗→明）の色の階段を作る
  function R(h) {
    let r = cache.get(h);
    if (!r) { const b = rgb(h); r = [mix(b, DARK, 0.54), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.48)].map(pack); cache.set(h, r); }
    return r;
  }
  function F(h) { const k = "=" + h; let r = cache.get(k); if (!r) { const c = pack(rgb(h)); r = [c, c, c, c, c]; cache.set(k, r); } return r; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null;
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
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転行列Mをpivot中心にかけ、moveだけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（xz・反時計回り）
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), c, r, mat, pat });
    },
    hip(cx, cy, z0, z1, hx, hy, tx, ty, mat, pat) { // 寄棟屋根（下の半幅hx,hy 上の半幅tx,ty）
      const h = z1 - z0, a = Math.hypot(h, hx - tx), b = Math.hypot(h, hy - ty);
      const ax = h / a, az = (hx - tx) / a, by = h / b, bz = (hy - ty) / b;
      const pl = [ax, 0, az, ax * (cx + hx) + az * z0, -ax, 0, az, -ax * (cx - hx) + az * z0,
        0, by, bz, by * (cy + hy) + bz * z0, 0, -by, bz, -by * (cy - hy) + bz * z0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(hx, hy, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); sparks.push([p[0] + (dx || 0), p[1] + (dy || 0), 0, R(c)[2], R(c)[2]]); },
    star(x, y, z, r, c1, c2) { const p = S.proj(x, y, z); sparks.push([p[0], p[1], r, F(c1 || "#ffffff")[2], F(c2 || c1 || "#ffffff")[2]]); },
    line(a, b, c) { // 立体の上に描く1ドットの線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]), v = F(c)[2];
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) sparks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 0, v, v]);
    },
    pix(x, y, z, rows, map) { // 文字列で打つ小さな絵
      const p = S.proj(x, y, z), w = rows[0].length >> 1, h = rows.length >> 1;
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const m = map[rows[j][i]];
        if (m) { const v = F(m)[2]; sparks.push([p[0] + i - w, p[1] + j - h, 0, v, v]); }
      }
    },
    steam(x, y, z, h, t, off) { // 立ちのぼる湯気
      const p = S.proj(x, y, z), a = F("#ffffff")[2], b = F("#c9d3ea")[2];
      for (let k = 0; k < h; k++) {
        const u = (k / h + 1 - (t % 1)) % 1;
        if (u > 0.68) continue;
        const X = p[0] + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off)), v = k < h * 0.6 ? a : b;
        sparks.push([X, p[1] - k, 0, v, v], [X + 1, p[1] - k, 0, b, b]);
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

  function render(f) {
    prims = []; sparks = []; curM = null; curT = null;
    build(f, f / N, f * Math.PI * 2 / N);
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
    // 立体どうしの境目に濃い線、外周に輪郭を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 9, id = oid[i];
          px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
        } else px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        const v = r > 1 && Math.abs(k) === r ? q[4] : q[3];
        const a = q[0] + k, b = q[1] + k;
        if (a >= 1 && a < size - 1 && q[1] >= 1 && q[1] < size - 1) px[q[1] * size + a] = v;
        if (b >= 1 && b < size - 1 && q[0] >= 1 && q[0] < size - 1) px[b * size + q[0]] = v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function build(f, t, ph) {
  const sw = 1.6 * Math.sin(ph), cx = sw * 0.7, cy = -sw * 0.7;
  // 羊毛の雲
  const wool = R("#e8e2d8");
  [[-9, 9, 56, 8], [9, -9, 56, 8], [0, 0, 59, 10], [-4, 3, 52, 6], [5, -3, 52, 6], [3, 4, 57, 6]].forEach(([x, y, z, r], k) =>
    S.ell(x, y, z, r, r, r * 0.8, wool, (a, b, c) => (Math.sin(a * 1.5 + k) + Math.sin(b * 1.5) + Math.sin(c * 2) > 1.6 ? R("#c8bcae") : wool)));
  S.chain([[0, 0, 49], [cx * 0.4, cy * 0.4, 40]], 2.6, 1, wool, (a, b, c) => (Math.floor(c * 1.3 + a + f * 0.5) % 4 === 0 ? R("#c8bcae") : wool), 0.8);
  S.chain([[cx * 0.4, cy * 0.4, 40], [cx, cy, 33]], 0.8, 0.8, wool, (a, b, c) => (Math.floor(c + f) % 3 === 0 ? R("#c8bcae") : wool), 0.7);
  // 軸と鉤
  S.cyl(cx, cy, 2, 33, 1.6, 1.6, R("#b8772e"));
  S.ball(cx, cy, 33.5, 2.2, R("#d8a866"));
  S.ell(cx, cy, 2, 2.2, 2.2, 3, R("#8a5412"));
  // 巻き取った糸
  const grow = Math.sin(t * Math.PI) * 1.6;
  S.ell(cx, cy, 20, 9 + grow, 9 + grow, 8, wool, (a, b, c) => (Math.floor(c * 1.4 + Math.atan2(b - cy, a - cx) * 3 + 30 - f / 6) % 4 === 0 ? R("#c8bcae") : wool));
  // 円盤の重り
  const spin = ph * 2;
  S.cyl(cx, cy, 7, 12, 19, 19, R("#94633c"), (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return R(z > 9.2 && z < 10.6 ? "#d8a866" : "#7e4a30");
    const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) - spin / 4;
    if (r > 17) return R("#d8a866");
    const seg = Math.floor(a / (Math.PI / 4) + 80);
    const am = a / (Math.PI / 4) + 80 - seg;
    if (r > 10 && r < 15.5 && am > 0.25 && am < 0.75) return R(seg % 2 ? "#d02432" : "#2c4fa0");
    return R("#b8772e");
  });
  S.cyl(cx, cy, 12, 14, 4, 3, R("#d8a866"));
  // 回転の筋
  for (let k = 0; k < 8; k++) {
    const a = (f % 12) / 12 * Math.PI * 2 * 0.5 + k * 0.1;
    S.dot(cx + 23 * Math.cos(a * 0.5 + 1.9), cy + 23 * Math.sin(a * 0.5 + 1.9), 9, "#8e96ac");
    S.dot(cx + 23 * Math.cos(a * 0.5 - 1.2), cy + 23 * Math.sin(a * 0.5 - 1.2), 9, "#8e96ac");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return drop_spindle_iso;
}
]);
