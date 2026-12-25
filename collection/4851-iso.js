window.pixelBatch("4851-iso",[
function(){
const kantele_iso = (() => {
  // カンテレ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37, OY = 49, K = 0.742, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#e6c894", 0.42), woodTop = ramp("#f2dcae", 0.4), grain = ramp("#d9b884", 0.4), hole = flat("#4a2c28"), ringC = flat("#8a5a3a");
  const steel = ramp("#9aa8c4"), skin = ramp("#ffc9a4", 0.35), cloth = ramp("#3b5f9e"), cuff = ramp("#f4f0e8", 0.3);
  function build(f, t, S) {
    const beat = Math.floor(f / 12), age = f % 12, which = [2, 5, 1, 4][beat];
    S.vpr(0, 8, [[-32, -7], [-26, -9], [28, -21], [32, -16], [28, 19], [22, 22], [-32, 8]], wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z < 2 ? ringC : wood;
      const d = Math.hypot(x - 8, y - 9);
      if (d < 2.2) return hole;
      for (let k = 0; k < 6; k++) if (Math.hypot(x - 8 - 4.4 * Math.cos(k * TAU / 6), y - 9 - 4.4 * Math.sin(k * TAU / 6)) < 1.7) return ringC;
      return (Math.round(y * 2 + Math.sin(x / 6) * 4) % 11 === 0) ? grain : woodTop;
    });
    S.box(-25, 0, 10, 1.6, 7.5, 2, steel);
    for (let k = 0; k < 7; k++) {
      const a = [-24, -5.4 + k * 1.8, 11], b = [20 + k * 0.8, -15 + k * 4.4, 10];
      const amp = k === which ? [2.4, -2.4, 1.9, -1.9, 1.2, -1.2, 1, -1, 0, 0, 0, 0][age] : 0;
      let prev = a;
      for (let i = 1; i <= 10; i++) {
        const u = i / 10, w = amp * Math.sin(u * Math.PI);
        const q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + w * 0.7, a[2] + (b[2] - a[2]) * u + w * 0.5];
        S.line(prev, q, amp ? "#ffffff" : (k % 2 ? "#6c7ca4" : "#8494bc"), 1);
        prev = q;
      }
      S.cyl(b[0] + 2.5, b[1], 8, 13, 1.8, 1.8, steel);
    }
    const dip = age < 2 ? -3 : age < 4 ? -1.5 : 0;
    const u = 0.6, ax = -24, ay = -5.4 + which * 1.8, bx = 20 + which * 0.8, by = -15 + which * 4.4;
    const hx = ax + (bx - ax) * u, hy = ay + (by - ay) * u;
    S.chain([[hx - 3, hy - 17, 27], [hx - 2, hy - 11, 25]], 3.8, 3.6, cloth);
    S.ell(hx - 2, hy - 9, 24, 3, 3, 2.8, cuff);
    S.ell(hx - 1, hy - 5, 22 + dip * 0.5, 4.4, 4.4, 3, skin);
    S.sharp(2);
    S.chain([[hx + 1, hy - 3, 21 + dip * 0.5], [hx + 1, hy + 1, 19 + dip], [hx, hy + 1, 15 + dip]], 1.8, 1.4, skin);
    S.chain([[hx - 4, hy - 3, 21], [hx - 5, hy, 17]], 1.6, 1.2, skin);
    S.sharp();
    for (let k = 0; k < 6; k++) {
      const a = k * 1.9 + beat, d = 3 + age * 1.4;
      const p = [hx - 2 + Math.cos(a) * d, hy + Math.sin(a) * d, 14 + age * (1 + (k % 3) * 0.6)];
      if (age < 4 && k < 3) S.spark(p, 1, "#8fe4ff");
      else if (age < 10) { S.fx(p, "#c8f6ff"); S.fx(p, "#5fb8f0", 0, 1); }
    }
    S.spark([-30, 2, 28 + (beat % 2) * 2], age < 6 ? 2 : 1, "#8fe4ff");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kantele_iso;
},
function(){
const pata_pata_boards_iso = (() => {
  // ぱたぱた板返し　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 42, OY = 63, K = 0.736, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const PAPER = [ramp("#f2555a"), ramp("#3fa0ea"), ramp("#ffc328", 0.4), ramp("#3fc470"), ramp("#bd6fe0")];
  const wood = ramp("#c99558"), mark = flat("#fff6dc"), band = ramp("#d9455a"), tape = ramp("#f4e3c0", 0.35), skin = ramp("#ffc9a4", 0.35);
  function build(f, t, S) {
    const half = Math.floor(f / 24), boards = [];
    for (let i = 0; i < 5; i++) {
      const age = (f % 24) - i * 3 - 2, p = Math.max(0, Math.min(1, age / 9));
      const x = (i % 2) * 2 + 5 * Math.sin(Math.PI * p) + Math.sin(t * TAU + i * 0.9) * 1.2;
      boards.push({ x, z: 52 - i * 12.5, a: Math.PI * (half + p), p, i });
    }
    for (let i = 0; i < 4; i++) {
      const a = boards[i], b = boards[i + 1];
      for (const o of [-10, 10]) S.chain([[a.x + o, 0, a.z], [b.x + o, 0, b.z]], 1.3, 1.3, tape);
      S.chain([[a.x, 0, a.z], [b.x, 0, b.z]], 1.3, 1.3, band);
    }
    for (const b of boards) {
      S.xf(Rx(b.a), [0, 0, 0], [b.x, 0, b.z]);
      S.box(0, 0, 0, 15, 2.2, 5.2, wood, (x, y, z, nx, ny) => {
        if (Math.abs(ny) < 0.5) return wood;
        const side = ny > 0 ? 0 : 1, v = side ? -z : z, c = PAPER[(b.i + side * 2) % 5];
        if (Math.abs(x) > 13.2 || Math.abs(v) > 4) return wood;
        const d = side ? Math.abs(x) + Math.abs(v) * 1.3 : Math.hypot(x, v * 1.2);
        if (d < 1.4) return c;
        if (d < 4.6) return mark;
        if (Math.abs(Math.abs(x) - 9) < 1.2 && Math.abs(v) < 1.2) return mark;
        return c;
      });
      S.xf(null);
      if (b.p > 0.3 && b.p < 0.75) S.spark([b.x + 19, 0, b.z + 3], 1, "#ffe466");
    }
    const top = boards[0], lift = (f % 24) < 6 ? 1 : 0, x = top.x - 16, z = 56 + lift;
    S.chain([[x - 9, 1, z + 4], [x - 3, 2, z + 2], [x + 2, 3, z]], 2.8, 1.8, skin);
    S.chain([[x - 9, 3, z - 3], [x - 2, 4, z - 5], [x + 2, 3, z - 4]], 2.4, 1.7, skin);
    S.ell(x - 10, 2, z + 2, 3.8, 3.8, 3.8, band);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pata_pata_boards_iso;
},
function(){
const airstair_truck_iso = (() => {
  // 空港のタラップ車　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 60, K = 0.733, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#e4eaf8", 0.42), blue = ramp("#2f7fd0"), dark = ramp("#3f4868"), metal = ramp("#c7d2ee"), steel = ramp("#5d6788");
  const glass = ramp("#63b4dc", 0.45), glint = flat("#dffaff"), tire = ramp("#35304a"), amber = ramp("#ffae10", 0.35), amberOn = ramp("#ffe466", 0.2), red = flat("#ff5a4a");
  function build(f, t, S) {
    const lift = 5 - 5 * Math.cos(t * TAU), top = 30 + lift;
    S.box(0, -2, 8.5, 10, 31, 4.5, white, (x, y, z) => (z > 7 && z < 9.6 ? blue : z <= 6 ? dark : y < -30 && Math.abs(x) > 5 && z > 9 ? red : white));
    S.box(0, 24, 20, 10, 9, 9, white, (x, y, z, nx, ny, nz) => {
      if (z > 19 && z < 27) {
        if (ny > 0.5 && Math.abs(x) < 8) return x + z > 24 && x + z < 27 ? glint : glass;
        if (nx > 0.5 && y > 18 && y < 31) return y - z > 4 && y - z < 7 ? glint : glass;
      }
      if (nx > 0.5 && z < 19 && Math.abs(y - 21) < 0.6) return dark;
      if (ny > 0.5 && z < 16 && Math.abs(x) > 5) return amberOn;
      return z < 14 ? blue : white;
    });
    for (const x of [-10, 10]) for (const y of [-22, 22]) S.disc(0, x - 2.6, x + 2.6, y, 6.5, 6.5, tire, (lx, ly, lz) => {
      const dy = ly - y, dz = lz - 6.5, d = Math.hypot(dy, dz);
      if (d > 3.2) return tire;
      return Math.hypot(dy - Math.cos(t * TAU) * 1.7, dz - Math.sin(t * TAU) * 1.7) < 0.9 ? dark : metal;
    });
    const stair = y => 16 + (top - 16) * (13 - y) / 34;
    S.cyl(0, -13, 12, stair(-13) - 3, 2.8, 2.8, steel);
    S.cyl(0, -13, stair(-13) - 8, stair(-13) - 2, 1.6, 1.6, metal);
    for (let k = 0; k < 8; k++) {
      const y = 12 - k * 4.4, z = stair(y);
      S.box(0, y - 1, z - 2, 8, 2.4, 2, white, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? (ly > y ? glint : dark) : white));
    }
    for (const x of [-8.6, 8.6]) S.xpr(x - 0.9, x + 0.9, [[14, stair(14) - 5], [-22, stair(-22) - 5], [-22, stair(-22) - 1], [14, stair(14) - 1]], blue);
    S.box(0, -26, top - 2, 9.5, 5, 2, white);
    for (const x of [-9, 9]) {
      for (let y = 12; y >= -22; y -= 11) S.line([x, y, stair(y)], [x, y, stair(y) + 11], "#c7d2ee", x > 0 ? 3 : 1);
      S.line([x, -30, top], [x, -30, top + 11], "#c7d2ee", 2);
      S.chain([[x, 13, stair(13) + 11], [x, -22, top + 11], [x, -30, top + 11]], 1.05, 1.05, metal);
    }
    const on = Math.floor(f / 4) % 3;
    S.cyl(0, 24, 29, 31, 4, 4, dark);
    S.ell(0, 24, 32, 3.4, 3.4, 3.8, on === 1 ? amberOn : amber);
    if (on === 1) { S.spark([0, 24, 37], 2, "#fff6a0"); }
    else for (let k = 5; k < 9; k++) { S.fx([0, 24, 33], "#ffd83a", on ? k : -k, -(k >> 1)); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return airstair_truck_iso;
},
function(){
const photo_studio_retro_iso = (() => {
  // 町の写真館　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 42, OY = 53, K = 0.75, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wall = ramp("#a4dcb8", 0.4), trim = ramp("#f6f0dc", 0.35), roof = ramp("#cc5864", 0.45), tile = ramp("#a83c50", 0.45), frameW = ramp("#8a5638");
  const brick = ramp("#c0644a"), door = ramp("#b86a48"), pane = ramp("#8ccadc", 0.35), backA = flat("#5c4270"), backB = flat("#76527c"), flashC = flat("#fffbe0"), fade = flat("#c79ab0");
  const gold = flat("#ffd448"), paper = flat("#f8e8c8"), hairC = flat("#5a3428"), skinC = flat("#ffc9a4"), redC = flat("#e0563e"), blueC = flat("#3f7fc0");
  const bush = ramp("#35945a"), pink = flat("#ff7a9a"), yellow = flat("#ffe466"), stone = ramp("#c4bcd0"), black = flat("#2a2438");
  function build(f, t, S) {
    const flash = (f >= 10 && f < 16) ? f - 10 : (f >= 34 && f < 38) ? f - 32 : -1;
    S.box(0, 3, 1.5, 22, 22, 1.5, stone);
    S.box(0, 0, 17, 19, 15, 14, wall, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        if (Math.abs(x) > 17 || z > 29) return trim;
        if (x > -16 && x < 4 && z > 8 && z < 27) {
          if (x < -15 || x > 3 || z < 9.4 || z > 25.6) return frameW;
          for (const [cx, cz, shirt] of [[-10.5, 17, redC], [-1.5, 19, blueC]]) {
            const dx = x - cx, dz = z - cz;
            if (Math.abs(dx) < 4 && Math.abs(dz) < 5.6) {
              if (Math.abs(dx) > 2.9 || Math.abs(dz) > 4.4) return gold;
              if (Math.hypot(dx, dz - 0.4) < 1.9) return dz > 1 ? hairC : skinC;
              return dz < -1.4 ? shirt : paper;
            }
          }
          return flash >= 0 && flash < 3 ? flashC : flash >= 3 ? fade : x + z > 14 ? backB : backA;
        }
        if (x > 7 && x < 15 && z < 23) {
          if (x > 8.4 && x < 13.6 && z > 13 && z < 21) return Math.abs(x + z - 29) < 1 ? flashC : pane;
          if (Math.abs(x - 9) < 0.9 && Math.abs(z - 10.5) < 0.9) return yellow;
          return door;
        }
        return z % 5 < 1 ? wall.slice().reverse().slice(2).concat(wall.slice(3)) : wall;
      }
      if (nx > 0.5) {
        if (Math.abs(y) > 13 || z > 29) return trim;
        if (Math.abs(y) < 7 && z > 11 && z < 24) {
          if (Math.abs(y) > 5.6 || z < 12.4 || z > 22.6 || Math.abs(y) < 0.7) return trim;
          return flash >= 0 && flash < 3 ? flashC : pane;
        }
        return z % 5 < 1 ? trim : wall;
      }
      return wall;
    });
    S.fpr(-17, 18, [[-23, 30], [23, 30], [0, 50]], roof, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        const d = Math.hypot(x, z - 38.5);
        if (d < 2.2) return pane;
        if (d < 4.6) return Math.abs(z - 38.5) < 2.4 ? black : pane;
        if (d < 6.2) return trim;
        if (z < 32) return trim;
        return (50 - z) - Math.abs(x) * 0.87 < 3 ? trim : wall;
      }
      return ((z % 4 < 1) || (Math.floor((y + Math.floor(z / 4) * 3) / 1) % 6 === 0)) ? tile : roof;
    });
    S.box(11, -7, 45, 3.5, 3.5, 7, brick, (x, y, z) => (z > 49 ? trim : brick));
    for (let i = 0; i < 4; i++) {
      const x0 = 5.5 + i * 3.2, c = i % 2 ? trim : ramp("#d2505a");
      S.xpr(x0, x0 + 3.2, [[14, 27], [22, 22.5], [22, 24.5], [14, 30]], c);
    }
    for (const x of [-18, -12, 19]) {
      S.ell(x, 19, 5.5, 3.6, 3.6, 3.2, bush);
      S.dot([x + 1, 22, 7], x === -12 ? "#ffe466" : "#ff7a9a", 0, 0, 6);
    }
    if (flash >= 0) {
      if (flash < 4) S.spark([-6, 16, 18], 7 - flash, "#fff6a0");
      else S.spark([-12, 16, 24], 1, "#ffffff");
      if (flash < 3) for (let k = 3; k < 6; k++) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) S.fx([-6, 16, 18], "#ffffff", a * k, b * k);
    }
    S.spark([-20, 4, 49], (f % 24 < 12) ? 1 : 2, "#ffe466");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return photo_studio_retro_iso;
},
function(){
const anvil_cloud_iso = (() => {
  // かなとこ雲　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 61, K = 0.731, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const top = ramp("#dbe4f6", 0.45), mid = ramp("#c4cee8", 0.45), low = ramp("#8b94bc", 0.45), glow = ramp("#fff6c0", 0.25);
  function build(f, t, S) {
    const b = Math.sin(t * TAU), b2 = Math.cos(t * TAU);
    const zap = (f >= 8 && f < 14) || (f >= 30 && f < 36), lit = zap && f % 3 !== 2;
    const puff = (x, y) => (Math.sin(x * 0.34 + y * 0.12) + Math.sin(y * 0.4 - x * 0.16 + t * TAU) > 1.15 ? mid : top);
    S.sharp(14);
    for (let k = 0; k < 9; k++) {
      const q = k * TAU / 9 + 0.3, r = 22 + (k % 2) * 3;
      S.ell(Math.cos(q) * r, Math.sin(q) * r, 51.5, 6.5, 6.5, 2.8 + (k % 3) * 0.4, top);
    }
    S.ell(0, 0, 52, 26 + b, 23, 3.6, top, puff);
    S.ell(-13, 11, 52, 15, 14, 3.4, top);
    S.ell(14 + b, -11, 52, 15, 13, 3.2, top);
    S.ell(-2, 1, 55, 14, 13, 4.5, top, puff);
    S.ell(8, -5, 55, 8, 8, 3.6, top);
    S.ell(0, 0, 48, 17, 17, 4.5, mid);
    S.ell(0, 0, 44, 11, 11, 6, mid);
    S.ell(0, 0, 37, 8.5 + b * 0.6, 8.5, 8, mid);
    S.ell(-3, 3, 31, 9, 9, 7 + b2 * 0.6, mid);
    S.ell(3, -3, 26, 9.5 - b * 0.4, 9.5, 7, mid);
    for (const [x, y, z, r, m] of [[-10, 10, 17 + b * 0.5, 8, mid], [10, -10, 17 - b * 0.5, 8, low], [0, 2, 19, 11, mid], [-5, -6, 17, 9, low], [8, 5, 15, 8, low]]) {
      S.ell(x, y, z, r, r, r * 0.66, m);
      if (lit) S.ell(x, y, z, r + 0.2, r + 0.2, r * 0.66 + 0.2, glow, (lx, ly, lz) => (Math.hypot(lx - 8, ly - 8, lz - 16) < 9 ? glow : null));
    }
    for (let k = 0; k < 11; k++) {
      const x = -12 + (k * 7) % 23, y = 11 - k * 2.2, ph = (f * 1.5 + k * 5) % 12;
      S.fline([x, y, 10 - ph], [x - 1, y - 0.2, 5 - ph], "#4f8fe0");
      S.fx([x - 1, y - 0.2, 4 - ph], "#9fd4ff");
    }
    if (zap) {
      const pts = f < 20 ? [[10, 8, 21], [6, 14, 9], [11, 11, 8], [7, 15, -5]] : [[10, 2, 23], [15, -1, 11], [12, 4, 10], [17, -1, -3]];
      for (let i = 0; i < 3; i++) {
        S.fline(pts[i], pts[i + 1], "#a86800", -1, 0); S.fline(pts[i], pts[i + 1], "#a86800", 2, 0);
        S.fline(pts[i], pts[i + 1], "#ffd830", 1, 0); S.fline(pts[i], pts[i + 1], "#fffbd0");
      }
      S.spark(pts[3], 2, "#ffe466");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return anvil_cloud_iso;
},
function(){
const moussaka_iso = (() => {
  // ムサカ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52, K = 0.75, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const plate = ramp("#b8c0dc", 0.4), plateIn = ramp("#d0d8ee", 0.35), cream = ramp("#fff0c4", 0.3), crust = ramp("#b98850"), meat = ramp("#b0482a"), meatHi = ramp("#e07a48");
  const egg = ramp("#6a2a7a"), pulp = ramp("#e8d49a", 0.4), deep = ramp("#4a1a58"), gold = ramp("#ffe29a", 0.4), brown = ramp("#e8a23c"), burnt = ramp("#b8661c"), leaf = ramp("#35944a");
  function build(f, t, S) {
    S.cyl(0, 0, 0, 3, 28, 31, plate, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 24 ? plateIn : plate));
    S.box(0, 0, 14, 16, 16, 11, pulp, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        for (const [a, b, r] of [[-8, -6, 4.4], [6, -9, 4], [9, 6, 4.6], [-4, 9, 3.6], [-11, 5, 2.6], [1, 0, 2.6]]) {
          const d = Math.hypot(x - a, y - b);
          if (d < r * 0.55) return burnt;
          if (d < r) return brown;
        }
        return gold;
      }
      const u = nx > 0.5 ? y : x, d = 25 - z + ((((Math.round(u) * 7) % 11) + 11) % 11 < 4 ? 1 : 0);
      if (d < 4) return cream;
      if (d < 6) return gold;
      if (d < 7) return crust;
      if (d < 11) return ((Math.round(u * 5 + z * 3) % 13) + 13) % 13 === 0 ? meatHi : meat;
      if (d < 15) return d >= 11 && d < 12 || d >= 14 ? egg : pulp;
      if (d < 19) return meat;
      return d < 21 ? egg : deep;
    });
    [[-7, -7], [8, -2], [-10, 6], [4, 9], [10, -11]].forEach(([x, y], k) => {
      const a = (f + k * 7) % 16, p = [x, y, 25];
      if (a < 4) S.dot(p, "#fff8dc");
      else if (a < 10) S.ell(x, y, 25, 2, 2, 1.4 + (a - 4) * 0.2, cream);
      else if (a < 12) for (const [dx, dy] of [[-2, -2], [2, -2], [0, -3]]) S.fx(p, "#fff8dc", dx, dy);
    });
    S.ell(-1, 0, 27, 5.6, 2.8, 1.6, leaf);
    S.ell(3, -3, 28, 2.6, 4, 1.5, leaf);
    S.line([-5, 0, 29], [3, 0, 29], "#a8e88c", 2);
    for (let k = 0; k < 3; k++) {
      const x = -9 + k * 8, y = 4 - k * 6, ph = (f + k * 16) % 48;
      for (let d = 0; d < 7; d++) {
        const p = [x, y, 30 + ph / 4 + d * 1.4], dx = Math.round(Math.sin((d + ph / 3) * 0.7) * 1.8);
        S.fx(p, "#ffffff", dx, 0); S.fx(p, "#b8c4e0", dx + 1, 0);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return moussaka_iso;
},
function(){
const umibozu_iso = (() => {
  // 海坊主　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53, K = 0.75, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const sea = ramp("#2a6fb0"), seaMid = ramp("#1c4c86"), seaDeep = ramp("#12305c"), foam = ramp("#bfeaff", 0.3), crest = ramp("#4a9cd4");
  const body = [C("#0c0a18"), C("#1c1830"), C("#2c2648"), C("#484270"), C("#8a88c0")], rim = flat("#7a5a10"), eye = ramp("#ffd418", 0.35), pupil = flat("#1a1020"), mouth = flat("#05040c");
  function build(f, t, S) {
    const rise = 4 * Math.sin(t * TAU), ph = t * TAU * 2;
    S.cyl(0, 0, 0, 10, 29, 31, sea, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y), w = Math.sin(r * 0.55 - ph + Math.sin(Math.atan2(y, x) * 5) * 0.8);
        return w > 0.82 ? foam : w > 0.35 ? crest : w < -0.6 ? seaMid : sea;
      }
      const s = 10 - z + Math.sin(Math.atan2(y, x) * 9 + ph) * 1.6;
      return s < 1.6 ? foam : s < 4 ? sea : s < 7 ? seaMid : seaDeep;
    });
    const cz = 22 + rise;
    S.ell(0, 0, cz, 17, 17, 25, body);
    const blink = f >= 30 && f < 33, a0 = Math.PI / 4;
    for (const s of [-1, 1]) {
      const a = a0 + s * 0.46, x = Math.cos(a) * 15.6, y = Math.sin(a) * 15.6, z = cz + 6;
      if (blink) { S.line([x + 2.5 + s * -2, y + 2.5 + s * 2, z], [x + 2.5 + s * 2, y + 2.5 + s * -2, z], "#ffd830", 4); continue; }
      S.ell(x, y, z, 5, 5, 5.4, rim);
      S.ell(x + 1.1, y + 1.1, z, 4.6, 4.6, 4.8, eye);
      const e = [x + 4.6, y + 4.6, z + 4.6];
      for (let j = -1; j <= 2; j++) for (let i = -1; i <= 0; i++) S.dot(e, "#1a1020", i - s, j, 9);
      S.dot(e, "#ffffff", -2 - s, -2, 10); S.dot(e, "#ffffff", -2 - s, -1, 10);
    }
    S.ell(12.2, 12.2, cz - 5, 3.2, 3.2, 2.2, mouth);
    S.line([8, -6, cz + 21], [2, -11, cz + 20], "#c8c8f0", 6);
    for (let k = 0; k < 14; k++) {
      const q = k * TAU / 14 + 0.2, r = 19 + Math.sin(ph + k * 2) * 1.6, h = 2.6 + 1.6 * Math.sin(ph + k * 1.7);
      S.ell(Math.cos(q) * r, Math.sin(q) * r, 10, 4.2, 4.2, h, crest, (x, y, z) => (z > 10 + h * 0.55 ? foam : null || crest));
    }
    for (let k = 0; k < 7; k++) {
      const a = (f + k * 7) % 24, q = a0 + (k % 2 ? 1.9 : -1.9) + (k % 3) * 0.2, r = 22 + a * 0.3;
      const p = [Math.cos(q) * r, Math.sin(q) * r, 13 + a * 1.2 - a * a * 0.05];
      S.fx(p, "#ffffff"); if (a < 12) S.fx(p, "#7fc8f0", 0, 1);
    }
    S.spark(f % 16 < 8 ? [-22, 8, 40] : [8, -24, 44], 1, "#8c9ce0");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return umibozu_iso;
},
function(){
const peacock_spider_iso = (() => {
  // クジャクハエトリグモ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41, OY = 54, K = 0.767, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const fur = ramp("#806058"), furHi = ramp("#a88470", 0.45), leg = ramp("#8a6a60"), dark = ramp("#4a3440"), tip = ramp("#f4f0ff", 0.25);
  const orange = ramp("#ff8a20", 0.35), red = ramp("#e84828", 0.4), yellow = ramp("#ffd848", 0.35), blueA = ramp("#2a8ce8"), teal = ramp("#30d8c0", 0.4), mint = ramp("#90f8e0", 0.3), violet = ramp("#7a2a9a");
  const eyeC = ramp("#22142e", 0.4), eyeLo = flat("#4c3470"), palp = ramp("#e8d8c8", 0.4), blush = flat("#ff8a80");
  function build(f, t, S) {
    const bob = Math.sin(t * TAU * 4), tilt = 0.14 * Math.sin(t * TAU * 2), step = Math.floor(f / 6) % 2;
    const fan = [[24, 8], [-24, 8]];
    for (let i = 0; i <= 10; i++) { const q = Math.PI - i * Math.PI / 10; fan.splice(fan.length, 0, [Math.cos(q) * 32, 13 + Math.sin(q) * 34]); }
    S.fpr(-10, -5, fan, orange, (x, y, z) => {
      const a = Math.atan2(z - 13, x) - tilt, r = Math.hypot(x, (z - 13) * 0.9);
      const s = Math.abs(Math.sin(a * 6));
      if (r > 29.5) return tip;
      if (r > 25) return s > 0.6 ? red : orange;
      if (r > 23) return yellow;
      if (r > 16) return s > 0.75 ? orange : s > 0.45 ? teal : blueA;
      if (r > 13.5) return mint;
      return s > 0.6 ? red : violet;
    });
    for (let k = 0; k < 9; k++) {
      const a = 0.22 + k * 0.34 - tilt, r = k % 2 ? 20 : 27, tw = (Math.floor(f / 3) + k) % 4;
      if (tw < 2) S.spark([Math.cos(a) * r, -4, 13 + Math.sin(a) * r / 0.9], tw === 0 ? 1 : 0, "#d8fff8");
    }
    S.ell(0, -3, 14 + bob, 10, 9, 8, furHi, (x, y, z) => (Math.abs(z - 18 - bob) < 1.3 && Math.abs(x) > 2 ? red : furHi));
    S.ell(0, 5, 14 + bob, 13, 9, 11, fur, (x, y, z) => (z > 22 + bob && Math.abs(x) > 3 && Math.abs(x) < 10 ? red : fur));
    for (const s of [-1, 1]) {
      const up = (s < 0) === (step === 0);
      const tipP = [s * 27, 14, up ? 36 : 24];
      S.chain([[s * 9, 9, 13 + bob], [s * 22, 13, up ? 27 : 18], tipP], 2, 1.5, dark);
      S.ell(tipP[0], tipP[1], tipP[2] + 1.5, 2.2, 2.2, 2.2, tip);
      [[18, 8, 22, 15], [17, -1, 24, 1], [12, -8, 17, -12]].forEach(([kx, ky, fx, fy], i) => {
        const l = (i + step + (s > 0 ? 1 : 0)) % 2 ? 2.5 : 0;
        S.chain([[s * 8, ky * 0.4, 11 + bob], [s * kx, ky, 13 + l], [s * fx, fy, 1.5 + l]], 2, 1.2, leg);
      });
    }
    S.sharp(2);
    for (const s of [-1, 1]) {
      S.ell(s * 5.6, 12.4, 16.5 + bob, 5.4, 4, 5.6, eyeC, (x, y, z) => (z < 14 + bob ? eyeLo : eyeC));
      S.dot([s * 5.6 - 1.5, 16.6, 19 + bob], "#ffffff", 0, 0, 6); S.dot([s * 5.6 - 1.5, 16.6, 19 + bob], "#ffffff", 1, 0, 6);
      S.dot([s * 5.6 - 1.5, 16.6, 19 + bob], "#ffffff", 0, 1, 6); S.dot([s * 5.6 + 2, 16.6, 15 + bob], "#b8d8ff", 0, 0, 6);
      S.ell(s * 11.8, 8.6, 20 + bob, 2.2, 2.2, 2.2, eyeC);
      S.dot([s * 11.8 - 0.6, 11, 21 + bob], "#ffffff", 0, 0, 3);
      S.ell(s * 3, 14, 7.5 + bob + (step ? 0.6 * s : -0.6 * s), 2.4, 2.4, 3.6, palp);
      S.ell(s * 10.6, 12, 10.5 + bob, 1.8, 1.4, 1.1, blush);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return peacock_spider_iso;
},
function(){
const laksa_iso = (() => {
  // ラクサ麺　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 63, K = 0.805, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bowl = ramp("#4a88d8"), lip = ramp("#eef2fc", 0.35), soup = ramp("#f0701c", 0.4), soupHi = ramp("#fc9428", 0.35), noodle = ramp("#fff0c8", 0.35), oil = flat("#ffd060"), chili = ramp("#e83028");
  const white = ramp("#fffdf6", 0.3), yolk = ramp("#ffb018", 0.35), shrimp = ramp("#ee5a28"), belly = ramp("#fff0e0", 0.3), herb = ramp("#48a848"), stick = ramp("#c8743c"), stick2 = ramp("#8c4424");
  function build(f, t, S) {
    const lift = 3 * Math.sin(t * TAU);
    S.cyl(0, 0, 0, 4, 12, 13, bowl);
    S.cyl(0, 0, 3, 22, 15, 29, bowl, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        if (r > 25.5) return lip;
        const n = Math.sin((x + y) * 0.22) * 4 + (x - y) * 0.75;
        if (x + y > -18 && x + y < 16 && ((Math.round(n) % 6) + 6) % 6 === 0 && Math.abs(x - y) < 28) return noodle;
        return Math.hypot(x + 6, y - 4) < 14 ? soupHi : soup;
      }
      if (z > 19) return lip;
      if (z > 14 && z < 16) return lip;
      const a = Math.atan2(y, x) * 24.5, dx = ((a % 9) + 9) % 9 - 4.5;
      return Math.hypot(dx, z - 10) < 2.2 ? (Math.hypot(dx, z - 10) < 0.9 ? bowl : lip) : bowl;
    });
    for (const [x, y] of [[-18, 2], [-4, 18], [16, 10], [20, -8], [2, -10]]) { S.dot([x, y, 22], "#ffd060"); S.dot([x, y, 22], "#d8381c", 1, 0); }
    S.ell(8, -13, 23.5, 8.5, 7, 3.6, white);
    S.ell(8, -13, 26, 4.4, 3.8, 2.4, yolk);
    S.dot([7, -13, 29], "#ffffff");
    for (let i = 0; i <= 14; i++) {
      const a = 1.4 + i * 0.28, r = 4.4 - i * 0.14;
      S.ell(-8 + Math.cos(a) * 9, 13 + Math.sin(a) * 8, 24, r, r, r * 0.9, i % 4 === 3 ? belly : shrimp);
    }
    S.ell(-4, 5, 23.5, 4, 2, 1.6, shrimp);
    S.dot([-4, 6, 27], "#2a1020");
    for (const [x, y, rx, ry] of [[12, 10, 5, 3], [17, 3, 3, 4], [-14, -8, 3.6, 3]]) {
      S.ell(x, y, 23, rx, ry, 2, herb);
      S.line([x - rx * 0.6, y, 25], [x + rx * 0.6, y, 25], "#1c5a28", 2);
    }
    S.ell(20, -5, 23, 2.6, 2, 1.4, chili);
    S.box(3, 18, 23, 1.6, 1.6, 1.2, chili);
    const hz = 44 + lift;
    for (let k = 0; k < 5; k++) {
      let prev = null;
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, z = 22 + (hz - 22) * u;
        const q = [-9 + k * 2.6 + Math.sin(z * 0.4 + k * 1.7 - t * TAU * 2) * 1.2, -3 - k * 1.4, z];
        if (prev) S.chain([prev, q], 0.9, 0.9, noodle);
        prev = q;
      }
    }
    S.chain([[-15, 1, hz - 1], [8, -16, hz + 10 + lift * 0.5]], 1, 1.8, stick);
    S.chain([[-12, -7, hz + 3], [13, -12, hz + 6 + lift * 0.5]], 1, 1.8, stick2);
    for (let k = 0; k < 2; k++) {
      const x = k ? 8 : -20, y = k ? -23 : 4, ph = (f + k * 24) % 48;
      for (let d = 0; d < 11; d++) {
        const p = [x, y, 27 + d * 1.5 + ph / 6], dx = Math.round(Math.sin(d * 0.65 - t * TAU * 3 + k * 2) * (1 + d * 0.22));
        if (d < 11 - ph / 12) { S.fx(p, "#ffffff", dx, 0); S.fx(p, "#b8c4e0", dx + 1, 0); }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return laksa_iso;
},
function(){
const cave_explorer_iso = (() => {
  // 洞窟探検家　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39, OY = 69, K = 0.825, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const suit = ramp("#ec8a2c"), suitD = ramp("#c4621c"), mud = ramp("#6c4428"), strap = ramp("#54607c"), belt = ramp("#4a3428"), buckle = flat("#ffd048");
  const boot = ramp("#4c3024"), skin = ramp("#ffc49c", 0.35), helm = ramp("#ffc81c", 0.42), helmD = ramp("#e49c08"), lampC = ramp("#8490ac"), bulb = flat("#fff8b0"), glove = ramp("#74503c"), rope = ramp("#d8a860"), ropeD = ramp("#a87438"), ink = flat("#2a1828");
  function build(f, t, S) {
    const dir = Math.sin(t * TAU), bob = f % 24 < 12 ? 0 : 1, sway = Math.sin(t * TAU) * 1.2;
    const ry = -13 + sway, rx = 14 - sway;
    for (let i = 0; i < 24; i++) {
      const z = i * 3;
      S.chain([[rx + Math.sin(i * 0.3 + t * TAU) * 0.8, ry, z], [rx + Math.sin((i + 1) * 0.3 + t * TAU) * 0.8, ry, z + 3]], 1.5, 1.5, i % 2 ? rope : ropeD);
    }
    S.xf(Rz(Math.PI / 4));
    for (const s of [-1, 1]) {
      S.chain([[0, s * 5, 17], [1, s * 6, 6]], 4.2, 3.8, s < 0 ? suit : suitD);
      S.ell(3, s * 6.4, 3.4, 7, 4.6, 3.6, boot);
    }
    S.ell(0, 0, 24 + bob, 10, 11, 12, suit, (x, y, z) => {
      if (z < 18 + bob && z > 14.5 + bob) return x > 6 && Math.abs(y) < 3 ? buckle : belt;
      if (x > 3 && Math.abs(Math.abs(y) - 5) < 1.2 && z > 18) return strap;
      if (Math.hypot(y + 6, z - 21) < 2.6 || Math.hypot(y - 4, z - 13) < 3 || Math.hypot(y - 8, z - 29) < 1.8) return mud;
      return suit;
    });
    S.box(-10, 0, 27 + bob, 4, 7, 8, belt);
    S.xf(null);
    const yaw = Math.PI / 4 + dir * 0.55, hz = 46 + bob;
    S.xf(Rz(yaw), [0, 0, hz]);
    S.ell(0, 0, hz, 11, 11.5, 10.5, skin, (x, y, z) => {
      if (x > 5) {
        const dz = z - hz, ay = Math.abs(y);
        if (ay > 2.6 && ay < 5.4 && dz > -2 && dz < 2.4) return ay < 4 && dz > 0.6 ? bulb : ink;
        if (dz > -6 && dz < -4.4 && ay < 2.4) return mud;
        if (Math.hypot(y - 7, dz + 4) < 2) return mud;
      }
      return skin;
    });
    S.ell(-1, 0, hz + 7, 12.6, 12.8, 9, helm, (x, y, z) => (z < hz + 5 ? null : helm));
    S.cyl(-1, 0, hz + 4.6, hz + 6, 13.4, 13, helmD);
    S.disc(0, 10, 14, 0, hz + 10, 4, lampC, (x, y, z, nx) => (nx > 0.5 && Math.hypot(y, z - hz - 10) < 2.6 ? bulb : lampC));
    const lamp = [14.5, 0, hz + 10];
    const reach = 8 + Math.round(Math.abs(dir) * 12);
    for (let d = 2; d < reach; d++) for (let k = -Math.floor(d * 0.3) - 1; k <= d * 0.3 + 1; k++) {
      if ((d + k) % 2) continue;
      S.fx([lamp[0] + d * 1.25, k * 1.6, lamp[2] - d * 0.15], Math.abs(k) > d * 0.3 - 0.5 ? "#ffd848" : "#fff4a0");
    }
    S.xf(null);
    S.sharp(3);
    S.chain([[-4, 10, 30 + bob], [5, 14, 20], [rx - 2, ry + 3, 21]], 3.4, 3, suit);
    S.chain([[6, -7, 30 + bob], [rx - 1, ry + 2, 32]], 3.2, 2.8, suitD);
    S.ell(rx, ry, 22, 3.6, 3.6, 3.4, glove);
    S.ell(rx, ry, 32, 3.6, 3.6, 3.4, glove);
    for (const [x, y, o] of [[-16, 14, 0], [18, -20, 24], [-6, 22, 34]]) {
      const a = (f + o) % 24, p = [x, y, 62 - a * a * 0.12];
      if (a < 22) {
        S.fx(p, "#dff6ff"); for (const [dx, dy, c] of [[0, 1, "#5cc0f4"], [0, -1, "#5cc0f4"], [-1, 1, "#5cc0f4"], [1, 1, "#2a7cc4"], [0, 2, "#2a7cc4"]]) S.fx(p, c, dx, dy);
      } else for (const [dx, dy] of [[-3, 0], [3, 0], [-2, -2], [2, -2]]) S.fx([x, y, 2], "#5cc0f4", dx, dy);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cave_explorer_iso;
}
]);
