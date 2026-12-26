window.pixelBatch("5921-iso",[
function(){
const bubble_platform_iso = (() => {
  // ぷかぷか浮かぶ泡の足場　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"rim":"#4f8fe0","sky":"#8fd0f6","mint":"#a2f4dc","lemon":"#fff09a","pink":"#ff94b4","lilac":"#b792e8","pale":"#d8f0ff","bird":"#ffc22e","beak":"#f4761c","ink":"#251728"},
  draw: function draw(f, t) {
  const { C, S, ease, one, WHITE } = t;
  const ph = f * Math.PI * 2 / 48;
  const hues = [C.sky, C.mint, C.pale, C.lemon, C.pink, C.pink, C.lilac, C.sky];
  const bubble = (sx, z, rx, rz) => {
    const cx = sx * 0.5, cy = -sx * 0.5;
    S.ghost(true);
    S.ell(cx, cy, z, rx, rx, rz, C.sky, (x, y, zz, nx, ny, nz, c, px, py) => {
      const facing = (nx + ny + nz) / 1.732;
      if (facing < 0.42) return one(C.rim[2]);
      const u = (x - cx - y + cy) / 2 / rx, v = (zz - z) / rz;
      const k = Math.floor((Math.atan2(v, u) / 6.2832 + 1 + f / 48) * 8) % 8;
      if (facing < 0.74) return one(hues[k][2]);
      return (px + py * 2) % 7 === 0 ? one(hues[k][3]) : null;
    });
    S.ghost(false);
    const p = S.P(cx, cy, z), u = p[0], v = p[1], w = rx * 0.8, h = rz * 0.8;
    S.fxLine(u - w * 0.7, v - h * 0.25, u - w * 0.3, v - h * 0.7, WHITE);
    S.fx(u - w * 0.75, v + 1, WHITE); S.fx(u + w * 0.55, v + h * 0.5, WHITE, 2, 1);
  };
  const j = (f % 24) / 24;
  const air = j < 0.25 ? 0 : Math.sin((j - 0.25) / 0.75 * Math.PI);
  const press = j < 0.25 ? Math.sin(j / 0.25 * Math.PI) : 0;
  const by = 14 - press * 4 - Math.sin(ph);
  bubble(-19, by, 16 + press * 1.6, 13.5 - press * 2.8);
  bubble(19, 25 - Math.sin(ph + 2) * 2, 14, 13);
  const cz = 49 - Math.sin(ph + 4) * 1.5, csx = -2;
  if (f < 26) bubble(csx, cz, 11.6, 10.8);
  else if (f < 32) {
    const d = f - 26, p = S.P(csx / 2, -csx / 2, cz);
    for (let n = 0; n < 10; n++) {
      const a = n * Math.PI / 5, r = 10 + d * 1.4, l = 3 - d * 0.35;
      S.fxLine(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.9, p[0] + Math.cos(a) * (r + l), p[1] + Math.sin(a) * (r + l) * 0.9, (n % 2 ? C.rim : C.pink)[2]);
    }
    if (d < 3) S.spark(csx / 2, -csx / 2, cz, 5 - d, C.rim[3]);
  } else if (f >= 36) {
    const s = ease(f, 36, 47);
    bubble(csx, cz, 4 + 7.6 * s, 3.6 + 7.2 * s);
  } else S.spark(csx / 2, -csx / 2, cz, 2, C.rim[3]);
  // 跳ねる小鳥
  const bx = -9.5, byy = 9.5;
  const z = by + 13.5 - press * 2.8 + 5 + air * 9;
  S.ell(bx, byy, z, 6.2, 6.2, 5.8 - press, C.bird);
  S.ell(bx - 4, byy + 3, z - 0.6 - air, 3, 2.2, 2.4, C.beak);
  S.rod([bx + 5, byy + 2, z], [bx + 10, byy + 4, z - 0.6], 2, 0.3, C.beak);
  for (const d of [-1, 1]) S.line([bx + d * 2, byy + d * 2, z - 5], [bx + d * 2, byy + d * 2, z - 7.4], C.beak[1], 6);
  S.rod([bx, byy, z + 5], [bx - 1, byy + 1, z + 8.4 - press], 1, 0.6, C.bird);
  for (const [x, y] of [[5.4, 3.2], [2, 5.8]]) {
    S.dot(bx + x, byy + y, z + 2.4, C.ink[0], 6); S.dot(bx + x, byy + y, z + 1.4, C.ink[0], 6);
  }
  for (let n = 0; n < 3; n++) {
    const k = (f + n * 16) % 48;
    const sx = [3, 27, -3][n] + Math.sin(k / 6) * 2, zz = -4 + k * 0.55;
    const p = S.P(sx / 2, -sx / 2, zz);
    S.ring(sx / 2, -sx / 2, zz, 2.6, C.rim[2]);
    S.fx(p[0] - 1, p[1] - 1, WHITE);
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
  return engine(build, 80, 42, 64, 0.831);
})();
return bubble_platform_iso;
},
function(){
const ship_figurehead_iso = (() => {
  // 船首の女神像　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"wood":"#9c5630","plank":"#733828","light":"#c67c42","gold":"#ffc22e","hair":"#ffd23d","hairD":"#e09a1e","skin":"#ffc291","blue":"#2a68c8","blueD":"#2a52a0","water":"#3d86d6","foam":"#d4f0ff","lip":"#d02432","ink":"#251728","glass":"#1d2a5e"},
  draw: function draw(f, t) {
  const { C, S, one } = t;
  const ph = f * Math.PI * 2 / 48, wind = Math.sin(ph * 2);
  // 船首
  const planks = (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return (y + 40) % 4 < 0.8 ? C.wood : C.light;
    if (z > 24.6) return C.gold;
    return (z + 40) % 5 < 0.9 ? C.plank : C.wood;
  };
  S.zpr(2, 14, [[-26, -9], [-6, -9], [4, 0], [-6, 9], [-26, 9]], C.wood, planks);
  S.zpr(14, 26, [[-26, -12], [-3, -12], [11, 0], [-3, 12], [-26, 12]], C.wood, planks);
  S.zpr(26, 28, [[-26, -13], [-3, -13], [12.4, 0], [-3, 13], [-26, 13]], C.gold, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y) < 10.6 && x < 7 - Math.abs(y) ? C.light : C.gold));
  for (const x of [-20, -10]) {
    S.ell(x, 12, 20, 3.6, 1.2, 3.6, C.gold);
    S.ell(x, 13, 20, 2.2, 0.9, 2.2, C.glass);
    S.dot(x - 0.8, 14, 21, t.WHITE, 5);
  }
  S.rod([4, 0, 27], [31, 0, 41], 2, 1.1, C.plank);
  for (const y of [-8, 8]) S.rod([-23, y, 28], [-23, y, 36], 1.3, 1.3, C.plank);
  S.rod([-23, -8, 35], [-23, 8, 35], 1, 1, C.gold);
  // 渦巻き飾り
  for (let i = 0; i < 26; i++) {
    const a = i * 0.42, r = 7 - i * 0.22;
    S.ell(8 + Math.cos(a) * r * 0.8, 6 - Math.cos(a) * r * 0.3, 13 + Math.sin(a) * r, 1.5, 1.5, 1.5, C.gold);
  }
  // 髪（後ろへなびく）
  S.chain([[13, -1, 49], [5, -3, 49 + wind * 1.5], [-3, -4, 46 - wind * 2]], 4.8, 1.2, C.hairD);
  S.chain([[13, 2, 47], [6, 3, 43 + wind], [-1, 4, 42 + wind * 2.4]], 3.6, 1, C.hair);
  // 衣と体
  S.rod([7, 0, 25], [15, 0, 39], 4.6, 5.2, C.blue, (x, y, z) => (Math.floor(Math.atan2(y, x) * 3 + 20) % 3 === 0 ? C.blueD : C.blue));
  S.rod([11.4, 0, 33], [12.4, 0, 34.6], 5.6, 5.6, C.gold);
  S.rod([15, 0, 39], [16.6, 0, 43], 4.6, 3.8, C.blue);
  S.line([16, 4.6, 42], [19, 3.6, 39], C.gold[3], 6);
  S.line([21, 1, 42], [19, 3.6, 39], C.gold[2], 6);
  // 腕は胸の前で合わせる
  for (const y of [-4.6, 4.6]) {
    S.rod([15.6, y, 41], [17, y * 1.25, 35.6], 2, 1.7, C.skin);
    S.rod([17, y * 1.25, 35.6], [22, y * 0.25, 38], 1.7, 1.4, C.skin);
    S.ell(16.2, y * 1.15, 37, 2.2, 2.2, 1.2, C.gold);
  }
  // 顔
  S.ell(18, 0.6, 49, 5.8, 5.8, 6.2, C.skin);
  S.ell(16.8, 0, 50.6, 6.6, 6.6, 6, C.hair, (x, y, z) => x + y > 19.4 && z < 53 ? null : C.hair);
  S.ell(19, 0.6, 55.6, 2, 2, 1.6, one(C.blue[3]));
  S.cyl(18, 0.6, 53.6, 54.8, 5.2, 5, C.gold);
  for (const [x, y] of [[20.4, 5.6], [23.2, 2.4]]) {
    S.dot(x, y, 49.4, C.ink[0], 7); S.dot(x, y, 48.4, C.ink[0], 7);
  }
  S.dot(23, 4.6, 45.8, C.lip[2], 7); S.dot(22.4, 5.4, 45.8, C.lip[2], 7);
  // 波しぶき
  S.zpr(-5, -1, [[-30, -15], [20, -15], [28, -4], [28, 8], [20, 16], [-30, 16]], C.water, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return C.water;
    return Math.sin(x / 2.6 - ph * 3 + Math.sin(y / 4)) > 0.72 ? C.foam : C.water;
  });
  for (let i = 0; i < 11; i++) {
    const x = -24 + i * 4.4, edge = x < -5 ? 10.5 : 10.5 - (x + 5) * 0.55;
    const h = 1.6 + Math.sin(ph * 3 - i) * 1.1 + (x > -2 && x < 14 ? 1.6 : 0);
    S.ell(x, edge + 1.6, -0.5, 3, 2.8, h + 1, C.foam, (px, py, pz) => (pz > h * 0.3 ? C.foam : C.water));
  }
  for (let n = 0; n < 11; n++) {
    const k = (f + n * 7) % 16, dir = n % 2 ? 1 : -0.7;
    const p = S.P(10, 8, 2);
    const x = p[0] + dir * (k * (0.9 + (n % 3) * 0.45)) + (n % 4), y = p[1] - k * (2 - (n % 3) * 0.3) + k * k * 0.11;
    S.fx(x, y, n % 3 ? C.water[3] : C.foam[2], k < 9 ? 2 : 1, k < 9 ? 2 : 1);
  }
  if (f % 24 < 8) S.spark(14, 6, 34, f % 24 < 4 ? 3 : 1, C.gold[2]);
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
  return engine(build, 80, 44, 52, 0.807);
})();
return ship_figurehead_iso;
},
function(){
const darbuka_iso = (() => {
  // 杯形太鼓ダラブッカ　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"body":"#c3ccdc","gold":"#e8a81e","teal":"#1f9a9c","tealHi":"#a2f4dc","ink":"#1d2a5e","red":"#c4202e","pale":"#fff09a","skin":"#f5eedd","hand":"#ffc291","sleeve":"#2a52a0","purple":"#7d52b8","pink":"#df5c8c","dot":"#733828"},
  draw: function draw(f, t) {
  const { C, S, one } = t;
  const lit = Math.floor(f / 4) % 3;
  const metal = (x, y, z) => {
    if ((z > 2 && z < 4) || (z > 14 && z < 16.4) || (z > 20 && z < 22) || (z > 33.5 && z < 35.5)) return C.gold;
    const q = (Math.atan2(y, x) + Math.PI) / (Math.PI * 2) * 14;
    const i = Math.floor(q), u = Math.abs(q - i - 0.5) * 2;
    const on = i % 3 === lit;
    if (z >= 22 && z <= 33.5) {
      const d = u + Math.abs(z - 27.8) / 4.6;
      if (d < 0.45) return on ? C.pale : C.ink;
      if (d < 1) return on ? C.tealHi : C.teal;
    }
    if (z > 4 && z < 13) {
      if (u < (z - 4) / 10) return on ? C.pale : C.red;
    }
    if (z > 16.4 && z < 20 && u < 0.4) return on ? C.pale : C.red;
    return C.body;
  };
  S.cyl(0, 0, 0, 4, 15, 14, C.body, metal);
  S.cyl(0, 0, 4, 14, 14, 7.6, C.body, metal);
  S.cyl(0, 0, 14, 20, 7.6, 7.6, C.body, metal);
  S.cyl(0, 0, 20, 30, 7.6, 18, C.body, metal);
  S.cyl(0, 0, 30, 37, 18, 19, C.body, metal);
  S.cyl(0, 0, 37, 39.4, 20, 20, C.gold);
  S.cyl(0, 0, 39.4, 40, 18, 18, C.skin, (x, y) => {
    const r = Math.hypot(x, y);
    const k = f % 8;
    if (k < 3 && Math.abs(r - 4 - k * 3) < 0.7 && x > -r * 0.3) return C.gold;
    return r > 9.6 && r < 10.6 ? one(C.skin[1]) : C.skin;
  });
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    S.dot(Math.cos(a) * 20.4, Math.sin(a) * 20.4, 37.6, C.dot[2], 4);
  }
  // 打つ手
  const palm = [13, -13, 52];
  S.rod([21, -22, 57], [16, -16, 54], 5, 4.2, C.sleeve);
  S.ell(palm[0], palm[1], palm[2], 5.2, 5.2, 3.4, C.hand);
  for (let n = 0; n < 4; n++) {
    const k = (f - n * 2 + 48) % 8;
    const d = k < 2 ? 1 : k === 2 || k === 7 ? 0.5 : 0;
    const base = [palm[0] - 5 + n * 2.9, palm[1] - 1 + n * 2.9, palm[2]];
    const tip = [-6 + n * 5.4, -6 + n * 5, 49 - d * 7.6];
    const mid = [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2, (base[2] + tip[2]) / 2 + 3.4];
    S.rod(base, mid, 2, 1.8, C.hand);
    S.rod(mid, tip, 1.8, 1.6, C.hand);
    if (k < 2) S.ring(tip[0], tip[1], 41, 3 + k * 2, C.gold[2]);
  }
  S.rod([palm[0] - 3, palm[1] - 3, palm[2]], [4, -15, 45], 2.2, 1.7, C.hand);
  const note = (x, y, z, c) => {
    const p = S.P(x, y, z);
    S.fx(p[0] - 2, p[1], c, 3, 2);
    S.fxLine(p[0] + 1, p[1], p[0] + 1, p[1] - 6, c);
    S.fxLine(p[0] + 1, p[1] - 6, p[0] + 3, p[1] - 4, c);
  };
  note(-18, 18, 37 + (f % 24) / 3, C.purple[2]);
  note(20, -10, 16 + ((f + 12) % 24) / 3, C.pink[2]);
  if (f % 6 < 3) {
    for (const [a, b] of [[[-17, 12, 46], [-20, 15, 49]], [[-20, 10, 40], [-25, 13, 41]]]) S.fxLine(...S.P(...a).slice(0, 2), ...S.P(...b).slice(0, 2), C.gold[2]);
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
  return engine(build, 80, 36, 61, 0.764);
})();
return darbuka_iso;
},
function(){
const sushi_rice_robot_iso = (() => {
  // シャリ玉の成形ロボ　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"body":"#e6ebf6","trim":"#939db5","foot":"#636b85","clear":"#c4ecff","rice":"#fbf6ea","grain":"#d8cbc6","blue":"#3d86d6","panel":"#1d2a5e","led":"#35c0b4","ledHi":"#a2f4dc","red":"#d02432","green":"#379a52","plate":"#c3ccdc","mark":"#2a52a0","steam":"#aab2cc","gold":"#ffc22e"},
  draw: function draw(f, t) {
  const { C, S, ease, one } = t;
  const c = f % 16;
  const PX = 16, PY = 0, R = 14;
  for (const x of [-23, -8]) for (const y of [-7, 7]) S.box(x, y, 1.5, 2, 2, 1.5, C.foot);
  S.box(-15.5, 0, 17, 11.5, 11, 14, C.body, (x, y, z, nx, ny, nz) => {
    if (ny > 0.5) {
      const u = x + 15.5;
      if (Math.abs(u) < 9 && z > 17 && z < 28) {
        if (z > 23 && z < 26) {
          const i = Math.floor((u + 8) / 5.4);
          if ((u + 8) % 5.4 < 3.6 && i < 3) return one(Math.floor(f / 8) % 3 === i ? C.ledHi[2] : C.led[1]);
        }
        if (z > 19 && z < 21 && u > -8 && u < 8) return one(u < -8 + c ? C.ledHi[3] : C.blue[1]);
        return C.panel;
      }
      if (Math.hypot(u + 4.5, z - 10) < 2.8) return C.red;
      if (Math.hypot(u - 4.5, z - 10) < 2.8) return C.green;
    }
    return z < 5 ? C.trim : C.body;
  });
  S.box(-15.5, 0, 32, 9, 8.5, 1.4, C.trim);
  const grains = (x, y, z) => {
    const n = Math.abs(Math.floor(x / 1.8) * 7 + Math.floor(y / 1.8) * 11 + Math.floor(z / 1.8) * 5) % 9;
    return z > 46 + Math.sin(x / 3) ? C.clear : n === 0 ? C.grain : n === 4 ? one(C.rice[4]) : C.rice;
  };
  S.cyl(-15.5, 0, 33, 49, 7.6, 10.4, C.rice, grains);
  S.line([-18, 9, 47], [-18.6, 7.6, 35], t.WHITE, 8);
  S.cyl(-15.5, 0, 49, 52.6, 11.6, 11.6, C.blue);
  S.ell(-15.5, 0, 52.8, 4, 4, 2, C.blue);
  // 取り出し口
  S.ypr(-5, 5, [[-5, 27], [3, 27], [7, 23], [7, 20], [-5, 20]], C.body);
  S.box(3.6, 0, 19.4, 3, 3.6, 0.8, C.foot);
  // 皿
  S.cyl(PX, PY, 0, 3, R - 4, R - 2, C.trim);
  S.cyl(PX, PY, 3, 5.6, R, R + 2, C.plate, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return C.plate;
    const r = Math.hypot(x - PX, y - PY);
    if (r > R - 0.6 && Math.floor((Math.atan2(y - PY, x - PX) + f * Math.PI / 24) / (Math.PI / 6) + 24) % 2) return C.mark;
    return r > 3.6 && r < 4.8 ? C.plate : C.body;
  });
  const rice = (x, y, z, sq) => {
    S.ell(x, y, z, 5.4 + sq, 3.8 + sq * 0.5, 3.4 - sq, C.rice);
    S.dot(x - 1, y + 2, z + 2.4, t.WHITE, 6); S.dot(x + 2, y + 1, z + 2.2, C.grain[1], 6); S.dot(x - 2.6, y + 2.6, z, C.grain[2], 6);
  };
  const step = ease(f % 16, 9, 16);
  const start = Math.PI;
  for (let k = 1; k <= 3; k++) {
    const a = start - (k + step) * Math.PI / 2;
    rice(PX + Math.cos(a) * 8.6, PY + Math.sin(a) * 8.6, 8.8, 0);
  }
  if (c >= 7) {
    const a = start - step * Math.PI / 2;
    rice(PX + Math.cos(a) * 8.6, PY + Math.sin(a) * 8.6, 8.8, c < 9 ? 1.2 : 0);
  } else {
    const z = 17 - Math.max(0, c - 2) * Math.max(0, c - 2) * 0.33;
    rice(PX - 8.6 - 0.4 * Math.max(0, 2 - c), PY, Math.max(8.8, z), c < 3 ? -0.3 : 0);
  }
  for (const [x, y, off] of [[20, -8, 0], [26, -2, 16], [14, -12, 30]]) {
    const k = (f + off) % 24, p = S.P(x, y, 15 + k * 0.7);
    for (let n = 0; n < 7; n++) {
      if (k > 18 && n % 2) continue;
      S.fx(p[0] + Math.sin((n + k) / 2) * 1.6, p[1] - n, C.steam[n < 3 ? 2 : 3]);
    }
  }
  if (c >= 7 && c < 11) S.spark(PX - 6, PY + 4, 16, 11 - c, C.gold[2]);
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
  return engine(build, 80, 40, 62, 0.802);
})();
return sushi_rice_robot_iso;
},
function(){
const light_box_iso = (() => {
  // 絵を写すトレース台　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"frame":"#c3ccdc","side":"#939db5","glow":"#c4ecff","hot":"#f4fdff","paper":"#fffaf0","edge":"#72bdf2","led":"#3d86d6","line":"#453049","faint":"#72bdf2","pencil":"#ffc22e","wood":"#e8ab68","lead":"#453049","metal":"#aeb8d0","rubber":"#ff94b4","foot":"#636b85"},
  draw: function draw(f, t) {
  const { C, S, ease, one } = t;
  const prog = ease(f, 2, 38), fade = f >= 44 ? (f - 43) / 5 : 0, pulse = f % 24 < 12;
  for (const x of [-22, 22]) for (const y of [-18, 18]) S.box(x, y, 0.8, 2.4, 2.4, 1, C.foot);
  S.box(0, 0, 4, 26, 22, 2.6, C.frame, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return ny > 0.5 && Math.abs(x - 2) < 4 && Math.abs(z - 4) < 1 ? C.led : C.side;
    if (Math.abs(x) > 23 || Math.abs(y) > 19) return C.frame;
    if (Math.abs(x) > 21.4 || Math.abs(y) > 17.4) return one(C.hot[2]);
    return one((pulse ? C.glow[3] : C.glow[2]));
  });
  S.box(0, 0, 7, 19, 16.4, 0.5, C.paper, (x, y) => one(Math.abs(x) > 17.6 || Math.abs(y) > 15 ? C.glow[4] : C.paper[2]));
  // 下絵（ねこ）
  const M = (p) => [(p[0] - 35.5) * 1.3, (p[1] - 32.5) * 1.36, 8];
  const path = [[26, 37], [25, 31], [26, 23], [31, 27], [36, 26], [40, 27], [45, 23], [45, 31], [44, 37], [40, 42], [30, 42], [26, 37]];
  const strokes = [path,
    [[30, 33], [31, 31], [32, 33]], [[38, 33], [39, 31], [40, 33]], [[34, 35], [36, 35], [35, 37], [34, 35]],
    [[35, 37], [33, 39], [31, 38]], [[35, 37], [37, 39], [39, 38]], [[29, 36], [23, 35]], [[41, 36], [47, 35]]];
  let total = 0;
  for (const s of strokes) for (let i = 1; i < s.length; i++) total += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
  let done = 0, tip = [26, 37];
  for (const s of strokes) {
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(len * 2);
      for (let k = 0; k <= n; k++) {
        const u = k / n, q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        const w = M(q);
        if (done + len * u <= prog * total) {
          tip = q;
          if (fade < 0.5 || k % 2) {
            const c = fade > 0.5 ? C.side[2] : C.line[1];
            S.dot(w[0], w[1], w[2], c, 2);
            if (fade < 0.5) S.dot(w[0] + 0.7, w[1] + 0.7, w[2], c, 2);
          }
        } else if (k % 3 === 0) S.dot(w[0], w[1], w[2], C.faint[2], 1);
      }
      done += len;
    }
  }
  // 鉛筆
  const back = ease(f, 38, 47);
  const qx = tip[0] + (26 - tip[0]) * back, qy = tip[1] + (37 - tip[1]) * back;
  const p = M([qx, qy]), lift = Math.sin(back * Math.PI) * 7;
  const at = d => [p[0] + d * 0.45, p[1] - d * 0.35, 8.4 + lift + d * 0.82];
  S.rod(at(0), at(2), 0.4, 0.8, C.lead);
  S.rod(at(2), at(7), 0.9, 2.1, C.wood);
  S.rod(at(7), at(19), 2.2, 2.2, C.pencil);
  S.rod(at(19), at(21.5), 2.5, 2.5, C.metal);
  S.rod(at(22.5), at(24), 2.2, 2.2, C.rubber);
  if (f >= 36 && f < 44) S.spark(-14, -10, 14, f < 40 ? 3 : 2, C.edge[2]);
  if (f % 12 < 6) S.spark(22, -16, 10, 2, C.led[2]);
  for (let k = 0; k < 8; k++) {
    if ((k + Math.floor(f / 4)) % 2) continue;
    const x = -22 + k * 6.2;
    S.fxLine(...S.P(x, -24.6, 7).slice(0, 2), ...S.P(x, -26.4, 9).slice(0, 2), C.edge[2]);
    if (k < 7) S.fxLine(...S.P(28.6, -18 + k * 6, 7).slice(0, 2), ...S.P(30.4, -18 + k * 6, 9).slice(0, 2), C.edge[2]);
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
  return engine(build, 80, 40, 47, 0.694);
})();
return light_box_iso;
},
function(){
const hydrogen_station_iso = (() => {
  // 水素の充てんスタンド　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 58, K = 0.958;
const base = ramp("#8f97b0"), blue = ramp("#5cc0f2"), deep = ramp("#2f83d8"), silver = ramp("#c8d0e0", 0.5);
const screen = ramp("#34354a", 0.4), empty = flat("#6f7796"), full = flat("#8fe0ff"), white = flat("#ffffff");
const hose = ramp("#4e536e"), glow = ramp("#5cc0f2", 0.4), gold = ramp("#ffc234"), green = flat("#74d06a"), dim = flat("#1f7a45");

function build(t, u, ph) {
  S.box(0, 0, 2, 17.5, 17.5, 2, base);
  const level = Math.min(4, Math.floor(u * 6));
  // 丸い貯蔵筒
  S.cyl(6, -10, 4, 34, 9, 9, silver, (x, y, z) => (Math.abs(z - 11) < 1.6 || Math.abs(z - 28) < 1.6) ? deep : silver);
  S.ell(6, -10, 34, 9, 9, 7, silver);
  S.cyl(6, -10, 40, 43, 3.2, 3.2, hose);
  S.cyl(6, -10, 43, 44.5, 5, 5, base);
  S.rod([11, -4, 20], [13.5, -2, 20], 4, 4, blue);
  S.dot(14, -2, 21, white, 2);
  // 給気機：前面に泡形の表示
  const bubbles = [[-1.5, 12, 3], [2.6, 17, 2.3], [-2, 22.5, 2.6], [1.6, 27.5, 2.2]];
  S.box(-6, 8, 21, 8, 6, 17, blue, (x, y, z, nx, ny) => {
    if (ny < 0.5) return blue;
    const a = x + 6;
    if (Math.abs(a) > 6.4 || z < 8 || z > 31.5) return blue;
    for (let k = 0; k < 4; k++) {
      const b = bubbles[k], d = Math.hypot(a - b[0], z - b[1]);
      if (d < b[2]) return k < level ? (Math.hypot(a - b[0] + 1, z - b[1] - 1) < 1 ? white : full) : (d > b[2] - 1.1 ? empty : screen);
    }
    return screen;
  });
  S.box(-6, 8, 40.5, 9.5, 7.5, 2.8, deep);
  S.box(-6, 8, 5.5, 9, 7, 1.5, deep);
  S.dot(-10, 14.6, 5.5 + 0, level >= 4 ? green : dim, 2);
  S.dot(-5, 14.6, 5.5, gold, 2);
  // 太いホースとノズル
  const P = [[2, 9, 30], [14, 14, 30], [18, 10, -2], [11, -1, 17]];
  const bez = k => { const v = 1 - k; return [0, 1, 2].map(i => v * v * v * P[0][i] + 3 * v * v * k * P[1][i] + 3 * v * k * k * P[2][i] + k * k * k * P[3][i]); };
  const pos = (u * 2) % 1;
  for (let i = 0; i <= 26; i++) {
    const k = i / 26, p = bez(k), b = Math.max(0, 1 - Math.abs(k - pos) / 0.15), r = 1.7 + 1.7 * b;
    S.ell(p[0], p[1], p[2], r, r, r, b > 0.45 ? glow : hose);
  }
  S.box(11, -1.5, 19, 2.4, 2.4, 3.4, base);
  S.box(11, -1.5, 23.4, 1.3, 1.3, 1.6, gold);
  if (level >= 4) { S.spark(10, -14, 50, 3, white, full); S.spark(-14, 8, 48, 2, white, full); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hydrogen_station_iso;
},
function(){
const ammit_iso = (() => {
  // 魂を量る冥界獣アメミット　12fps・48コマ（アイソメトリック立体）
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

const OX = 42, OY = 58, K = 0.88;
const hippo = ramp("#7d5f96"), lion = ramp("#cd8446"), mane = ramp("#c9501a"), mane2 = ramp("#f47a24"), croc = ramp("#3aa855");
const belly = ramp("#c2e88a", 0.4), gold = ramp("#e9a92a"), eye = flat("#ffe06a"), ink = flat("#251728"), white = flat("#ffffff"), red = ramp("#d02432"), maw = flat("#7a1428"), stone = ramp("#8f97b0"), feather = ramp("#e8eef7", 0.4);

function build(t, u, ph) {
  const breathe = Math.sin(ph * 2) * 0.7, snap = t % 24;
  const open = snap < 10 ? ease(snap / 8) : snap < 12 ? 1 : snap < 13 ? 0.3 : 0;
  // 尾
  S.tube([[-8, -17, 8], [-13, -20, 14], [-14, -20, 22]], 2, hippo);
  S.ell(-14, -20, 26, 3, 3, 4, mane);
  // 河馬の尻
  S.ell(-7, -10, 13, 10, 11, 11, hippo);
  for (const x of [-15, 1]) {
    S.ell(x, -6, 7, 4.6, 6, 6, hippo);
    S.ell(x, -1, 2.6, 4, 4.6, 2.6, hippo);
  }
  S.dot(-16, 3.4, 2, white); S.dot(-14, 3.4, 2, white); S.dot(0, 3.4, 2, white); S.dot(2, 3.4, 2, white);
  // 獅子の胸と前脚
  S.ell(-7, 1, 17, 8.4, 8, 11, lion);
  for (const x of [-12, -2]) {
    S.cyl(x, 6, 2, 16, 3, 3.4, lion);
    S.ell(x, 8, 2.4, 3.8, 4.4, 2.4, lion);
    S.dot(x - 1, 12, 2, white); S.dot(x + 2, 12, 2, white);
  }
  for (let k = 0; k < 14; k++) {
    const a = k / 14 * TAU;
    S.ell(-7 + Math.cos(a) * 9.5, 3.5 + Math.cos(a) * -1, 30 + Math.sin(a) * 9.5 + breathe, 4.2, 4.2, 4.2, k % 2 ? mane : mane2);
  }
  S.ell(-7, 3, 30 + breathe, 9, 7, 9, mane2);
  // 鰐の頭
  S.group(Rx(-open * 0.4), [-7, 7, 29], [0, 0, breathe], () => {
    S.box(-7, 16, 27, 5.6, 9, 1.8, belly, (x, y, z, nx, ny, nz) => nz > 0.5 && open > 0.2 ? maw : belly);
    for (let y = 13; y <= 23; y += 4) { S.ell(-12, y, 29.2, 0.9, 0.9, 1.5, white); S.ell(-2, y, 29.2, 0.9, 0.9, 1.5, white); }
  });
  S.group(Rx(open * 0.14), [-7, 7, 31], [0, 0, breathe], () => {
    S.ell(-7, 8, 34, 8, 7.4, 6.4, croc);
    S.box(-7, 17, 32.4, 6, 9, 2.8, croc, (x, y, z, nx, ny, nz) => nz < -0.5 ? maw : croc);
    S.ell(-7, 25.5, 33, 6.4, 3.4, 3.4, croc);
    for (const sg of [-1, 1]) {
      S.ell(-7 + sg * 2.8, 26.6, 36.6, 1.5, 1.5, 1.2, croc);
      S.dot(-7 + sg * 2.8, 27, 37.8, ink);
      S.ell(-7 + sg * 4.6, 10, 39.4, 3.2, 3.2, 3, croc);
      S.ell(-7 + sg * 4.6, 12.2, 40, 1.9, 1.5, 2, eye);
      S.dot(-7 + sg * 4.6, 14, 40.6, ink); S.dot(-7 + sg * 4.6, 14, 39.6, ink);
    }
    for (let y = 14; y <= 26; y += 3) { S.ell(-13, y, 29.4, 0.9, 0.9, 1.4, white); S.ell(-1, y, 29.4, 0.9, 0.9, 1.4, white); }
    for (const y of [14, 19]) S.dot(-7, y, 35.6, flat("#14492f"), 2);
  });
  // 天秤
  const tilt = 3 * Math.sin(ph), cx = 14, cy = -8;
  S.cyl(cx, cy, 0, 3, 7, 6, stone);
  S.cyl(cx, cy, 3, 38, 1.7, 1.4, gold);
  S.ell(cx, cy, 39, 2.8, 2.8, 2.8, gold);
  const L = [cx - 7, cy - 1, 36 - tilt], R = [cx + 7, cy + 1, 36 + tilt];
  S.rod(L, R, 1.2, 1.2, gold);
  [L, R].forEach((p, i) => {
    const z = p[2] - 16;
    S.line(p, [p[0] - 3.5, p[1], z + 2], gold);
    S.line(p, [p[0] + 3.5, p[1], z + 2], gold);
    S.cyl(p[0], p[1], z, z + 2.4, 3.2, 5, gold);
    if (i === 0) {
      S.ell(p[0] - 1.6, p[1], z + 5.6, 2.3, 2.3, 2.3, red);
      S.ell(p[0] + 1.6, p[1], z + 5.6, 2.3, 2.3, 2.3, red);
      S.cyl(p[0], p[1], z + 2.4, z + 5.4, 0.6, 3, red);
    } else {
      S.group(Ry(0.7), [p[0], p[1], z + 7], null, () => S.ell(p[0], p[1], z + 7, 1.8, 1.4, 5.6, feather));
      S.line([p[0] - 3, p[1] + 1.6, z + 3], [p[0] + 3, p[1] + 1.6, z + 10], stone);
    }
  });
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ammit_iso;
},
function(){
const bellhop_iso = (() => {
  // ホテルのベルボーイ　12fps・48コマ（アイソメトリック立体）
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

const OX = 42, OY = 61, K = 0.868;
const coat = ramp("#c4222f"), gold = ramp("#f2b52c"), brass = ramp("#d99a24"), skin = ramp("#f2b48c", 0.34), hair = ramp("#74391f"), pants = ramp("#6e0f1e", 0.4);
const shoe = ramp("#34354a"), teal = ramp("#3c8f86"), leather = ramp("#a35a2c"), ink = flat("#251728"), white = ramp("#e8eef7", 0.4), cheek = flat("#f27c8e"), grey = ramp("#9aa3bd");

function build(t, u, ph) {
  const bow = ease(Math.sin(ph) * 1.3), roll = Math.sin(ph) * 2;
  // 真鍮の台車（荷物つき）
  const cx = 11 + roll, cy = -3;
  S.box(cx, cy, 7, 10, 9, 1.8, brass);
  for (const sx of [-8, 8]) for (const sy of [-7, 7]) S.rod([cx + sx, cy + sy - 1.4, 2.8], [cx + sx, cy + sy + 1.4, 2.8], 2.8, 2.8, shoe);
  for (const sx of [-9, 9]) S.cyl(cx + sx, cy - 7.5, 9, 39, 1.2, 1.2, brass);
  S.tube([[cx - 9, cy - 7.5, 39], [cx - 6, cy - 7.5, 43], [cx + 6, cy - 7.5, 43], [cx + 9, cy - 7.5, 39]], 1.2, brass);
  S.ell(cx, cy - 7.5, 45.5, 2.2, 2.2, 2.2, gold);
  S.box(cx, cy, 15, 8, 7, 6.2, leather, (x, y, z) => Math.abs(Math.abs(x - cx) - 4.6) < 1 ? hair : leather);
  S.box(cx, cy + 7.4, 16, 1.4, 0.5, 1.4, gold);
  S.box(cx - 0.5, cy + 0.5, 25.4, 6.4, 5.6, 4.2, teal, (x, y, z) => Math.abs(z - 24.4) < 0.8 ? gold : teal);
  S.box(cx - 0.5, cy + 0.5, 30.6, 2.4, 1, 1, shoe);
  // 脚
  const px = -12, py = 3;
  for (const s of [-1, 1]) {
    S.cyl(px + s * 4, py, 3, 17, 3, 3.4, pants);
    S.ell(px + s * 4, py + 2, 2.6, 3.4, 4.8, 2.6, shoe);
  }
  // 上体（お辞儀）
  S.group(Rx(-bow * 0.42), [px, py, 17], null, () => {
    S.cyl(px, py, 16, 32, 7.8, 6.8, coat, (x, y, z) => z < 18.5 ? gold : coat);
    S.ell(px, py, 31.5, 6.8, 6.8, 3.6, coat);
    for (const z of [21.5, 25.5, 29.5]) for (const a of [-2.6, 2.6]) S.dot(px + a, py + 7.4, z, gold, 2);
    // 頭と帽子
    S.ell(px, py, 41, 8.6, 8.4, 8, skin);
    S.ell(px, py - 2, 42.6, 9.2, 7.6, 8, hair);
    S.ell(px - 8.2, py + 1, 40, 2, 2, 2.4, skin);
    for (const a of [-3.4, 3.4]) {
      if (bow > 0.8) S.line([px + a - 1.4, py + 8.4, 40.4], [px + a + 1.4, py + 8.4, 40.4], ink);
      else { S.dot(px + a, py + 8.2, 41.4, ink, 2); S.dot(px + a, py + 8.4, 40.4, ink, 2); }
      S.dot(px + a * 1.6, py + 7.6, 37.4, cheek, 2);
    }
    S.line([px - 1, py + 8.2, 36], [px + 1, py + 8.2, 36], coat);
    S.cyl(px, py, 47, 54, 6.6, 6.6, coat, (x, y, z) => z < 49.2 ? gold : coat);
    S.ell(px, py, 54.6, 1.8, 1.8, 1.4, gold);
  });
  // 台車へ伸ばす腕
  const a = bow * 0.42, sh = [px + 6.8, py + Math.sin(a) * 13, 17 + Math.cos(a) * 13];
  const hand = [cx - 9, cy - 4, 28];
  S.tube([sh, [(sh[0] + hand[0]) / 2 + 1, (sh[1] + hand[1]) / 2 + 3, 25], hand], 2.4, coat);
  S.ell(hand[0], hand[1], hand[2], 2.8, 2.8, 2.8, white);
  S.tube([[px - 7, py + Math.sin(a) * 13, 17 + Math.cos(a) * 13], [px - 10, py + 4, 22]], 2.4, coat);
  S.ell(px - 10, py + 5, 20, 2.4, 2.4, 2.4, white);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bellhop_iso;
},
function(){
const finger_frame_iso = (() => {
  // 指で作る四角いフレーム　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 64, K = 1;
const skin = ramp("#f0ae88", 0.36), nail = ramp("#ffe0d0", 0.3), cuff = ramp("#e8eef7", 0.4), blue = ramp("#2f83d8"), red = ramp("#d02432");
const white = flat("#ffffff"), pale = flat("#bdefff"), sky = flat("#5cc0f2"), crease = flat("#b8735c");

function build(t, u, ph) {
  const b1 = Math.max(0, Math.sin(ph * 2)) * 2.2, b2 = Math.max(0, Math.sin(ph * 2 - 1.2)) * 2.2;
  const L = -16, R = 16, B = 8, T = 40;
  // 左下の手：人差し指が上、親指が右
  S.rod([-20, 0, 7], [-17, 0, 10], 5.4, 5.4, skin);
  S.rod([-27, 0, 0], [-21, 0, 6], 6, 6, blue);
  S.rod([-21.6, 0, 5.4], [-19.8, 0, 7.2], 6.4, 6.4, cuff);
  S.ell(L + 1, 0, B + 2, 7, 5.4, 7, skin);
  S.tube([[L, 0, B + 2], [L, 0, T - 6 + b1]], 4, skin);
  S.tube([[L, 0, B], [L + 22 + b1, 0, B]], 4, skin);
  for (let k = 0; k < 3; k++) S.rod([L + 1 + k, -4 - k * 1.5, B + 10 - k * 4.4], [L + 8 + k, -4 - k * 1.5, B + 9 - k * 4.4], 2.6, 2.6, skin);
  S.ell(L, 3.6, T - 6 + b1, 2.4, 1.2, 3.2, nail);
  S.ell(L + 21 + b1, 3.6, B + 0.6, 3.2, 1.2, 2.2, nail);
  S.line([L - 2.5, 4.3, B + 16], [L + 2, 4.3, B + 16], crease);
  // 右上の手：人差し指が下、親指が左
  S.rod([20, 0, 42], [17, 0, 39], 5.4, 5.4, skin);
  S.rod([27, 0, 49], [21, 0, 43], 6, 6, red);
  S.rod([21.6, 0, 43.6], [19.8, 0, 41.8], 6.4, 6.4, cuff);
  S.ell(R - 1, 0, T - 2, 7, 5.4, 7, skin);
  S.tube([[R, 0, T - 2], [R, 0, B + 6 - b2]], 4, skin);
  S.tube([[R, 0, T], [R - 22 - b2, 0, T]], 4, skin);
  for (let k = 0; k < 3; k++) S.rod([R - 1 - k, -4 - k * 1.5, T - 8 + k * 4], [R - 8 - k, -4 - k * 1.5, T - 7 + k * 4], 2.6, 2.6, skin);
  S.ell(R, 3.6, B + 6 - b2, 2.4, 1.2, 3.2, nail);
  S.ell(R - 21 - b2, 3.6, T + 0.6, 3.2, 1.2, 2.2, nail);
  S.line([R - 2.5, 4.3, T - 16], [R + 2, 4.3, T - 16], crease);
  // 枠の中の光
  if (u < 0.65) {
    const sweep = -4 + ease(u * 1.6) * 62;
    for (let x = -11; x <= 11; x++) for (let z = 13; z <= 35; z++) {
      const d = x + 11 + z - 13 - sweep + 6;
      if ((d >= 0 && d < 3) || d === -3) S.dot(x, 0, z, d === 1 ? white : pale);
    }
  }
  const r = Math.round(Math.max(0, Math.sin(ph * 2 + 0.5)) * 5);
  S.spark(0, 0, 24, r, white, sky);
  if (r > 2) { S.spark(-7, 0, 31, 1, white, pale); S.spark(7, 0, 17, 2, white, sky); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return finger_frame_iso;
},
function(){
const apple_bobbing_iso = (() => {
  // りんごくわえ遊び　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 62, K = 0.864;
const wood = ramp("#cd8446"), wood2 = ramp("#a35a2c"), hoop = ramp("#9aa3bd"), water = ramp("#2f83d8", 0.4), lit = flat("#bdefff");
const shirt = ramp("#3aa855"), apple = ramp("#d02432"), leaf = ramp("#3aa855"), stem = ramp("#4a2418"), skin = ramp("#f2b48c", 0.34), hair = ramp("#8a4a22"), ink = flat("#251728"), white = flat("#ffffff"), cheek = flat("#f27c8e"), mouth = ramp("#8a1a2e"), drop = ramp("#8fd4ff", 0.35);

function build(t, u, ph) {
  const dip = ease(Math.sin(ph) * 1.2), slide = ease((dip - 0.35) / 0.5);
  const bob = k => Math.sin(ph * 2 + k) * 1.1;
  // 水を張った木桶
  S.cyl(0, 0, 3, 16, 21.5, 24.5, wood, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, y);
    if (nz > 0.5) {
      if (r > 21.5) return wood;
      const w = (x - y * 0.4 + bob(x * 0.2) * 2 + 60) % 13;
      return w < 2.2 && Math.abs(Math.sin((x + y) * 0.23)) > 0.7 ? lit : water;
    }
    if (Math.abs(z - 6) < 1.1 || Math.abs(z - 12) < 1.2) return hoop;
    const a = ((Math.atan2(y, x) + Math.PI) * 8) % 2;
    return a < 0.14 ? wood2 : wood;
  });
  const put = (x, y, z) => {
    S.ell(x - 1.6, y + 0.8, z, 4.4, 4.4, 5, apple);
    S.ell(x + 1.6, y - 0.8, z, 4.4, 4.4, 5, apple);
    S.rod([x, y, z + 4], [x + 1, y - 1, z + 8], 0.8, 0.8, stem);
    S.ell(x + 3.4, y - 3, z + 7.4, 3, 2, 1.1, leaf);
    S.dot(x - 3, y + 2, z + 2.6, white, 2);
  };
  put(-13, 9, 18 + bob(1));
  put(12, -12, 18 + bob(3));
  put(6 + slide * 9, 8 - slide * 8, 18 + bob(0) + Math.sin(slide * Math.PI) * 2);
  // 顔（手前ななめ向き）
  const hz = 44 - dip * 18, hx = -5 + dip * 2, hy = -5 + dip * 2;
  const F = (side, up, fwd) => [hx + (side + fwd) * 0.707, hy + (fwd - side) * 0.707, hz + up];
  S.group(Rz(-Math.PI / 4), [hx - 5, hy - 5, hz - 16], null, () => S.ell(hx - 5, hy - 5, hz - 16, 16, 8, 8, shirt));
  S.ell(hx, hy, hz, 10, 10, 10, skin);
  S.ell(hx - 3, hy - 3, hz + 3.6, 10, 10, 8.4, hair);
  for (const s of [-1, 1]) {
    const e = F(s * 4.2, 2.6, 9.6);
    if (slide > 0.5) { S.dot(e[0], e[1], e[2], ink, 2); S.dot(e[0], e[1], e[2] - 1, ink, 2); S.dot(e[0], e[1], e[2], white); }
    else { S.line(F(s * 2.4, 2, 10), F(s * 4.2, 3.8, 9.6), ink, true); S.line(F(s * 4.2, 3.8, 9.6), F(s * 6, 2, 9), ink, true); }
    const c = F(s * 6.6, -0.6, 8.4);
    S.dot(c[0], c[1], c[2], cheek, 2);
    const ear = F(s * 9.8, -1, 0);
    S.ell(ear[0], ear[1], ear[2], 2.4, 2.4, 2.8, skin);
  }
  const m = F(0, -2.2, 8.8);
  S.ell(m[0], m[1], m[2], 2.2, 2.2, 2.2, mouth);
  // 水はね
  if (slide > 0.05 && dip > 0.35) {
    for (const d of [[-8, 16, 14], [2, 19, 10], [19, -2, 12], [17, 7, 9], [-17, 8, 8]]) {
      const k = 0.5 + slide * 0.5;
      S.ell(d[0] * k, d[1] * k, 18 + Math.sin(slide * 2.4) * d[2], 1.3, 1.3, 2, drop);
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return apple_bobbing_iso;
}
]);
