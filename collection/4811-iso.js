window.pixelBatch("4811-iso",[
function(){
const mannequin_torso_iso = (() => {
  // 仕立て用トルソー　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 65, K = 0.897;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const cloth = S.ramp('#d8c49c'), dark = S.ramp('#3c3650'), wood = S.ramp('#a86830'), tape = S.ramp('#f4c41c');
    // 三脚
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI * 2 / 3 + 0.5;
      S.chain([[0, 0, 13], [Math.cos(a) * 15, Math.sin(a) * 15, 1]], 1.8, 1.6, dark);
    }
    S.cyl(0, 0, 10, 24, 2.4, 2.4, dark);
    S.ball([0, 0, 13], 3.6, S.ramp('#e0a828'));
    // 胴体（高さごとの半径）
    const prof = [[22, 12], [29, 8.6], [36, 9], [43, 13], [49, 13.5], [53, 9], [56, 5]];
    const rad = z => {
      for (let i = 1; i < prof.length; i++) if (z <= prof[i][0]) {
        const a = prof[i - 1], b = prof[i];
        return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]);
      }
      return 4.5;
    };
    const spin = ph;
    const weave = (x, y, z) => {
      const a = Math.atan2(y, x), d = Math.atan2(Math.sin(a - spin - 0.8), Math.cos(a - spin - 0.8));
      if (Math.abs(d) < 0.09 || Math.abs(Math.abs(d) - Math.PI / 2) < 0.07) return S.ramp('#a88c64');
      return cloth;
    };
    for (let i = 1; i < prof.length; i++) S.cyl(0, 0, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], cloth, weave);
    S.cyl(0, 0, 54.5, 58, 4.6, 4.6, wood);
    S.ball([0, 0, 60], 3.2, wood);
    // 首にかけた巻き尺
    const sw = Math.sin(ph * 2) * 0.12;
    for (const m of [-1, 1]) {
      const pts = [], end = m < 0 ? 27 : 33;
      for (let z = 54; z >= end; z -= 3) {
        const k = (54 - z) / (54 - end);
        const az = 0.785 + m * (0.75 - k * 0.2) + sw * k;
        const r = rad(z) + 1.3;
        pts.push([Math.cos(az) * r, Math.sin(az) * r, z]);
      }
      S.chain(pts, 1.8, 1.8, tape, 0.9);
      for (let i = 1; i < pts.length; i++) S.pt(pts[i][0] + 1, pts[i][1] + 1, pts[i][2] + 0.5, '#6a4408', 2, 1, 3);
      const e = pts[pts.length - 1];
      S.box(e[0], e[1], e[2] - 2, 1.6, 1.6, 1.4, S.ramp('#929cb6'));
    }
    // 待ち針
    const pins = [[0.8, 46, '#e03c44'], [-0.9, 26, '#2c6cd8'], [2.6, 37, '#38a848'], [3.9, 48, '#f06090'], [1.9, 24, '#9c58c8']];
    for (const [a0, z, color] of pins) {
      const a = a0 + spin, r = rad(z);
      const p = [Math.cos(a) * r, Math.sin(a) * r, z], q = [Math.cos(a) * (r + 5), Math.sin(a) * (r + 5), z + 2];
      S.line(p, q, '#70788c', 2);
      S.ball(q, 2, S.ramp(color));
    }
    S.spark(12, -16, 56, t % 24 < 8 ? (t % 24 < 4 ? 2 : 1) : 0, '#f0b020', '#ffffff');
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
return mannequin_torso_iso;
},
function(){
const butter_tea_iso = (() => {
  // バター茶　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 59, K = 0.895;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, melt = Math.sin(ph);
    const wood = S.ramp('#a84618'), gold = S.ramp('#f0b830'), red = S.ramp('#d03840'), teal = S.ramp('#30a890'), butter = S.ramp('#ffd840');
    S.cyl(0, 0, 0, 5, 13, 12, wood);
    S.cyl(0, 0, 4, 22, 15, 26, wood, (x, y, z) => {
      const a = Math.atan2(y, x), u = ((a / (Math.PI / 6)) % 1 + 1) % 1, k = Math.floor(a / (Math.PI / 6) + 12);
      if (Math.abs(z - 9.5) < 0.8 || Math.abs(z - 18) < 0.8) return gold;
      if (z > 9.5 && z < 18) {
        const d = Math.abs(u - 0.5) * 2 + Math.abs(z - 13.7) / 4.4;
        if (d < 0.35) return gold;
        if (d < 1) return k & 1 ? teal : red;
        return S.ramp('#e09828');
      }
      return wood;
    });
    S.cyl(0, 0, 21, 24, 26.5, 26.5, wood, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.5) return gold;
      if (r > 23.5) return gold;
      if (r > 21.5) return wood;
      const a = Math.atan2(y, x);
      const swirl = Math.sin(a * 2 - r * 0.42 + ph * 2);
      if (r < 10 + melt) return S.flat(swirl > 0.3 ? '#ffe88c' : '#f8d060');
      if (swirl > 0.82) return S.flat(r < 16 ? '#f8d878' : '#f4d8b4');
      return S.flat(x + y < -12 ? '#b47c5c' : '#d29e78');
    });
    // 溶けるバター
    const hgt = 5 + melt * 1.5, w = 5.6 - melt * 0.5;
    S.box(0, 0, 24 + hgt / 2, w, w, hgt / 2, butter);
    S.pt(-w + 2, -w + 3, 24 + hgt, '#ffffff', 2, 1, 6);
    S.ell(0, 0, 24, w + 3 + melt, w + 3 + melt, 1.2, butter);
    // 湯気
    const base = [[-12, 4], [1, -13], [13, -2]];
    for (let k3 = 0; k3 < 3; k3++) {
      const u = (t / S.N * 2 + k3 * 0.37) % 1;
      for (let k = 0; k < 11; k++) {
        const z = 30 + u * 10 + k;
        const d = Math.sin(k * 0.6 - ph * 2 + k3 * 2) * 1.8;
        if (k > 10 - u * 5) break;
        S.dot(base[k3][0] + d, base[k3][1] - d, z, '#a8b4d4');
        S.dot(base[k3][0] + d, base[k3][1] - d, z, '#ffffff', 1, 0);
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
return butter_tea_iso;
},
function(){
const safety_mannequin_iso = (() => {
  // 工事現場の誘導人形　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 27, OY = 62, K = 0.833;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const th = 0.25 - 0.75 * Math.sin(ph * 2), lit = t % 8 < 5;
    const orange = S.ramp('#f07a1c'), navy = S.ramp('#34549c'), white = S.ramp('#eceff8'), skin = S.ramp('#f4c098');
    const yellow = S.ramp('#f8c818'), dark = S.ramp('#3c3850'), shine = t % 16 < 4 ? S.flat('#ffffff') : S.ramp('#e8f870');
    S.cyl(0, 0, 0, 4, 15, 14, dark, (x, y) => ((Math.floor((Math.atan2(y, x) + 7) * 3) & 1) && Math.hypot(x, y) > 11 ? yellow : dark));
    for (const m of [-1, 1]) {
      S.cyl(m * 4.5, -m * 4.5, 4, 20, 3.8, 4.4, navy, (x, y, z) => (z > 7 && z < 9.5 ? white : navy));
    }
    // 反射ベストの胴
    S.cyl(0, 0, 18, 37, 10.5, 9.5, orange, (x, y, z) => {
      const side = (x - y) * 0.707, front = x + y > 0;
      if (z > 23 && z < 26.5) return shine;
      if (z < 20) return navy;
      if (front && Math.abs(Math.abs(side) - 5) < 1.3) return shine;
      if (front && Math.abs(side) < 0.7) return dark;
      return orange;
    });
    S.ell(0, 0, 37, 9.5, 9.5, 4, orange);
    // 下がった腕
    S.chain([[-6.5, 6.5, 35], [-9.5, 11, 28], [-9, 12.5, 22]], 3.4, 2.8, navy);
    S.ball([-9, 12.5, 20], 3, white);
    // 頭とヘルメット
    const h = [0.5, 0.5, 46];
    S.ball(h, 8.8, skin);
    const blink = t === 15 || t === 16;
    for (const az of [0.4, 1.17]) {
      const e = [h[0] + Math.cos(az) * 8.8, h[1] + Math.sin(az) * 8.8, 46.5];
      if (blink) S.pt(e[0], e[1], 45.5, '#251728', 3, 1, 5);
      else { S.pt(e[0], e[1], 47, '#251728', 2, 3, 5); S.pt(e[0], e[1], 47, '#ffffff', 1, 1, 6); }
    }
    S.pt(h[0] + 6.2, h[1] + 6.4, 42, '#8a2c34', 3, 1, 5);
    S.ell(0, 0, 50.5, 10.5, 10.5, 9, yellow, (x, y, z) => (z < 50.5 ? null : yellow));
    S.cyl(0.6, 0.6, 49.5, 51.5, 12, 11.5, yellow);
    const b = [7.6, 7.6, 54.5];
    S.pt(b[0] - 1, b[1] + 1, b[2] + 1, '#2c9c48', 3, 3, 6);
    S.pt(b[0] - 1, b[1] + 1, b[2], '#ffffff', 3, 1, 7);
    S.pt(b[0], b[1], b[2] + 1, '#ffffff', 1, 3, 7);
    // 誘導棒を振る腕
    const sh = [7, -7, 34.5];
    const c = Math.cos(th), sn = Math.sin(th);
    const hand = [sh[0] + c * 7 + 3, sh[1] - c * 7 + 3, sh[2] + sn * 9 - 3];
    const ba = th + 0.8, bc = Math.cos(ba) * 0.707, bs = Math.sin(ba);
    const at = l => [hand[0] + bc * l, hand[1] - bc * l, hand[2] + bs * l];
    S.chain([sh, [sh[0] + 5, sh[1] - 3, sh[2] - 5], hand], 3.8, 3, navy);
    S.ball(hand, 3.2, white);
    S.chain([at(-3), at(2)], 2, 2, dark, 0.8);
    S.chain([at(3), at(18)], 2.6, 2.6, lit ? S.flat('#ff3c38') : S.ramp('#98242c'), 0.8);
    if (lit) {
      S.path([at(5), at(17)], '#ffd0b8', 8);
      const e = at(18);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        for (const r of [5, 6]) S.dot(e[0], e[1], e[2], '#ff6048', Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r));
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
return safety_mannequin_iso;
},
function(){
const aroma_candle_jar_iso = (() => {
  // 瓶入りアロマキャンドル　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 57, K = 0.795;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const frost = S.ramp('#c8d8ee'), lav = S.ramp('#ac8cd0'), lavL = S.ramp('#c8aee6'), paper = S.ramp('#f4e8c8');
    const green = S.ramp('#48984c'), pink = S.ramp('#f088a8'), yellow = S.ramp('#f0c030');
    S.cyl(0, 0, 0, 27, 19, 19, frost, (x, y, z) => {
      const a = Math.atan2(y, x) - 0.85;
      if (Math.abs(a) < 0.62 && z > 6 && z < 20) {
        const u = a * 19, v = z - 13;
        if (Math.abs(v) > 6 || Math.abs(u) > 10.6) return S.ramp('#c8a870');
        if (Math.abs(u) < 0.8 && v < 1 && v > -5) return green;
        for (const [fu, fv] of [[0, 3], [-4.5, 0], [4.5, 0]]) if (Math.hypot(u - fu, (v - fv) * 0.8) < 2.1) return S.ramp('#8e6cb0');
        if (Math.abs(Math.abs(u) - (v + 6) * 0.9) < 0.8 && v < -1) return green;
        return paper;
      }
      const gl = Math.atan2(y, x);
      if (gl > 1.95 && gl < 2.12 && z > 3 && z < 25) return S.flat('#ffffff');
      if (z > 3 && z < 23) return (Math.floor(x * 3 + y * 5 + z * 2) % 13 === 0) ? lavL : lav;
      return frost;
    });
    // 口と蝋
    S.cyl(0, 0, 26, 30, 20.5, 20.5, frost, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.5 || r > 17.5) return frost;
      if (r > 15.5) return S.ramp('#8ea6c8');
      return S.flat(Math.hypot(x + 3, y + 3) < 8 ? '#e4d2f6' : '#c8aee6');
    });
    // 乾燥花
    const flower = (x, y, mat) => {
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; S.ell(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 31, 2, 2, 1.3, mat); }
      S.ball([x, y, 32], 1.4, yellow);
    };
    flower(-4, 10, pink);
    flower(11, -2, paper);
    flower(10, 8, S.ramp('#8c5cc0'));
    S.ell(3, 12, 30.5, 3.6, 2, 1, green);
    S.ell(12, -8, 30.5, 2, 3.4, 1, green);
    // 木の芯と炎
    S.box(-2, -2, 33, 1.2, 1.2, 4, S.ramp('#8a521c'));
    const fl = [0, 1, 2, 1, 0, -1, -1, 0][(t >> 1) % 8], sw = Math.sin(ph * 4) * 0.9;
    const fire = S.flat('#ff8a1c'), mid = S.flat('#ffd030'), core = S.flat('#fff8d8');
    S.ell(-2, -2, 41.5, 4.5, 4.5, 5.5, fire);
    S.cyl(-2 + sw * 0.3, -2 - sw * 0.3, 44, 51 + fl, 3.4, 0.4, fire);
    S.ell(0, 0, 40.5, 2.8, 2.8, 4.2, mid);
    S.cyl(0 + sw * 0.3, 0 - sw * 0.3, 42, 48 + fl, 2, 0.3, mid);
    S.ell(1, 1, 39.5, 1.5, 1.5, 2.8, core);
    S.pt(1.6, 1.6, 37.5, '#3c78d8', 2, 1, 4);
    // 香りの渦
    for (let n = 0; n < 2; n++) {
      const m = n ? 1 : -1;
      for (let k = 0; k < 24; k++) {
        const u = (k / 24 + t / S.N) % 1, a = u * Math.PI * 4;
        const d = m * (12 + u * 7 + Math.cos(a) * 3);
        const z = 36 + u * 20 + Math.sin(a) * 2;
        S.dot(d, -d, z, '#8e6cb0');
        if (u < 0.7) S.dot(d, -d, z, '#ac8cd0', 1, 0);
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
return aroma_candle_jar_iso;
},
function(){
const rubber_bands_iso = (() => {
  // 輪ゴムの箱　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 35, OY = 54, K = 0.795;

  function build(t, S) {
    const yellow = S.ramp('#f0c020'), inside = S.ramp('#9a6410'), white = S.ramp('#f4f0e4');
    const bandM = S.ramp('#d28a26'), bandL = S.ramp('#eeb044');
    const ring = (c, rx, ry, mat, ang, tilt, tube) => {
      const pts = [], ca = Math.cos(ang), sa = Math.sin(ang);
      for (let k = 0; k <= 24; k++) {
        const a = k * Math.PI / 12;
        const u = Math.cos(a) * rx, v = Math.sin(a) * ry;
        pts.push([c[0] + u * ca - v * sa, c[1] + u * sa + v * ca, c[2] + Math.cos(a) * (tilt || 0)]);
      }
      S.chain(pts, tube || 1.15, tube || 1.15, mat, 0.8);
    };
    // 箱と奥のふた
    S.box(-6, -6, 8, 14, 12, 8, yellow, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x + 6) < 12 && Math.abs(y + 6) < 10 ? inside : yellow;
      if (ny > 0.5 && x > -17 && x < 5 && z > 3 && z < 13) {
        for (const cx of [-10, -3]) { const r = Math.hypot((x - cx), (z - 8) * 1.1); if (r < 4.4 && r > 2.6) return bandM; }
        return white;
      }
      return yellow;
    });
    S.xpr(-20, 8, [[-18, 15], [-16.5, 15], [-23, 30], [-25, 30]].map(p => p), yellow);
    ring([-10, -6, 17], 7.5, 7, bandL, 0.2, 1);
    ring([-2, -9, 18], 7, 6.5, bandM, 0.8, -1);
    ring([-4, -3, 17.5], 7.5, 6.5, bandM, -0.4, 1.5);
    // 伸びて弾ける輪ゴム
    if (t < 24) {
      const u = Math.sin(t / 24 * Math.PI / 2), l = 6 + u * 9;
      const c = [5 + l * 0.75, -8 - l * 0.35, 17 + l * 0.5];
      const pts = [];
      for (let k = 0; k <= 24; k++) {
        const a = k * Math.PI / 12, w = Math.max(1.6, 5 - u * 3.4);
        pts.push([c[0] + Math.cos(a) * l * 0.75 + Math.sin(a) * w * 0.4, c[1] - Math.cos(a) * l * 0.35 + Math.sin(a) * w * 0.9, c[2] + Math.cos(a) * l * 0.5]);
      }
      S.chain(pts, 1.1, 1.1, bandL, 0.8);
      S.ball([5 + l * 1.5, -8 - l * 0.7, 17 + l], 2.4, S.ramp('#a8b0c8'));
    } else if (t < 36) {
      const u = (t - 24) / 12;
      const c = [20 - u * 3, -15 - u * 2, 30 - u * u * 18 + Math.sin(u * Math.PI) * 12];
      ring(c, 8 + Math.sin(u * 14) * 2.5, 6 - Math.sin(u * 14) * 2, bandL, u * 5, Math.sin(u * 8) * 3);
      if (u < 0.5) {
        S.line([14, -20, 33], [17, -23, 36], '#d28a26', 9);
        S.line([22, -12, 32], [27, -12, 33], '#d28a26', 9);
        S.line([20, -17, 37], [21, -19, 43], '#d28a26', 9);
      }
    } else {
      const u = (t - 36) / 12;
      const z = 12 + Math.abs(Math.sin(u * Math.PI * 2)) * 11 * (1 - u) + u * 5;
      ring([17 - u * 8, -17 + u * 7, z], 8.5 - u * 2, 7 - u * 1.5, bandL, u * 3, u);
    }
    // こぼれた輪
    ring([13, 4, 1.2], 8, 7, bandM, 0.3, 0);
    ring([17, 11, 1.8], 7, 6, bandL, -0.5, 0);
    ring([0, 14, 1.2], 8.5, 7, bandL, 0.7, 0);
    ring([-13, 13, 1.2], 6.5, 6, bandM, 0.1, 0);
    if (t % 24 < 8) S.spark(-19, 7, 17, t % 24 < 4 ? 2 : 1, '#ffffff');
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
return rubber_bands_iso;
},
function(){
const harbor_fireworks_iso = (() => {
  // 港の花火夜景　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 52, K = 0.693;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N, N = S.N;
    const A = 22;
    const bursts = [
      [[-6, 4, 36], 13, 0, ['#ff5058', '#ff9098', '#c83048']],
      [[2, -12, 40], 11, 16, ['#ffd83c', '#fff0a0', '#f08820']],
      [[4, -2, 27], 9, 32, ['#48e8d0', '#b0fff0', '#3c90f0']]
    ];
    const live = bursts.map(b => { const k = (t - b[2] + N) % N; return k >= 6 && k < 36 ? (k - 6) / 30 : -1; });
    // 夜空の壁（奥の2面）
    const sky = (z, side) => S.flat((side ? ['#151a48', '#1c2258', '#262e6c', '#343e80'] : ['#101440', '#171c4e', '#202860', '#2c3672'])[Math.max(0, Math.min(3, Math.floor((44 - z) / 10)))]);
    S.box(-A - 1, 0, 20, 1, A, 24, sky(0), (x, y, z, nx, ny, nz) => (nz > 0.5 ? S.flat('#47508e') : sky(z, false)));
    S.box(0, -A - 1, 20, A, 1, 24, sky(0), (x, y, z, nx, ny, nz) => (nz > 0.5 ? S.flat('#47508e') : sky(z, true)));
    for (let k = 0; k < 16; k++) {
      if ((t + k * 7) % 24 >= 16) continue;
      const a = -A + 3 + (k * 17) % (A * 2 - 5), z = 20 + (k * 11) % 22;
      const c = k & 1 ? '#ffffff' : '#9ed4ff';
      if (k % 3) S.pt(-A, a, z, c, 1, 1, 1); else S.pt(a, -A, z, c, 1, 1, 1);
    }
    // 海（花火の映り込み）
    S.box(0, 0, -5, A, A, 5, S.ramp('#1c3666'), (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > -2 ? S.ramp('#2a5088') : S.ramp('#1c3666');
      for (let i = 0; i < 3; i++) {
        if (live[i] < 0) continue;
        const b = bursts[i], side = (x - y) - (b[0][0] - b[0][1]), depth = x + y;
        const w = b[1] * (1 - live[i]) - ((depth + 30) % 20) * 0.1;
        if (Math.abs(side + Math.sin(depth * 0.8 + ph * 4) * 2) < w && (Math.floor(depth / 2 + 40) & 1) && depth > -20) return S.flat(b[3][depth < 6 ? 0 : 2]);
      }
      return S.flat(Math.sin(x * 0.7 - y * 0.2 + ph * 3) + Math.sin(y * 0.5 + x * 0.3) > 1.35 ? '#2a5088' : '#12244c');
    });
    // 対岸の街
    const hs = [6, 10, 5, 12, 7, 9, 5];
    hs.forEach((h, i) => {
      const y = -A + 3 + i * 6.2;
      const win = (x2, y2, z, nx, ny) => ((Math.floor(z / 2.5) & 1) && (Math.floor((Math.abs(nx) > 0.5 ? y2 : x2) / 2 + 40) & 1) && (Math.floor(z / 2.5) * 3 + i + (t >> 4)) % 4 && z > 1 ? S.flat('#ffd84e') : S.flat(Math.abs(nx) > 0.5 ? '#231d44' : '#2e2856'));
      S.box(-A + 3, y, h / 2, 3, 2.8, h / 2, S.ramp('#231d44'), win);
      if (i > 0) S.box(y + 1, -A + 3, hs[6 - i] / 2.4, 2.8, 3, hs[6 - i] / 2.4, S.ramp('#231d44'), win);
    });
    // 花火
    bursts.forEach(([c, size, off, col], i) => {
      const k = (t - off + N) % N;
      if (k < 6) {
        for (let j = 0; j < 5; j++) S.dot(c[0], c[1], c[2] - (6 - k) * 4 - j, j ? col[2] : col[0]);
        return;
      }
      const u = live[i];
      if (u < 0) return;
      const r = size * Math.min(1, 0.25 + Math.sqrt(u) * 0.95), fall = u * u * 4;
      for (let n = 0; n < 16; n++) {
        const a = n * Math.PI / 8;
        for (let j = u > 0.55 ? 3 : 0; j < 5; j++) {
          if (u > 0.8 && (j + n) % 2) continue;
          const rr = r * (0.3 + j * 0.175), h = Math.cos(a) * rr * 0.707;
          S.dot(c[0] + h, c[1] - h, c[2] + Math.sin(a) * rr - fall, j === 4 ? col[0] : j > 1 ? col[1] : col[2]);
        }
      }
      if (u < 0.3) S.spark(c[0], c[1], c[2], 2, col[0], '#ffffff');
    });
    // 停泊する船
    const boat = (cx, cy, l, mast, n) => {
      const dz = Math.round(Math.sin(ph * 2 + n) * 0.8);
      S.vpr(dz, 4 + dz, [[cx - l, cy - 4], [cx + l - 4, cy - 4], [cx + l + 2, cy], [cx + l - 4, cy + 4], [cx - l, cy + 4]], S.ramp('#c8ced8'),
        (x, y, z, nx, ny, nz) => (nz > 0.5 ? S.ramp('#8a5c34') : z - dz < 1.5 ? S.ramp('#d8483c') : S.ramp('#c8ced8')));
      S.box(cx - 3, cy, 6 + dz, 3.5, 2.8, 2.5, S.ramp('#646d8c'), (x, y, z, nx, ny, nz) => (ny > 0.5 && z > 5 + dz && z < 7 + dz && (x + 40) % 3 < 1.8 ? S.flat('#ffd84e') : S.ramp('#646d8c')));
      S.line([cx + 3, cy, 4 + dz], [cx + 3, cy, mast + dz], '#e8e0c8', 3);
      S.line([cx + 3, cy, mast + dz], [cx + l + 1, cy, 4 + dz], '#929cb6', 3);
      S.line([cx + 3, cy, mast + dz], [cx - l, cy, 5 + dz], '#929cb6', 3);
      S.line([cx + 3, cy - 3, mast - 4 + dz], [cx + 3, cy + 3, mast - 4 + dz], '#e8e0c8', 3);
      S.dot(cx + 3, cy, mast + 1 + dz, t % 24 < 12 ? '#ff5058' : '#ffffff');
    };
    boat(-3, 8, 10, 24, 0);
    boat(9, -5, 8, 19, 2);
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
return harbor_fireworks_iso;
},
function(){
const referee_cards_iso = (() => {
  // レッドとイエローカード　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 38, OY = 63, K = 0.843;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const skin = S.ramp('#f4c098'), black = S.ramp('#3c3c54'), white = S.ramp('#eceff8'), red = S.ramp('#e02c38'), yellow = S.ramp('#fcc814');
    const steel = S.ramp('#a8b0c8');
    const k = t % 48;
    const ease = a => Math.max(0, Math.min(1, a));
    const up = v => ease(v / 5) * ease((24 - v) / 5);
    const arm = (cx, cy, u, mat, flash) => {
      const hz = 20 + u * 12;
      S.chain([[cx - 3, cy - 3, 0], [cx - 1, cy - 1, 8], [cx, cy - 1, hz - 6]], 6, 4, black);
      S.chain([[cx, cy - 1, hz - 7], [cx, cy - 1, hz - 4]], 4.4, 4.2, white);
      // カード
      S.box(cx, cy, hz + 13, 8, 1.3, 11, mat, (x, y, z, nx, ny) => {
        if (flash >= 0 && ny > 0.5) {
          const d = (x - cx) + (z - hz - 13) * 0.6 - (flash * 3 - 9);
          if (Math.abs(d) < 1.6) return S.flat('#ffffff');
        }
        return mat;
      });
      // 手
      S.ell(cx, cy - 1, hz, 5.5, 4.2, 4.8, skin);
      for (let i = 0; i < 3; i++) S.chain([[cx - 4, cy + 2.2, hz + 2.6 - i * 2.8], [cx + 3, cy + 2.2, hz + 2.6 - i * 2.8]], 1.5, 1.5, skin);
      S.chain([[cx + 5, cy, hz - 1], [cx + 4.5, cy + 2.5, hz + 6]], 2, 1.8, skin);
      if (u >= 1) {
        S.spark(cx + 8, cy - 4, hz + 24, k % 24 < 12 ? 3 : 2, mat === red ? '#ff6470' : '#f0a800', '#ffffff');
        S.line([cx - 10, cy, hz + 24], [cx - 12, cy, hz + 28], mat === red ? '#e02c38' : '#e8a000', 9);
      }
    };
    const fl = (v) => (v >= 5 && v < 12 ? v - 5 : -1);
    arm(-13, 9, up(k), red, fl(k));
    arm(10, -13, up((k + 24) % 48), yellow, fl((k + 24) % 48));
    // 笛とひも
    const sw = Math.sin(ph * 2) * 1.5;
    const c = [8 + sw, 13 - sw, 7];
    S.xf(S.Rax(0, 0, 1, 0), [0, 0, 0]);
    S.box(c[0] + 7, c[1], c[2] + 3, 7, 4, 2.6, steel);
    S.xf(null);
    // 胴（横向きの円筒）
    S.xf(S.Rax(1, 0, 0, Math.PI / 2), c);
    S.cyl(c[0], c[1], c[2] - 4.5, c[2] + 4.5, 7, 7, steel, (x, y, z, nx, ny, nz) => (Math.abs(nz) > 0.5 && Math.hypot(x - c[0], y - c[1]) < 3 ? S.ramp('#3c3c54') : steel));
    S.xf(null);
    S.box(c[0] + 1, c[1], c[2] + 6, 2.6, 2, 1, black);
    const ring = [];
    for (let i = 0; i <= 14; i++) { const a = i * Math.PI / 7; ring.push([c[0] - 6 + Math.cos(a) * 3, c[1], c[2] + 4 + Math.sin(a) * 3]); }
    S.chain(ring, 0.9, 0.9, yellow, 0.7);
    S.path([[-13, 8, 9], [-6, 13, 3], [c[0] - 9, c[1], c[2] + 3]], '#e8ecf8', 4);
    S.path([[10, -10, 9], [6, 2, 2], [c[0] - 7, c[1], c[2] + 2]], '#8c94b0', 4);
    if (k % 24 > 6 && k % 24 < 16) {
      for (let i = 0; i < 3; i++) {
        const d = 16 + (k % 3);
        S.line([c[0] + d, c[1], c[2] + i * 4], [c[0] + d + 3, c[1], c[2] + i * 5], '#646d8c', 9);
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
return referee_cards_iso;
},
function(){
const snow_cornice_iso = (() => {
  // 雪庇の張り出し　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 39, OY = 55, K = 0.805;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const rock = S.ramp('#64587a'), rockD = S.ramp('#4a4064'), snow = S.ramp('#d6e4fa'), snowS = S.ramp('#a8bce4');
    const stripes = (x, y, z) => {
      if (z > 26 + Math.sin(y * 0.5) * 2) return snow;
      const v = y * 0.8 + z * 0.55 + Math.sin(x * 0.4) * 2;
      if ((v + 80) % 13 < 1.6) return rockD;
      if (Math.sin(y * 0.45 + 1) + Math.sin(z * 0.6 + x * 0.3) > 1.55) return snowS;
      return rock;
    };
    // 岩の尾根
    S.ypr(-12, 12, [[-24, 0], [6, 0], [2, 14], [6, 24], [0, 34], [-8, 35], [-18, 20]], rock, stripes);
    S.ypr(-16, -4, [[-4, 0], [12, 0], [6, 10], [-2, 16]], rock, stripes);
    // 雪の尾根と波のようなひさし
    const lip = (x, y, z) => (z < 38 && x > 4 ? snowS : snow);
    S.ypr(-12, 12, [[-20, 22], [-8, 33], [0, 34], [2, 44], [-7, 45], [-15, 37]], snow);
    S.ypr(-12, 12, [[0, 34], [12, 39], [14, 48], [2, 49], [-7, 45]], snow, lip);
    S.ypr(-12, 12, [[12, 39], [21, 35], [26, 39], [23, 47], [14, 48]], snow, lip);
    S.ypr(-11.5, 11.5, [[18, 27], [23, 24], [27, 32], [26, 39], [21, 35]], snow, lip);
    for (const [x, y, h] of [[8, 11, 8], [13, 9, 5], [20, 6, 5], [20, -4, 7]]) S.cyl(x, y, (x > 18 ? 27 : 36) - h, x > 18 ? 29 : 38, 0.2, 1.7, S.ramp('#a8d4f8'));
    S.ell(-6, 4, 45, 8, 7, 3, snow);
    S.ell(4, -4, 47.5, 9, 7, 2.6, snow);
    S.path([[-18, 12.4, 33], [-7, 12.4, 41], [5, 12.4, 43], [15, 12.4, 43], [22, 12.4, 40], [23, 12.4, 33]], '#8ca0d0', 6);
    // 落ちる雪塊
    const k = t % 48;
    if (k >= 10 && k < 38) {
      const u = (k - 10) / 28;
      const c = [25 + u * 6, 12 + u * 3, 28 - u * u * 26];
      S.xf(S.Rax(1, -1, 0.4, u * 4), c);
      S.box(c[0], c[1], c[2], 3.4, 3.4, 2.6, snow);
      S.xf(null);
      if (u > 0.2) { S.dot(c[0] - 3, c[1], c[2] + 8, '#8ca0d0'); S.dot(c[0], c[1] - 2, c[2] + 11, '#a8bce4'); }
    } else {
      const v = k < 10 ? k / 10 : (k - 38) / 10;
      S.ell(24, 10, 34, 2 + v * 3, 2 + v * 3, 1.6 + v * 2.4, snow);
    }
    // 粉雪
    for (let i = 0; i < 36; i++) {
      const u = ((i * 0.137) + t / S.N * (1 + (i % 2))) % 1;
      const y = 12 - (i * 7) % 24;
      const x = -4 + u * 34, z = 50 + (i % 5) * 1.2 + u * 6 - u * u * 18 + Math.sin(ph * 3 + i) * 1.2;
      S.dot(x, y, z, i % 3 ? '#ffffff' : '#8ca0d0');
      if (i % 4 === 0) S.dot(x, y, z, '#a8bce4', -1, 0);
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
return snow_cornice_iso;
},
function(){
const berimbau_iso = (() => {
  // ビリンバウ　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 40, OY = 69, K = 0.875;

  function build(t, S) {
    const k = t % 24;
    const hit = k < 12 ? Math.exp(-k / 4) : 0;
    const wood = S.ramp('#c07c28'), woodD = S.ramp('#80481a'), gourd = S.ramp('#e08c24'), hole = S.ramp('#3a1a10'), skin = S.ramp('#f4c098');
    const red = S.ramp('#d03840'), stone = S.ramp('#8c94b0'), gold = S.ramp('#f0b830');
    const bend = 10 + hit * 3;
    const bow = u => [-u * 0 - Math.sin(u * Math.PI) * bend, 0, u * 66];
    const pts = [];
    for (let i = 0; i <= 16; i++) pts.push(bow(i / 16));
    S.chain(pts, 2.3, 1.7, (u, j) => (j % 8 < 2 ? woodD : wood), 0.9);
    // 弦
    const str = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20, vib = Math.sin(u * Math.PI) * hit * 2.4 * (t & 1 ? 1 : -1);
      str.push([1 + vib, 0, u * 65]);
    }
    S.path(str, '#646d8c', 1);
    S.path(str.map(p => [p[0] + 1, p[1], p[2]]), '#e9eef6', 1);
    for (const [z, x] of [[2, 0], [64, 0]]) {
      S.cyl(x, 0, z - 2, z + 2, 2.8, 2.8, red);
      S.cyl(x, 0, z - 0.6, z + 0.6, 3.1, 3.1, gold);
    }
    // ひょうたん
    const g = [3, 0, 17];
    S.ell(g[0], g[1], g[2], 12 + hit, 12 + hit, 11, gourd, (x, y, z) => {
      const d = [x - g[0], y - g[1], z - g[2]];
      const n = (d[0] * 0.62 + d[1] * 0.75 + d[2] * 0.22) / Math.hypot(d[0], d[1], d[2]);
      if (n > 0.93) return hole;
      if (n > 0.85) return S.ramp('#f4d49c');
      if (Math.abs(z - 26) < 1) return woodD;
      return gourd;
    });
    S.path([[-3, 10, 22], [3, 11, 24], [9, 8, 23]], '#ffe4a0', 5);
    S.path([[-9, 6, 25], [0, 2, 29], [8, -5, 26]], '#a0242c', 6);
    for (const [a, z] of [[1.9, 14], [2.1, 11], [0.1, 12], [0.3, 16]]) {
      const r = 11.6 * Math.sqrt(1 - Math.pow((z - 17) / 11, 2));
      S.pt(g[0] + Math.cos(a) * r, g[1] + Math.sin(a) * r, z, '#7a4210', 2, 2, 5);
    }
    // 小石を持つ手
    const push = k < 4 ? 1.5 : 0;
    S.ell(-6 + push, 2, 34, 4, 3, 4.4, stone);
    S.ell(-9 + push, 6, 33, 4.6, 4, 3.6, skin);
    S.chain([[-11, 8, 31], [-18, 16, 26]], 3.2, 3.8, skin);
    S.chain([[-8 + push, 6, 36], [-5 + push, 3, 38]], 1.8, 1.6, skin);
    // 棒と手
    const sa = k < 12 ? Math.min(1, k / 6) : Math.max(0, Math.min(1, 1 - (k - 16) / 7));
    const tip = [1.5 + sa * 9, 0.5 + sa * 4, 44 - sa * 3];
    const end = [tip[0] + 14 + sa * 2, tip[1] - 3, tip[2] + 10 + sa * 4];
    S.chain([tip, end], 1.3, 1.6, S.ramp('#e0a850'), 0.8);
    const hand = [end[0] - 2, end[1] + 0.5, end[2] - 1.5];
    S.ball(hand, 4, skin);
    S.chain([hand, [hand[0] + 6, hand[1] - 4, hand[2] - 7]], 3, 3.6, skin);
    if (k < 3) S.spark(2, 1, 44, 3 - k, '#f0a800', '#ffffff');
    // 音の輪
    for (let n = 0; n < 2; n++) {
      const u = ((t + n * 12) % 24) / 24, r = 16 + u * 9;
      const c = n ? '#30b0a0' : '#48c8b8';
      for (let a = -0.8; a <= 0.8; a += 0.07) {
        if (u > 0.65 && Math.round(a * 14) & 1) continue;
        const h = Math.cos(a) * r * 0.75;
        S.dot(3 + h, -h, 17 + Math.sin(a) * r, c);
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
return berimbau_iso;
},
function(){
const penguin_slide_toy_iso = (() => {
  // ペンギンの坂すべり玩具　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, OX = 41, OY = 58, K = 0.753;

  function build(t, S) {
    const ph = t * Math.PI * 2 / S.N;
    const blue = S.ramp('#3870d0'), steel = S.ramp('#a8b0c8'), yellow = S.ramp('#f4c020'), red = S.ramp('#e04048');
    const black = S.ramp('#3c3854'), white = S.ramp('#eceff8'), orange = S.ramp('#f88c1c');
    S.vpr(0, 4, [[-24, -18], [-18, -24], [18, -24], [24, -18], [24, 18], [18, 24], [-18, 24], [-24, 18]], blue);
    // 階段（手前左から奥へのぼる）
    for (let i = 0; i < 7; i++) {
      const h = 4 + (i + 1) * 4.2;
      S.box(-15, 17 - i * 4.6, (h + 4) / 2, 6, 2.3, (h - 4) / 2, yellow, (x, y, z, nx, ny, nz) => (nz > 0.5 ? yellow : z > h - 2 ? yellow : S.ramp('#c88c14')));
    }
    S.box(-15, -16, 18, 7, 6, 15.4, steel);
    S.box(-15, -16, 34.5, 8, 7, 1.2, yellow);
    S.line([-21, -20, 34], [-21, -20, 48], '#646d8c', 3);
    S.ypr(-20.5, -19.5, [[-21, 42], [-12, 45], [-21, 49]], S.ramp(t % 12 < 6 ? '#30b8a8' : '#48d0c0'));
    // 滑り台
    const way = [[-9, -16, 33], [5, -17, 28], [16, -10, 23], [15, 2, 18], [5, 5, 15], [3, 13, 11], [10, 18, 8], [2, 20, 6], [-9, 21, 5]];
    const cr = (i, u) => {
      const a = way[Math.max(0, i - 1)], b = way[i], c = way[i + 1], d = way[Math.min(way.length - 1, i + 2)];
      return [0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u));
    };
    const track = [];
    for (let i = 0; i < way.length - 1; i++) for (let u = 0; u < 4; u++) track.push(cr(i, u / 4));
    track.push(way[way.length - 1]);
    for (const i of [1, 2, 3, 5]) S.cyl(way[i][0], way[i][1], 3, way[i][2] - 1, 1.6, 1.6, steel);
    S.chain(track.map(p => [p[0], p[1], p[2] - 1]), 3.4, 3.4, red, 1.2);
    S.path(track.map(p => [p[0], p[1], p[2] + 2.6]), '#ff9c94', 3);
    // ペンギン
    const penguin = (p, face, lean) => {
      const c = Math.cos(face), sn = Math.sin(face);
      const at = (f, side, z) => [p[0] + c * f - sn * side, p[1] + sn * f + c * side, p[2] + z];
      S.xf(S.Rax(-sn, c, 0, lean), p);
      S.ball(at(0, 0, 5.4), 5.2, black);
      S.ball(at(0.5, 0, 11.4), 4.6, black);
      S.ell(...at(2.5, 0, 5), 3.4, 3.4, 4.3, white);
      for (const m of [-1, 1]) S.ball(at(2.9, m * 1.5, 11.8), 2.4, white);
      for (const m of [-1, 1]) {
        S.chain([at(-0.5, m * 4, 7), at(-1, m * 5.4, 3)], 1.5, 1, black, 0.8);
        S.ball(at(1.5, m * 2, 0.8), 1.7, orange);
        const e = at(5.2, m * 1.7, 13);
        S.pt(e[0], e[1], e[2], '#ffffff', 2, 2, 4);
        S.pt(e[0] + c * 0.6, e[1] + sn * 0.6, e[2], '#251728', 1, 1, 5);
      }
      S.chain([at(4.6, 0, 10.6), at(8, 0, 10.2)], 1.8, 0.9, orange, 0.7);
      S.xf(null);
    };
    for (let n = 0; n < 3; n++) {
      const u = (t / S.N + n / 3) % 1;
      if (u < 0.42) {
        const v = u / 0.42 * 7.99, i = Math.floor(v), q = v - i;
        const h = 4 + i * 4.2 + Math.min(1, q * 2) * 4.2;
        const y = 21 - Math.min(7, v) * 4.6 - (v > 7 ? (v - 7) * 3 : 0);
        penguin([-15, i >= 7 ? -13 : y, Math.min(35.5, h + (q < 0.5 ? Math.sin(q * 2 * Math.PI) * 1.6 : 0))], -Math.PI / 2 + 1.15 + Math.sin(v * Math.PI) * 0.25, 0);
      } else {
        const v = (u - 0.42) / 0.58 * (track.length - 1), i = Math.min(track.length - 2, Math.floor(v)), q = v - i;
        const a = track[i], b = track[i + 1];
        const p = [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * q);
        p[2] += 1.5;
        penguin(p, Math.atan2(b[1] - a[1], b[0] - a[0]), -0.25);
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
return penguin_slide_toy_iso;
}
]);
