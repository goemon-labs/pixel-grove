window.pixelBatch("5901-iso",[
function(){
const egg_spoon_race_iso = (() => {
  // スプーン卵運び競走　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"hair":"#9c5630","skin":"#ffc291","shirt":"#eef0f6","pants":"#2a52a0","red":"#d02432","gold":"#ffcb3d","silver":"#a9b4cc","egg":"#f3e6cf","blue":"#3d86d6","dust":"#d8cbc6","ink":"#251728"},
  draw: function draw(f, t) {
  const { C, S, ease, Rz, Ry, one } = t;
  const run = f * Math.PI / 6 + 1.25, bob = Math.abs(Math.sin(run)) * 1.6;
  const tip = ease(f, 14, 22) - ease(f, 27, 34), save = ease(f, 19, 25) - ease(f, 30, 38);
  const sw = Math.sin(run);
  const leg = (y, a) => {
    const hip = [0, y, 15 + bob];
    const knee = [Math.sin(a) * 7, y, 15 + bob - Math.cos(a) * 6];
    const b = a - 0.7 - 0.5 * Math.max(0, Math.cos(a));
    const foot = [knee[0] + Math.sin(b) * 7, y, Math.max(2.5, knee[2] - Math.cos(b) * 7)];
    S.rod(hip, knee, 2.7, 2.3, C.pants);
    S.rod(knee, foot, 2.1, 1.9, C.skin);
    S.ell(foot[0] + 1.6, y, foot[2], 3.8, 2.6, 2.3, C.red);
  };
  leg(-4, -sw * 0.8);
  leg(4, sw * 0.8);
  S.cyl(0, 0, 13 + bob, 18 + bob, 6.4, 6.4, C.pants);
  S.cyl(0.4, 0, 18 + bob, 27 + bob, 6.6, 5.2, C.shirt);
  S.box(6.2, 1.5, 22 + bob, 0.8, 2.6, 2.6, C.gold);
  S.rod([0, -6, 25 + bob], [-7 - sw * 3, -8, 19 + bob], 2, 1.7, C.skin);
  // 頭
  S.xf(Rz(0.5), [1, 0, 38 + bob]);
  S.ell(1, 0, 38 + bob, 10, 10, 10, C.skin);
  S.ell(0.4, 0, 39.2 + bob, 11, 11, 10.6, C.hair, (x, y, z) => (x > 4.5 && z < 43.5 + bob + Math.abs(Math.sin(y * 0.8)) * 1.6) || (z < 34 + bob && x > -3) ? null : C.hair);
  S.ell(0.4, 0, 39.2 + bob, 11.3, 11.3, 10.9, C.red, (x, y, z) => z > 42.6 + bob && z < 45.4 + bob ? C.red : null);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) S.dot(11, s * 3.6, 38.6 + bob - k, C.ink[0], 5);
    S.dot(11, s * 3.6 + 0.8, 38.6 + bob, t.WHITE, 6);
    S.dot(10.4, s * 6, 34 + bob, C.red[3], 4);
  }
  if (tip > 0.3) S.ell(10.6, 0, 33 + bob, 1.2, 1.6, 1.8, one(C.red[0]));
  else S.line([10.8, -1.6, 33.4 + bob], [10.8, 1.6, 33.4 + bob], C.red[0], 5);
  S.xf(null);
  S.rod([-9, -1, 41 + bob], [-15, -2, 39 + bob + sw * 3], 1.7, 1, C.red);
  // 匙と卵
  const hx = 27 + save * 4, hz = 23 + bob - save * 2.4;
  S.rod([1, 6, 25 + bob], [11, 8, 20 + bob], 2.4, 2, C.shirt);
  S.rod([11, 8, 20 + bob], [hx - 14, 5, hz - 1.6], 1.9, 1.7, C.skin);
  S.ell(hx - 14, 5, hz - 1.6, 2.6, 2.6, 2.6, C.skin);
  S.rod([hx - 16, 5, hz - 2.4], [hx - 4, 4, hz], 1.1, 1.1, C.silver);
  S.ell(hx + 1, 4, hz, 6.6, 5.4, 2, C.silver);
  S.ell(hx + 1, 4, hz + 1.3, 4.8, 3.8, 0.8, one(C.silver[1]));
  const ex = hx + 1 + tip * 5 + (f > 12 && f < 36 ? Math.sin(f * 1.9) * 0.8 : 0), ez = hz + 6.6 - tip * 1.2;
  S.xf(Ry(tip * 0.9), [ex, 4, ez]);
  S.ell(ex, 4, ez, 4.6, 4.6, 5.8, C.egg);
  S.xf(null);
  if (tip > 0.25) {
    S.line([ex + 4, 4, ez + 7], [ex + 7, 4, ez + 9], C.blue[2], 20);
    S.line([ex - 2, 4, ez + 8], [ex - 3, 4, ez + 11], C.blue[2], 20);
    S.ell(9, -8, 48 + bob, 2, 2, 2.8, C.blue);
  }
  const d = (f * 2) % 8;
  S.fxAt(-13 - d, 4, 24, C.silver[3], 3, 1);
  S.fxAt(-12 - (d + 4) % 8, 4, 10, C.silver[3], 3, 1);
  if (f % 12 < 6) S.ell(-13, 2, 3, 2.6, 2.6, 2, C.dust);
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 30, 68, 1.062);
})();
return egg_spoon_race_iso;
},
function(){
const recliner_sofa_iso = (() => {
  // 足乗せ付きリクライニング椅子　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"body":"#9c5630","light":"#c67c42","dark":"#733828","foot":"#4a2418","metal":"#939db5","red":"#d02432","blue":"#3d86d6","gold":"#ffcb3d"},
  draw: function draw(f, t) {
  const { C, S, ease, Ry } = t;
  const o = ease(f, 8, 18) - ease(f, 32, 43);
  for (const x of [-12, 9]) for (const y of [-11, 11]) S.box(x, y, 1.6, 2.2, 2.2, 1.8, C.foot);
  S.box(-1, 0, 8, 13, 11, 5, C.dark);
  // 背もたれ
  S.xf(Ry(-0.6 * o), [-10, 0, 13]);
  S.box(-11.5, 0, 24, 4, 10.6, 12, C.body, (x, y, z, nx) => nx > 0.5 && (Math.abs(z - 27) < 0.6 || Math.abs(y) < 0.6 && z < 27) ? C.dark : C.body);
  S.ell(-10.4, 0, 35.5, 5.2, 10.6, 5.6, C.light);
  S.ell(-8.6, 0, 22, 3.4, 8.6, 6.5, C.light);
  S.xf(null);
  // 座面
  S.box(2, 0, 14.4, 11, 8.4, 2.4, C.body);
  S.ell(3, 0, 16, 10.5, 8.6, 3, C.light);
  // 足置き
  const a = o * 1.45;
  if (o > 0.2) {
    for (const y of [-5, 5]) S.rod([11, y, 9], [13 + Math.sin(a) * 6, y, 13 - Math.cos(a) * 6], 0.9, 0.9, C.metal);
  }
  S.xf(Ry(-a), [13, 0, 13]);
  S.box(14.6, 0, 6.8, 2, 8, 6.4, C.body);
  S.ell(16.2, 0, 6.8, 2, 7.4, 5.6, C.light);
  S.xf(null);
  // 肘掛け
  for (const y of [-11.6, 11.6]) {
    S.box(0, y, 13.5, 13, 3, 8, C.body, (x, yy, z, nx, ny) => ny > 0.5 && Math.abs(z - 9) < 0.6 ? C.dark : C.body);
    S.rod([-10, y, 22.4], [12, y, 22.4], 4, 4, C.light);
    S.ell(16.2, y, 22.4, 1.2, 2, 2, C.dark);
  }
  // レバー
  const la = -0.5 + o * 1.3;
  const tip = [3 + Math.sin(la) * 9, 17, 14 + Math.cos(la) * 9];
  S.ell(3, 15, 14, 2.4, 1.8, 2.4, C.metal);
  S.rod([3, 16.4, 14], tip, 1.1, 1, C.metal);
  S.ell(tip[0], tip[1], tip[2], 2.6, 2.6, 2.6, C.red);
  if (f > 8 && f < 15) S.spark(3, 17, 27, 2, C.gold[2]);
  if (f > 19 && f < 32) {
    const z = 44 + (f - 19) % 6, p = S.P(4, -4, z), c = C.blue[2];
    S.fxLine(p[0], p[1], p[0] + 4, p[1], c); S.fxLine(p[0] + 4, p[1], p[0], p[1] + 4, c); S.fxLine(p[0], p[1] + 4, p[0] + 4, p[1] + 4, c);
  }
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 42, 59, 0.932);
})();
return recliner_sofa_iso;
},
function(){
const cheese_foam_tea_iso = (() => {
  // 塩チーズ泡のお茶　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"glass":"#bfe0f2","tea":"#d98a1e","deep":"#a8581c","ice":"#f5bb4a","foam":"#fbe9a8","cream":"#fff3cc","red":"#d02432","white":"#f4f2f8","drop":"#72bdf2","mat":"#733828"},
  draw: function draw(f, t) {
  const { C, S } = t;
  const ph = f * Math.PI * 2 / 48, sink = 1.6 * Math.sin(ph);
  S.cyl(0, 0, -5, -2, 18, 18, C.mat);
  S.cyl(0, 0, -2, 1, 12, 12.6, C.glass);
  const foamB = 26 + sink;
  const drips = [[0.2, 0, 8], [0.75, 16, 11], [1.35, 30, 9], [1.95, 8, 7], [2.5, 38, 8], [-0.5, 22, 6]];
  S.cyl(0, 0, 1, 37, 12.6, 15, C.tea, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return C.foam;
    const q = Math.atan2(y, x);
    if (Math.abs(q - 1.9) < 0.09 && z < 34) return C.white;
    if (Math.abs(q - 0.25) < 0.05 && z < 30) return C.glass;
    if (z > 33.5) return C.glass;
    if (z > foamB) return z < foamB + 2.5 ? C.foam : C.cream;
    for (const [a, off, ln] of drips) {
      const k = (f + off) % 48, l = ln * (k < 36 ? k / 36 : (48 - k) / 12);
      if (Math.abs(q - a) < 0.11 && z > foamB - l) return C.foam;
    }
    for (const [a, h, off] of [[1.25, 14, 1], [0.35, 8, 3], [2.2, 9, 5]]) {
      const zz = h + Math.sin(ph + off) * 1.2, u = (q - a) * 14 + (z - zz) * 0.3, v = z - zz - (q - a) * 4;
      if (Math.abs(u) < 4.2 && Math.abs(v) < 4) return v > 2.6 || u < -2.8 ? C.cream : C.ice;
    }
    return z < 7 ? C.deep : C.tea;
  });
  // ストロー
  S.rod([-2, -5, 34], [2, -13, 55], 1.9, 1.9, C.white, (x, y, z) => (((z % 6) + 6) % 6 < 3 ? C.red : C.white));
  // 泡の盛り上がり
  const fz = 36 + sink * 0.5;
  S.ell(0, 0, fz, 13.6, 13.6, 3.6, C.cream);
  S.ell(-3, 2, fz + 2, 7, 7, 3, C.cream);
  S.ell(4, -1, fz + 2, 6, 6, 3.4, C.foam);
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI / 18;
    S.dot(Math.cos(a) * 15, Math.sin(a) * 15, 37, C.glass[i % 36 < 18 ? 4 : 3], 3);
  }
  const salt = [[6, 5], [-2, 9], [2, -4], [9, -2], [-7, 1], [10, 6], [-6, -6]];
  salt.forEach(([x, y], n) => {
    const k = (f + n * 7) % 24, z = fz + 5;
    S.dot(x, y, z - 0.5, C.white[3], 8);
    S.dot(x + 1, y, z - 0.5, C.glass[1], 8);
    if (k < 8) S.spark(x, y, z, k < 3 || k > 5 ? 1 : 3, C.drop[2]);
  });
  const d = (f % 48) / 48;
  S.ell(5, 14.2, 30 - d * 24, 1.5, 1.5, 2.2, C.drop);
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 40, 59, 0.831);
})();
return cheese_foam_tea_iso;
},
function(){
const whirligig_iso = (() => {
  // 風で働く木の風車人形　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"wood":"#c67c42","dark":"#733828","light":"#e8ab68","red":"#d02432","white":"#f3e9da","blue":"#2a52a0","skin":"#ffc291","green":"#379a52","metal":"#aeb8d0","gold":"#cf8d1e","wind":"#c3ccdc"},
  draw: function draw(f, t) {
  const { C, S, Ry, Rz } = t;
  const u = f / 48, sway = Math.sin(u * Math.PI * 4);
  S.zpr(0, 4, [[-11, -9], [11, -9], [11, 9], [-11, 9]], C.dark);
  S.box(0, 0, 5.5, 8, 6.5, 1.8, C.wood);
  S.box(0, 0, 15, 3, 3, 9, C.wood);
  S.box(0, 0, 25, 25, 6, 2, C.light, (x, y, z, nx, ny, nz) => nz > 0.5 && ((x + 100) % 8) < 1 ? C.wood : C.light);
  // 風見の尾
  S.xf(Rz(sway * 0.45), [-24, 0, 24]);
  S.rod([-25, 0, 25], [-31, 0, 25], 1.2, 1.2, C.dark);
  S.ypr(-1, 1, [[-29, 25], [-40, 34], [-37, 25], [-40, 16]], C.red);
  S.ypr(-1.2, 1.2, [[-29, 24.4], [-37, 24.4], [-37, 25.8], [-29, 25.8]], C.white);
  S.xf(null);
  // 羽根
  const hub = [-19, 5, 50];
  S.rod([-19, 0, 26], [-19, 0, 50], 2, 1.7, C.dark);
  S.rod([-19, 0, 50], hub, 1.6, 1.6, C.dark);
  const rot = u * Math.PI * 4;
  for (let k = 0; k < 4; k++) {
    S.xf(Ry(rot + k * Math.PI / 2 + 0.4), hub);
    S.box(-15, 5.6, 50, 4, 0.9, 0.9, C.dark);
    S.ypr(5, 6.6, [[-14, 49], [-5, 46], [-5, 56], [-11, 53]], k % 2 ? C.red : C.white);
    S.xf(null);
  }
  S.ell(hub[0], 7.4, hub[2], 3.4, 2, 3.4, C.gold);
  // 木こり（12コマで一振り）
  const c = f % 12;
  const sw = c < 6 ? -1.05 - 0.15 * Math.sin(c / 6 * Math.PI) : c < 8 ? -0.5 + (c - 6) * 0.9 : c < 10 ? 0.55 : 0.55 - (c - 9) * 0.55;
  const lean = sw > 0 ? 2 : 0;
  for (const y of [-2.6, 2.6]) {
    S.rod([1 + lean, y, 36], [3, y, 29], 2.1, 1.9, C.blue);
    S.ell(4, y, 28.2, 3, 2.2, 1.6, C.dark);
  }
  S.cyl(1 + lean, 0, 34, 45, 4.8, 4.2, C.red, (x, y, z) => (Math.floor(z / 2.5) + Math.floor((x + y) / 3)) % 3 === 0 ? C.dark : C.red);
  S.ell(2 + lean, 0, 50, 5.6, 5.6, 5.6, C.skin);
  S.ell(5.6 + lean, 0, 46.4, 3, 4, 3.4, C.dark);
  S.cyl(2 + lean, 0, 53, 59, 6.6, 0.8, C.green);
  for (const y of [-1.4, 3]) { S.dot(7.4 + lean, y, 51, t.ramp('#251728')[0], 4); S.dot(7.4 + lean, y, 50, t.ramp('#251728')[0], 4); }
  const sh = [2 + lean, 5, 43];
  const hand = [sh[0] + Math.cos(sw) * 8, 4, sh[2] - Math.sin(sw) * 8];
  const tip = [sh[0] + Math.cos(sw) * 15, 2, sh[2] - Math.sin(sw) * 15];
  S.rod([sh[0] - 2, 3, sh[2] - 1], tip, 1.1, 1.1, C.light);
  S.xf(Ry(sw), tip);
  S.ypr(0, 3.4, [[tip[0] - 2.4, tip[2] + 1], [tip[0] + 2.4, tip[2] + 1], [tip[0] + 4, tip[2] - 7], [tip[0] - 4, tip[2] - 6]], C.metal);
  S.xf(null);
  S.rod(sh, hand, 2.3, 1.9, C.red);
  S.ell(hand[0], hand[1], hand[2], 2.2, 2.2, 2.2, C.skin);
  // 丸太
  S.cyl(19, 1, 27, 36, 4.8, 4.8, C.dark, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return C.dark;
    const r = Math.hypot(x - 19, y - 1);
    return r > 3.6 ? C.wood : r > 1.4 && r < 2.6 ? C.wood : C.light;
  });
  if (c >= 8 && c < 11) {
    const d = c - 7;
    for (const [x, y, z] of [[19 - d * 2, 2, 40 + d * 3], [20 + d * 2, -3, 39 + d * 4], [22 + d * 2, 4, 37 + d * 2]]) S.fxAt(x, y, z, C.light[2], 2, 2);
    S.spark(19, 2, 38, 5 - d, C.gold[3]);
  }
  const d = (f * 2) % 12;
  S.fxLine(...S.P(-2 + d, 14, 18).slice(0, 2), ...S.P(5 + d, 14, 18).slice(0, 2), C.wind[2]);
  S.fxLine(...S.P(4 + (d + 6) % 12, 14, 11).slice(0, 2), ...S.P(9 + (d + 6) % 12, 14, 11).slice(0, 2), C.wind[3]);
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 45, 66, 0.802);
})();
return whirligig_iso;
},
function(){
const uneven_bars_iso = (() => {
  // 段違い平行棒の回転　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"steel":"#939db5","bar":"#e8ab68","mat":"#3d86d6","edge":"#2a52a0","skin":"#ffc291","suit":"#df5c8c","trim":"#ffcb3d","hair":"#733828","white":"#f3f1fa","powder":"#dfe6f2","ink":"#251728"},
  draw: function draw(f, t) {
  const { C, S, ease } = t;
  const HX = 28, HY = 31, LX = 47, LY = 44, A0 = -1.75;
  const W = (px, py, y) => [(px - 37) * 1.0, y || 0, 62 - py];
  S.box(0, 0, -1, 24, 13, 2.6, C.mat, (x, y, z, nx, ny, nz) => nz > 0.5 && (Math.abs(x) % 14 < 1) ? C.edge : C.mat);
  for (const [bx, by] of [[HX, HY], [LX, LY]]) {
    for (const y of [-10, 10]) {
      const top = W(bx, by, y);
      S.rod(top, [top[0], y, 2], 1.1, 1.1, C.steel);
      S.cyl(top[0], y, 1, 3, 2.8, 2.2, C.edge);
      S.ell(top[0], y, top[2], 2.2, 2.2, 2.2, C.trim);
    }
    S.rod(W(bx, by, -10), W(bx, by, 10), 1.2, 1.2, C.bar);
  }
  let gx, gy, a, bend = 0;
  if (f < 24) {
    gx = HX; gy = HY;
    a = A0 + Math.PI * 2 * ease(f, 0, 26);
    bend = 0.25 * Math.sin(a);
  } else if (f < 34) {
    const k = (f - 24) / 10, a0 = A0 + Math.PI * 2 * ease(24, 0, 26);
    gx = HX + (LX - HX) * k; gy = HY + (LY - HY) * k - 14 * Math.sin(k * Math.PI);
    a = a0 + (Math.PI * 2 + 2.35 - a0) * k;
    bend = 1.8 * Math.sin(k * Math.PI);
  } else if (f < 38) {
    gx = LX; gy = LY;
    a = 2.35 + 0.45 * ease(f, 34, 38);
  } else {
    const k = (f - 38) / 10;
    gx = LX + (HX - LX) * k; gy = LY + (HY - LY) * k - 12 * Math.sin(k * Math.PI);
    a = 2.8 + (A0 + Math.PI * 2 - 2.8) * k;
    bend = -0.6 * Math.sin(k * Math.PI);
  }
  const dir = (r, q) => [r * Math.sin(q), r * Math.cos(q)];
  const sh = dir(6, a), hp = dir(15, a), kn = dir(6, a + bend), ft = dir(11.5, a + bend * 1.2);
  const Sx = gx + sh[0], Sy = gy + sh[1], Px = gx + hp[0], Py = gy + hp[1];
  const Kx = Px + kn[0], Ky = Py + kn[1], Ex = Px + ft[0], Ey = Py + ft[1];
  for (const y of [-2, 2]) {
    S.rod(W(Px, Py, y), W(Kx, Ky, y), 2.5, 2, C.skin);
    S.rod(W(Kx, Ky, y), W(Ex, Ey, y), 2, 1.5, C.skin);
    const e = W(Ex, Ey, y);
    S.ell(e[0], y, e[2], 1.9, 1.9, 1.9, C.white);
  }
  S.rod(W(Sx, Sy), W((Sx + Px) / 2, (Sy + Py) / 2), 4.2, 4, C.suit);
  S.rod(W((Sx + Px) / 2, (Sy + Py) / 2), W(Px, Py), 4, 3.6, C.suit);
  const m = W((Sx + Px) / 2, (Sy + Py) / 2);
  S.ell(m[0], 0, m[2], 4.4, 4.5, 2, C.trim);
  const up = dir(1, a + Math.PI / 2);
  const h = W(Sx + up[0] * 5.6, Sy + up[1] * 5.6);
  S.ell(h[0], 0, h[2], 5.2, 5.2, 5.2, C.skin);
  S.ell(h[0] - 0.8, -0.8, h[2] + 1, 5.6, 5.6, 5.2, C.hair, (x, y, z) => x + y > h[0] - 0.6 && z < h[2] + 2.6 ? null : C.hair);
  S.ell(h[0] - 4.6, -3, h[2] + 2, 2.6, 2.6, 2.6, C.hair);
  S.dot(h[0] + 3.4, 4, h[2] + 0.4, C.ink[0], 4);
  S.dot(h[0] + 5, 1.4, h[2] + 0.4, C.ink[0], 4);
  for (const y of [-4, 4]) {
    S.rod(W(gx, gy, y), W(Sx, Sy, y), 1.4, 1.7, C.skin);
    const g = W(gx, gy, y);
    S.ell(g[0], y, g[2], 2, 2, 2, C.white);
  }
  const puff = (x, y, k) => {
    if (k < 0 || k > 8) return;
    const p = S.P(...W(x, y));
    for (let n = 0; n < 9; n++) {
      const q = n * 0.7, r = 3 + k * (0.8 + (n % 3) * 0.35), s = k < 3 ? 2 : 1;
      S.fx(p[0] + Math.cos(q) * r, p[1] + Math.sin(q) * r * 0.7 + k * 0.4, C.powder[n % 2 ? 2 : 1], s, s);
    }
  };
  puff(HX, HY, f - 24); puff(LX, LY, f - 34); puff(HX, HY, f < 8 ? f : -1);
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 41, 58, 0.734);
})();
return uneven_bars_iso;
},
function(){
const princess_cake_iso = (() => {
  // 緑の丸いプリンセスケーキ　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"green":"#8ccc58","leaf":"#379a52","cream":"#fff3e0","jam":"#d02432","sponge":"#f2c277","pink":"#ff8ab0","rose":"#df5c8c","plate":"#dfe6f4","blue":"#8fa8d8","gold":"#ffcb3d"},
  draw: function draw(f, t) {
  const { C, S, ease, Rz } = t;
  const o = ease(f, 8, 18) - ease(f, 34, 44);
  S.cyl(3, 3, -4, -2, 24, 29, C.blue);
  S.cyl(3, 3, -2, 0, 29, 30, C.plate, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(Math.hypot(x - 3, y - 3) - 26) < 0.7 ? C.blue : C.plate);
  const R = 21, H = 22, cut = 6;
  const skin = (x, y, z, nx, ny, nz, isCut) => {
    if (!isCut) return C.green;
    const q = (x / R) * (x / R) + (y / R) * (y / R) + (z / H) * (z / H);
    if (q > 0.86) return C.green;
    if (z > 13) return C.cream;
    if (z > 10.5) return C.jam;
    if (z > 7.5) return C.sponge;
    if (z > 5.5) return C.cream;
    if (z > 3.5) return C.jam;
    return C.sponge;
  };
  S.ell(0, 0, 0, R, R, H, C.green, skin, [1, 0, 0, cut, 0, 0, -1, 0]);
  // 切り分ける側は回り込みながら手前へ出て断面を見せる
  S.xf(Rz(-o * Math.PI / 2), [13, 0, 0], [o * 4, o * 17, 0]);
  S.ell(0, 0, 0, R, R, H, C.green, skin, [-1, 0, 0, -cut - 0.01, 0, 0, -1, 0]);
  S.xf(null);
  // 薔薇と葉
  S.ell(-10, 2, 21, 7, 4, 1.6, C.leaf);
  S.ell(-2, -8, 20.5, 4, 7, 1.6, C.leaf);
  S.ell(-3, 0, 24, 6.4, 6.4, 3.6, C.rose);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + 0.3;
    S.ell(-3 + Math.cos(a) * 4.2, Math.sin(a) * 4.2, 24.6, 3, 3, 2.6, C.pink);
  }
  S.ell(-3, 0, 27.4, 3, 3, 2.2, C.rose);
  S.ell(-3.4, 0.6, 29, 1.6, 1.6, 1.2, C.pink);
  for (let i = 0; i < 9; i++) {
    const a = 0.55 + i * 0.52;
    const x = Math.cos(a) * 21, y = Math.sin(a) * 21;
    if (x > cut - 2) continue;
    S.ell(x, y, 1.6, 2.8, 2.8, 2.4, C.cream);
    S.ell(x, y, 3.8, 1.4, 1.4, 1.4, C.cream);
  }
  for (const [x, y] of [[-6, 12], [-14, 6], [2, 14], [-12, -8]]) S.dot(x, y, H * Math.sqrt(1 - (x * x + y * y) / (R * R)), C.green[4], 3);
  const k = f % 24;
  if (k < 8) S.spark(-14, 8, 24, k < 4 ? 2 : 1, C.gold[3]);
  if (o > 0.9) S.spark(12, -12, 24, f % 4 < 2 ? 3 : 2, C.gold[2]);
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 40, 41, 0.78);
})();
return princess_cake_iso;
},
function(){
const detection_eye_iso = (() => {
  // 発見される度合いの目　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"base":"#636b85","dark":"#3b3f55","face":"#453049","gold":"#ffcb3d","orange":"#ff8a1e","red":"#e0303c","pink":"#ff7a62","white":"#f6f1ee","lid":"#c3ccdc","ink":"#251728"},
  draw: function draw(f, t) {
  const { C, S, ease, Rx, one } = t;
  const p = ease(f, 4, 30) - ease(f, 43, 47);
  const full = f >= 30 && f < 43;
  const sx = full ? (f % 2 ? 0.7 : -0.7) : 0;
  const open = ease(f, 6, 30) - ease(f, 42, 47);
  // 局所座標：x=右、y=下、z=手前
  S.xf(Rx(-Math.PI / 2), [0, 0, 0], [sx, 0, 30]);
  S.cyl(0, 0, -6, 3, 28, 28, C.base, (x, y, z, nx, ny, nz) => {
    const d = Math.hypot(x, y);
    if (nz < 0.5) return C.base;
    if (d < 20) return null;
    let a = (Math.atan2(y, x) + Math.PI / 2) / (Math.PI * 2);
    if (a < 0) a += 1;
    const seg = (a * 8 + 0.5) % 1;
    if (seg < 0.07 || d > 26.6 || d < 21.2) return C.dark;
    if (a <= p && p > 0.02) {
      if (full && f % 4 < 2) return one(C.pink[2]);
      return one((p < 0.4 ? C.gold : p < 0.7 ? C.orange : C.red)[2]);
    }
    return C.lid;
  });
  S.cyl(0, 0, -5, 0, 20.5, 20.5, C.face);
  const h = 11.5 * open;
  if (h < 1.5) {
    for (let x = -14; x < 14; x += 2) {
      const y = v => 4 * (1 - v * v / 196);
      S.rod([x, y(x), 1], [x + 2, y(x + 2), 1], 1.5, 1.5, C.lid);
    }
    for (const x of [-10, -4, 4, 10]) S.rod([x, 5, 1], [x * 1.3, 11, 1], 1, 0.8, C.lid);
  } else {
    S.ell(0, 0, -1, 17, h, 5, C.white, (x, y) => {
      const r = Math.hypot(x, y);
      if (Math.abs(y) > h * (1 - (x / 17) * (x / 17) * 0.8) - 1) return C.lid;
      if (r < 8.4) {
        if (full) return one((r < 3 ? t.ramp('#ffffff') : r < 5.6 ? C.gold : C.red)[r < 3 ? 2 : 3]);
        const iris = p > 0.7 ? C.red : p > 0.4 ? C.orange : C.gold;
        if (r < 3.4) return one(C.ink[2]);
        return r < 6 ? one(iris[2]) : one(iris[1]);
      }
      return one(C.white[y < -h + 3 ? 1 : 2]);
    });
    for (let x = -16; x < 16; x += 2) {
      const e = v => h * Math.max(0, 1 - (v / 17) * (v / 17));
      S.rod([x, -e(x) - 0.5, 2], [x + 2, -e(x + 2) - 0.5, 2], 1.3, 1.3, C.lid);
      S.rod([x, e(x) * 0.95, 2], [x + 2, e(x + 2) * 0.95, 2], 0.9, 0.9, C.base);
    }
    if (!full && h > 5) { S.dot(-3, -3, 5, t.WHITE, 6); S.dot(-2, -3, 5, t.WHITE, 6); }
  }
  if (full) {
    S.spark(-3, -3, 7, f % 4 < 2 ? 5 : 3, C.gold[2]);
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4, r = 31 + (f % 2), c = f % 4 < 2 ? C.red : C.orange;
      S.rod([Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(a) * (r + 6), Math.sin(a) * (r + 6), 0], 1.6, 0.8, c);
    }
  }
  S.xf(null);
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 39, 65, 0.812);
})();
return detection_eye_iso;
},
function(){
const monk_spade_iso = (() => {
  // 武僧の月牙鏟　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"wood":"#9c5630","light":"#c67c42","steel":"#939db5","edge":"#dfe6f4","gold":"#ffb82e","red":"#c4202e","trail":"#9ccff2"},
  draw: function draw(f, t) {
  const { C, S, ease, Rx, Rz, mul } = t;
  const spin = Math.PI * 2 * ease(f, 14, 38);
  const a = -1.42 + spin;
  const jing = f < 14 || f >= 38 ? Math.sin(f * Math.PI / 3) * 2 : 0;
  const M = mul(Rx(-Math.PI / 2), Rz(a));
  S.xf(M, [0, 0, 0], [0, 0, 34]);
  S.rod([-24, 0, 0], [22, 0, 0], 2.6, 2.6, C.wood);
  S.rod([-7, 0, 0], [5, 0, 0], 3, 3, C.red, (x, y, z) => (Math.floor(z / 2) % 2 ? C.wood : C.red));
  for (const x of [-21, -12, 9, 17]) S.rod([x, 0, 0], [x + 1.6, 0, 0], 3.4, 3.4, C.gold);
  // 扇形の平刃
  S.zpr(-2, 2, [[19, -3], [22, -3], [30, -13], [34, -5], [34, 0]], C.steel);
  S.zpr(-2, 2, [[19, -3], [34, 0], [34, 5], [30, 13], [22, 3], [19, 3]], C.steel);
  S.zpr(-2.4, 2.4, [[30, -13], [34.6, -7], [36.5, 0], [34.6, 7], [30, 13], [33, 0]], C.edge);
  S.ell(26, 0, 2, 2.6, 2.6, 1.4, C.gold);
  // 三日月の刃
  const arc = [];
  for (let i = 0; i <= 10; i++) {
    const q = -1.9 + i * 0.38;
    const w = 1 - Math.abs(i - 5) / 5.4;
    arc.push([[-33 + Math.cos(q) * 12.5, Math.sin(q) * 14], [-33 + Math.cos(q) * (12.5 - 1.8 - 7 * w), Math.sin(q) * (14 - 1.5 - 5.4 * w)]]);
  }
  for (let i = 0; i < 10; i++) S.zpr(-2, 2, [arc[i][0], arc[i + 1][0], arc[i + 1][1], arc[i][1]], i < 5 ? C.edge : C.steel);
  S.rod([-23, 0, 0], [-19, 0, 0], 2.8, 2.8, C.gold);
  S.xf(null);
  const ca = Math.cos(a), sa = Math.sin(a);
  const hang = (lx, side) => {
    const bx = lx * ca - side * 4 * sa, bz = 34 - lx * sa - side * 4 * ca;
    const x = bx + side * jing * 0.6, z = bz - 2.6;
    for (let i = 0; i < 14; i++) {
      const q = i * Math.PI / 7;
      S.ell(x + Math.cos(q) * 3, 4, z + Math.sin(q) * 3, 0.95, 0.95, 0.95, C.gold);
    }
  };
  hang(15, 1); hang(11, -1); hang(-17, 1); hang(-13, -1);
  if (spin > 0.3 && spin < 6) {
    for (let k = 0; k < 14; k++) {
      const q = a - 0.35 - k * 0.07;
      if (k % 4 === 3) continue;
      for (const s of [1, -1]) S.fxAt(s * Math.cos(q) * 33, 0, 34 - s * Math.sin(q) * 33, C.trail[k < 5 ? 2 : 3], 2, 1);
    }
  } else {
    const k = f % 12;
    if (k < 5) S.spark(ca * 20, 4, 36 - sa * 20, k < 3 ? 2 : 1, C.gold[3]);
  }
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 40, 66, 0.75);
})();
return monk_spade_iso;
},
function(){
const chloroplast_iso = (() => {
  // 光合成する葉緑体　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"shell":"#379a52","deep":"#23674a","stroma":"#8fd06a","disc":"#2f8c46","discHi":"#6cc656","lit":"#eaff7c","sun":"#ffb82e","ray":"#ff9a1e","bubble":"#4f9ede","foam":"#c4ecff"},
  draw: function draw(f, t) {
  const { C, S } = t;
  const b = Math.sin(f * Math.PI * 2 / 48) * 1.2;
  S.ell(0, 0, b, 31, 21, 13, C.shell, (x, y, z, nx, ny, nz, cut) => {
    if (!cut) return C.shell;
    const q = (x / 31) * (x / 31) + (y / 21) * (y / 21);
    return q > 0.82 ? C.shell : q > 0.68 ? C.deep : C.stroma;
  }, [0, 0, 1, b]);
  const stacks = [[-19, -1, 5], [-7, 7, 6], [6, -5, 7], [18, 3, 4]];
  for (let s = 0; s < 3; s++) {
    const a = stacks[s], c = stacks[s + 1];
    S.rod([a[0], a[1], b + 3], [c[0], c[1], b + 5], 0.9, 0.9, C.deep);
  }
  stacks.forEach(([x, y, n], s) => {
    const k = (f + 48 - s * 12) % 48, lit = k < 12;
    for (let i = 0; i < n; i++) {
      const z = b + i * 3.2;
      S.cyl(x, y, z, z + 2.2, 5.8, 5.8, lit ? C.discHi : C.disc, (px, py, pz, nx, ny, nz) => nz > 0.5 && Math.hypot(px - x, py - y) < 4.2 ? (lit ? C.lit : C.discHi) : (lit ? C.discHi : C.disc));
    }
    const top = b + n * 3.2;
    if (lit) S.spark(x + 3, y - 3, top + 1, k < 6 ? 3 : 1, C.sun[2]);
    const q = (f + 48 - s * 12 + 10) % 48;
    if (q < 12) {
      const u = q / 11, p = S.P(x, y, top), px = p[0] - 9 * (1 - u), py = p[1] - 30 * (1 - u);
      S.fxLine(px - 4, py - 7, px - 2, py - 4, C.sun[2]);
      for (let j = -2; j <= 2; j++) S.fx(px - (2 - Math.abs(j)), py + j, C.sun[j < 0 ? 3 : 2], (2 - Math.abs(j)) * 2 + 1, 1);
      S.fx(px - 1, py - 1, t.WHITE);
    }
  });
  for (let n = 0; n < 5; n++) {
    const k = (f + n * 10) % 48;
    const x = 10 + (n % 3) * 7 + Math.sin(k / 5 + n) * 2, y = -8 + (n % 2) * 8, z = 12 + k * 0.6;
    const p = S.P(x, y, z), r = 1.6 + k / 24;
    S.ring(x, y, z, r, C.bubble[2]);
    S.fx(p[0] - 1, p[1] - 1, C.foam[4]);
  }
  S.ell(-24, 6, 36, 5.6, 5.6, 5.6, C.sun);
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + (f % 12) / 12 * Math.PI / 4, p = S.P(-24, 6, 36);
    S.fxLine(p[0] + Math.cos(a) * 7, p[1] + Math.sin(a) * 7, p[0] + Math.cos(a) * 8.6, p[1] + Math.sin(a) * 8.6, C.ray[2]);
  }
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 41, 59, 0.672);
})();
return chloroplast_iso;
},
function(){
const chef_toque_iso = (() => {
  // 背高のコック帽　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"cloth":"#eeeaf4","shade":"#d3cbdc","band":"#f6f2f8","stripe":"#a99aa8","steam":"#b9c2da","star":"#ffc22e","starHi":"#fff09a"},
  draw: function draw(f, t) {
  const { C, S } = t;
  const ph = f * Math.PI * 2 / 48;
  const s = Math.sin(ph * 2) * 1.8, q = Math.sin(ph * 2 + 1);
  S.cyl(0, 0, 0, 14, 14.5, 14.5, C.band, (x, y, z) => {
    if (z > 11.5 || (z > 2 && z < 3.4)) return C.stripe;
    const a = Math.atan2(y, x) * 9;
    return z > 4.5 && z < 10 && Math.abs(a - Math.round(a)) < 0.12 ? C.shade : C.band;
  });
  S.cyl(0, 0, 14, 32, 13.8, 18.5, C.cloth, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return C.cloth;
    const k = (Math.atan2(y, x) * 2.2 + 20) % 1;
    return k < 0.17 ? C.stripe : k < 0.42 ? C.shade : C.cloth;
  });
  const puffs = [[-9, -9, 35], [-12, 6, 34], [8, -12, 34], [12, 4, 35], [-1, 12, 34], [0, -2, 39]];
  puffs.forEach(([x, y, z], i) => {
    const d = i === 5 ? s * 1.3 : s;
    S.ell(x + d, y - d, z + (i % 2 ? q : -q) * 0.8, 10.6, 10.6, i === 5 ? 11 : 9.4, C.cloth);
  });
  S.ell(4 + s, 6 - s, 40, 8, 8, 7, C.cloth);
  for (const [x, y, off] of [[-20, 16, 0], [18, -18, 24]]) {
    const k = (f + off) % 48, z = 8 + k * 0.6;
    for (let n = 0; n < 12; n++) S.fxAt(x, y, z + n, C.steam[n < 4 ? 2 : 3], 1, 1), S.fx(S.P(x, y, z + n)[0] + Math.sin((n + k) / 2.6) * 2.4, S.P(x, y, z + n)[1], C.steam[2], 2, 1);
  }
  const stars = [[-22, 8, 50, 0], [10, -20, 52, 12], [20, -10, 24, 24], [-8, 22, 14, 36]];
  for (const [x, y, z, off] of stars) {
    const k = (f + off) % 48;
    if (k < 20) S.spark(x, y, z, k < 4 || k > 15 ? 1 : k < 8 || k > 11 ? 3 : 4, C.star[2], C.starHi[2]);
    else S.spark(x, y, z, 1, C.star[1], C.star[2]);
  }
}
  };
  function engine(build, size, OX, OY, K) {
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
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 39, 62, 0.86);
})();
return chef_toque_iso;
}
]);
