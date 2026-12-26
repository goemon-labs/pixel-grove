window.pixelBatch("5211-iso",[
function(){
const soxhlet_extractor_iso = (() => {
  // ソックスレー抽出器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 33.654, OY = 63.692, K = 0.846, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const glass = ramp("#c4dcf8", 0.45), edge = ramp("#8fb0e0", 0.45), liq = ramp("#4fc04e", 0.5), metal = ramp("#98a2c0", 0.55);
  const paper = ramp("#f4ead2", 0.35), hi = flat("#e0ffb0"), white = flat("#ffffff"), speck = flat("#8a6a3a"), coil = flat("#4580dc");
  function build(f, S) {
    const level = f < 34 ? sm(f, 0, 34) : 1 - sm(f, 34, 40);
    const ly = 27 + 14 * (0.12 + 0.88 * level);
    const dump = f >= 34 && f < 42;
    S.push(Rz(-0.5));
    S.box(8, -3, 1.5, 17, 11, 2, metal);
    S.cyl(19, -7, 3, 61, 1.8, 1.8, metal);
    S.rod([19, -7, 36], [5, 0, 36], 1.6, 1.6, metal);
    // 丸底瓶
    S.ell(0, 0, 14, 13, 13, 11.5, glass, (lx, y, lz) => {
      const s = 14 + Math.sin(lx * 0.6 + f * TAU / 12) * 0.7;
      if (lz < s) return lz > s - 1.2 ? hi : liq;
      if (lx < -5 && lz > 17 && lz < 21 && y > 6) return white;
    });
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 3) % 12) / 12;
      S.dot([-6 + i * 3.5, 11, 5 + u * 8], "#e0ffb0", 8);
    }
    S.cyl(0, 0, 23, 28, 4.5, 4.5, glass);
    // 抽出筒
    S.cyl(0, 0, 27, 45, 9, 9, glass, (lx, y, lz, nx, ny, nz) => {
      if (nz > 0.9) return edge;
      const u = (lx - y) / 12.7;
      if (Math.abs(u) < 0.55 && lz > 29 && lz < 42) {
        if (lz < ly && (Math.floor(lx - y + lz) & 1)) return liq;
        if (lz > 40.8) return white;
        if ((Math.floor(u * 9 + 20) * 7 + Math.floor(lz) * 3) % 17 === 0) return speck;
        return paper;
      }
      if (lz < ly) return lz > ly - 1.2 ? hi : liq;
      if (u > -0.82 && u < -0.68) return white;
    });
    // 蒸気の側管（左）
    S.tube([[-9, 3, 18], [-15, 2, 23], [-15, 2, 39], [-8, 1, 43]], 2.3, 2.3, glass);
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 6) % 24) / 24;
      S.ball([-15 + 2.4, 4.2, 22 + 18 * u], 1.2, i % 2 ? flat("#ffffff") : flat("#8fb0e0"));
    }
    // サイフォン管（右手前）
    const sip = [[7, 6, 30], [12, 8, 31], [13, 8, 40], [15, 8, 39], [15, 8, 23], [10, 7, 18]];
    S.tube(sip, 1.5, 1.5, glass, (dump || level > 0.75) ? () => ((Math.floor(f / 2)) % 2 ? liq : ramp("#9ae45c", 0.4)) : undefined);
    if (dump) for (let i = 0; i < 3; i++) S.ball([9 - i, 8, 21 - ((f + i * 2) % 6)], 1.1, liq);
    // 冷却管
    S.cyl(0, 0, 45, 47, 10.5, 10.5, edge);
    S.cyl(0, 0, 47, 62, 6.5, 6.5, glass, (lx, y, lz, nx, ny, nz) => {
      if (nz > 0.9) return edge;
      const u = (lx - y) / 9.2;
      if (Math.abs(u) < 0.7 && ((lz - u * 2.2) % 4 + 4) % 4 < 1.2) return coil;
      if (Math.abs(u) < 0.22) return white;
    });
    for (let y = 50; y < 62; y += 4) S.dot([4.6 - 1.4 * (f % 9) / 9, 4.6 - 0.2, y + (f % 9) * 0.3], "#b6e4ff", 5);
    for (const z of [49, 58]) S.rod([5, -2, z], [12, -5, z], 1.6, 1.6, edge);
    S.cyl(0, 0, 62, 64, 4, 4, edge);
    // 雫
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 6) % 12) / 12;
      const z = 45 - u * u * Math.max(2, 45 - ly - 2);
      S.line([2 + i, 9, z], [2 + i, 9, z - 1.8], "#2e8a46", 6);
    }
    S.pop();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return soxhlet_extractor_iso;
},
function(){
const fullerene_iso = (() => {
  // 球状の炭素分子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.065, OY = 40, K = 0.71, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const atom = ramp("#4c4c7c", 0.6), atomB = ramp("#6a6a98", 0.55), bond = ramp("#a8b0d0", 0.5), on = ramp("#7ce4ff", 0.4);
  const P = (1 + Math.sqrt(5)) / 2, V = [], E = [];
  for (const s of [[0, 1, 3 * P], [1, 2 + P, 2 * P], [P, 2, 2 * P + 1]]) {
    for (let m = 0; m < 8; m++) {
      const q = s.map((v, i) => ((m >> i) & 1 ? -v : v));
      if (s[0] === 0 && (m & 1)) continue;
      for (let k = 0; k < 3; k++) V.push([q[k % 3], q[(k + 1) % 3], q[(k + 2) % 3]]);
    }
  }
  for (let i = 0; i < V.length; i++) {
    for (let j = i + 1; j < V.length; j++) {
      if (Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) < 2.1) E.push([i, j]);
    }
  }
  const R = 29 / Math.sqrt(9 * P * P + 1), AX = Math.atan2(1, P);
  function build(f, S) {
    // 五回対称の軸を縦にして72度回すと元の形に戻る
    const M = mul(Rz(f / 48 * TAU / 5), Rx(AX));
    const Q = V.map(v => [0, 1, 2].map(r => (M[r * 3] * v[0] + M[r * 3 + 1] * v[1] + M[r * 3 + 2] * v[2]) * R));
    const wave = (f % 24) / 24;
    for (const [i, j] of E) {
      const a = Q[i], b = Q[j];
      const lit = Math.abs((a[2] + b[2]) / 2 / 58 + 0.5 - (1.2 - wave * 1.4)) < 0.1;
      S.rod(a, b, 1.05, 1.05, lit ? on : bond);
    }
    for (const q of Q) S.ball(q, 2.7, q[0] + q[1] + q[2] > 20 ? atomB : atom);
    for (const q of Q) if (q[0] + q[1] + q[2] > 0) S.dot([q[0], q[1] + 1.2, q[2] + 2], "#c8d0f0", 5);
    const k = Math.floor(f / 12) % 4;
    const sp = [[-23, 23, 24], [21, -21, -20], [20, -20, 26], [-22, 22, -22]][k];
    S.spark(sp, [0, 1, 2, 3, 2, 1][Math.floor((f % 12) / 2)], "#38a8f0", "#e6ffff");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fullerene_iso;
},
function(){
const thumb_wrestling_iso = (() => {
  // 指相撲　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.593, OY = 57.111, K = 0.815, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const A = ramp("#f2b48c", 0.45), B = ramp("#bd7548", 0.5), blue = ramp("#4580dc", 0.5), red = ramp("#e03a3e", 0.5);
  const nailA = ramp("#ffc4bc", 0.3), nailB = ramp("#f8d0b0", 0.3), white = flat("#ffffff");
  function build(f, S) {
    const t = f % 48;
    const pin = sm(t, 24, 30) - sm(t, 42, 47);
    const free = 1 - pin;
    const w = f / 48 * TAU;
    const shake = pin > 0.9 ? (f % 2) : 0;
    S.push(Rz(-0.55));
    // 袖と手首
    S.rod([-24, -2, 0], [-13, 0, 9], 8, 7.5, blue, (lx, ly, lz) => (lz > 12 ? white : undefined));
    S.rod([24, -2, 0], [13, 0, 9], 8, 7.5, red, (lx, ly, lz) => (lz > 12 ? white : undefined));
    S.rod([-14, 0, 8], [-8, 0, 14], 6, 6.5, A);
    S.rod([14, 0, 8], [8, 0, 14], 6, 6.5, B);
    // 握り合う拳
    S.ell(-7, -1, 17, 10, 8.5, 9.5, A);
    S.ell(7, -1, 17, 10, 8.5, 9.5, B);
    for (let i = 0; i < 4; i++) {
      const z = 23 - i * 4.6;
      S.tube([[8, 4, z], [2, 8, z - 0.5], [-5, 7.5, z - 1]], 2.3, 2.2, B);
      S.tube([[-8, 4, z - 2.3], [-2, 8.5, z - 2.8], [5, 7.5, z - 3]], 2.3, 2.2, A);
    }
    // 親指
    const lx = -4 + 7 * Math.sin(w * 3), lz = 42 - 5 * Math.cos(w * 4);
    const rx = 5 + 7 * Math.sin(w * 3 + 2.2), rz = 43 - 5 * Math.cos(w * 4 + 2);
    const aTip = [lx * free + 8 * pin, 3, lz * free + (32 + shake) * pin];
    const bTip = [rx * free + 3 * pin, 1, rz * free + (27 + shake) * pin];
    S.tube([[9, 0, 24], [12 - 2 * pin, 0, 33 - 5 * pin], bTip], 5, 3.8, B);
    S.ell(bTip[0], bTip[1] + 2.6, bTip[2] + 0.8, 2.3, 1.8, 2.8, nailB);
    S.tube([[-9, 0, 24], [-12 + 6 * pin, 1, 33 + 6 * pin], aTip], 5, 3.8, A);
    S.ell(aTip[0], aTip[1] + 2.6, aTip[2] + 0.8, 2.3, 1.8, 2.8, nailA);
    if (pin > 0.9) {
      const k = (t >> 1) % 2;
      for (const [x, z, dx, dz] of [[17, 36, 1, 0.3], [13, 43, 0.8, 1], [20, 30, 1, -0.2]]) {
        S.line([x + dx * k, 4, z + dz * k], [x + dx * (k + 4), 4, z + dz * (k + 4)], "#ff8a1e", 99);
      }
      S.spark([-3, 0, 46], 2 + k, "#ffcb3d", "#fff09a");
    } else if (pin < 0.1) {
      for (let j = 0; j < 7; j++) {
        const a = 2.3 - j * 0.12;
        S.dot([-3 + 23 * Math.cos(a) - (f % 4), 0, 29 + 23 * Math.sin(a)], "#8fa0c8", 99);
        S.dot([3 - 23 * Math.cos(a) + (f % 4), 0, 29 + 23 * Math.sin(a)], "#8fa0c8", 99);
      }
    }
    S.pop();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return thumb_wrestling_iso;
},
function(){
const chalk_art_iso = (() => {
  // 地面のチョーク落書き　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 38.527, K = 0.589, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const road = ramp("#7a8096", 0.45), grain1 = ramp("#949ab0", 0.45), grain2 = ramp("#63687e", 0.45), seam = ramp("#585d74", 0.4);
  const C = c => flat(c);
  const sun = C("#ffe040"), sunI = C("#ffb830"), pinkC = C("#ff8cc4"), leaf = C("#7ce870"), white = C("#ffffff");
  const roof = C("#ff7a60"), door = C("#ffc060"), win = C("#80d8ff"), soil = ramp("#8a5a40");
  const rain = ["#ff5a5a", "#ffa040", "#ffe850", "#6ce870", "#58c0ff", "#c088ff"].map(C);
  const stick = ramp("#38a8f0"), pinkS = ramp("#f5809a"), greenS = ramp("#4fae4e");
  const RU = 10, RV = -6;
  function build(f, S) {
    const t = (f + 22) % 48;
    const prog = sm(t, 0, 36);
    const fade = sm(t, 42, 48);
    const rays = f % 24 < 12 ? 0 : 0.39;
    const W = 1.2;
    S.box(0, 0, -2.5, 28, 28, 2.5, road, (u, v, z, nx, ny, nz) => {
      if (nz < 0.9) return z > -1.4 ? road : soil;
      const L = (a, b, c, d) => dseg(u, v, a, b, c, d) < W;
      // 太陽
      const sx = u + 14, sy = v + 14, sr = Math.hypot(sx, sy);
      if (sr < 6.6) {
        if (sr > 4.4) return sun;
        if (L(-16, -15, -16, -15) || L(-12, -15, -12, -15) || L(-16, -12, -14, -11) || L(-14, -11, -12, -12)) return sunI;
      }
      if (sr > 8 && sr < 11.5) {
        const a = Math.atan2(sy, sx) - rays;
        const d = Math.abs(a / (TAU / 8) - Math.round(a / (TAU / 8))) * (TAU / 8) * sr;
        if (d < 1.2) return sun;
      }
      // 花
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - 1.57;
        const d = Math.hypot(u + 15 - 5.2 * Math.cos(a), v - 8 - 5.2 * Math.sin(a));
        if (Math.abs(d - 3) < 1.1) return pinkC;
      }
      if (Math.hypot(u + 15, v - 8) < 2.2) return sun;
      if (L(-15, 16, -15, 23) || L(-15, 21, -20, 18) || L(-15, 21, -10, 18)) return leaf;
      // 家
      if (L(3, 12, 14, 4) || L(14, 4, 25, 12)) return roof;
      if (L(5, 11, 5, 24) || L(23, 11, 23, 24) || L(5, 24, 23, 24) || L(5, 12, 23, 12)) return white;
      if (L(9, 24, 9, 16) || L(9, 16, 14, 16) || L(14, 16, 14, 24)) return door;
      if (u > 16 && u < 21 && v > 15 && v < 20) return (Math.abs(u - 18.5) < 0.6 || Math.abs(v - 17.5) < 0.6) ? white : win;
      // 描き足される虹
      const du = u - RU, dv = v - RV, r = Math.hypot(du, dv);
      if (dv <= 0.5 && r < 17.5 && r > 6) {
        const i = Math.floor((17.5 - r) / 1.7);
        if (i < 6) {
          const a = Math.atan2(dv, du);
          const ang = a > 0 ? (du < 0 ? Math.PI : TAU) : a + TAU;
          const end = Math.PI + Math.PI * sm(prog, i * 0.06, 0.7 + i * 0.06);
          const n = ((Math.floor(u) * 7 + Math.floor(v) * 13) % 11 + 11) % 11;
          if (ang < end && n / 11 >= fade) return n === 3 ? white : rain[i];
        }
      }
      if (Math.abs(u - 1) < 0.6 || Math.abs(v - 2) < 0.6) return seam;
      const n = Math.abs(Math.floor(u) * 37 + Math.floor(v) * 91 + Math.floor(u) * Math.floor(v) * 7) % 23;
      return n === 0 && (Math.floor(u) & 1) ? grain1 : n === 5 ? grain2 : road;
    });
    const a = Math.PI + Math.PI * (prog < 0.7 ? sm(prog, 0, 0.7) : prog);
    const tip = t < 36 ? [RU + 15 * Math.cos(a), RV + 15 * Math.sin(a)] : [26, -5];
    S.rod([tip[0], tip[1], 0.5], [tip[0] + 4, tip[1] - 4, 12], 2.4, 2.4, stick);
    if (t < 36 && f % 4 < 2) { S.spark([tip[0] - 2, tip[1] + 2, 1], 0, "#ffffff"); S.spark([tip[0] + 2, tip[1] + 3, 2], 0, "#ffffff"); }
    S.rod([-4, 18, 1.8], [3, 21, 1.8], 1.8, 1.8, pinkS);
    S.rod([-26, 4, 1.6], [-23, -2, 1.6], 1.6, 1.6, greenS);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chalk_art_iso;
},
function(){
const trouser_press_iso = (() => {
  // ズボンプレッサー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 51.124, OY = 63.36, K = 0.742, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const woodM = ramp("#b76e34"), woodL = ramp("#dc9a4e", 0.5), grain = ramp("#a05c2c"), navy = ramp("#334486", 0.5);
  const creaseL = flat("#7890d0"), creaseD = flat("#212c5c"), metal = ramp("#98a2c0"), redK = ramp("#e03a3e");
  const steam = ramp("#e4ecff", 0.3), gold = flat("#ffcb3d");
  function build(f, S) {
    const c = -0.5 + 1.5 * (sm(f, 14, 21) - sm(f, 36, 43));
    S.tube([[-10, -2, 8], [-14, 6, 1]], 2, 2, metal);
    S.tube([[10, -2, 8], [14, 6, 1]], 2, 2, metal);
    S.tube([[-10, -2, 8], [-13, -9, 1]], 2, 2, metal);
    S.tube([[10, -2, 8], [13, -9, 1]], 2, 2, metal);
    S.box(0, -3, 9, 13, 4, 1.6, metal);
    // 背板
    S.box(0, -4, 37, 16, 2.6, 28, woodL, (lx, ly, lz, nx, ny) => {
      if (ny > 0.9) {
        if (Math.abs(lx) > 13.5 || lz > 62) return woodL;
        if (((lx + 40) % 9) < 1 && Math.floor(lz / 2) % 2) return grain;
        return woodM;
      }
    });
    // ズボン
    const cloth = (lx, ly, lz, nx, ny) => {
      if (ny < 0.9) return;
      if (lz > 53.5) return Math.abs(lx) < 2 && lz < 56 ? gold : creaseD;
      if (Math.abs(lx) < 0.6 && lz > 40) return creaseD;
      if (Math.abs(Math.abs(lx) - 5.5) < 0.7 && lz < 49) return creaseL;
      if (Math.abs(Math.abs(lx) - 6.8) < 0.6 && lz < 49) return creaseD;
    };
    S.fpr(-1.4, 0.4, [[-10, 57], [10, 57], [11, 41], [-11, 41]], navy, cloth);
    S.fpr(-1.4, 0.4, [[-11, 41], [-0.8, 41], [-1.8, 12], [-9, 12]], navy, cloth);
    S.fpr(-1.4, 0.4, [[0.8, 41], [11, 41], [9, 12], [1.8, 12]], navy, cloth);
    // 開閉する押さえ板（左の蝶番）
    const th = (1 - c) / 1.5 * 2.15;
    S.push(Rz(th), [-15, 0, 0]);
    S.box(-1, 2, 35, 14, 1.7, 22, woodL, (lx, ly, lz, nx, ny) => {
      if (ny > 0.9 || ny < -0.9) {
        if (Math.abs(lx + 1) > 11.5 || Math.abs(lz - 35) > 19.5) return woodL;
        if (Math.abs(lz - 25) < 0.7 || Math.abs(lz - 35) < 0.7 || Math.abs(lz - 45) < 0.7) return grain;
        return woodM;
      }
    });
    S.box(10, 4.6, 35, 1.4, 1.4, 6, metal);
    S.pop();
    for (const z of [22, 48]) S.cyl(-15.5, 0, z - 4, z + 4, 2, 2, metal);
    S.ell(10, -1.2, 61, 2.6, 1.6, 2.6, redK);
    if (c < 0) {
      const t = f < 14 ? f : f - 42;
      const gz = 46 - ((t + 8) % 20) * 1.6;
      S.spark([5.5, 2, gz], 2, "#b6e4ff");
      S.spark([-5.5, 2, 62 - gz], 1 + (f % 4 < 2 ? 1 : 0), "#b6e4ff");
    }
    if (f >= 20 && f < 42) {
      for (let i = 0; i < 6; i++) {
        const u = ((f - 20 + i * 4) % 12) / 12;
        const side = i % 2 ? 1 : -1;
        const x = side * (18 + u * 5) + Math.sin(u * TAU + i) * 1.5;
        const z = 22 + (i >> 1) * 13 + u * 11;
        S.ball([x, 2, z], u < 0.3 ? 2.2 : u < 0.7 ? 3.2 : 2.2, steam);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return trouser_press_iso;
},
function(){
const sensor_light_iso = (() => {
  // 人感センサーライト　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 45.333, OY = 54.333, K = 0.667, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const metal = ramp("#b4bed6", 0.5), metalD = ramp("#7d88a8", 0.5), wall = ramp("#d8cfc0", 0.4), floorM = ramp("#9a8a78", 0.45);
  const lens = ramp("#34346a", 0.4), white = flat("#ffffff");
  const G = ["#969eba", "#c4ac98", "#ecc474", "#ffdc6c", "#ffee78"].map(h => ramp(h, 0.3));
  const PD = ["#2c2c54", "#40406c"].map(h => ramp(h, 0.5)), PL = ["#3e3670", "#5a4e92"].map(h => ramp(h, 0.45));
  const warm = flat("#ffb860");
  function build(f, S) {
    const t = (f + 20) % 48;
    const near = sm(t, 4, 16) - sm(t, 32, 44);
    const L = Math.round(4 * (sm(t, 10, 14) - sm(t, 34, 46)));
    S.box(-4, 6, -2, 30, 16, 2, floorM, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.9 && L >= 2) {
        const d = Math.hypot(lx - 6, ly + 2);
        if (d < 8 + L * 3) return ramp("#d8b070", 0.4);
      }
    });
    S.box(5, -12, 28, 20, 2.5, 28, wall);
    // 灯具
    const cx = 6, cz = 39;
    S.rod([cx, -10, cz], [cx, -5, cz], 15, 15, metal);
    S.rod([cx, -5, cz], [cx, -3.5, cz], 13, 13, metalD);
    S.ell(cx, -3.5, cz, 11.5, 7, 11.5, G[L], (lx, ly, lz) => {
      if (L >= 3 && Math.hypot(lx - cx, lz - cz - 1) < 4.5) return white;
      if (lx < cx - 3 && lz > cz + 4 && Math.hypot(lx - cx, lz - cz) < 10.5 && Math.hypot(lx - cx, lz - cz) > 8.5) return white;
    });
    // 感知窓
    S.box(cx, -7.5, 15, 7.5, 2.5, 7, metal);
    S.ell(cx, -5, 14, 5, 3.6, 4.6, lens);
    S.dot([cx - 2, -1, 16], "#ffffff", 5);
    S.ball([cx + 5, -4.5, 9.8], 1.2, flat(L ? "#5cf07a" : "#e03a3e"));
    // 近づく人影
    const x = -24 + 9 * near, y = 9;
    const step = near > 0.02 && near < 0.98 ? Math.sin(f * TAU / 8) * 3 : 0;
    const P = L >= 2 ? PL : PD;
    S.tube([[x - 1.5, y, 14], [x - 2 - step, y + 1, 2]], 2.4, 2.2, P[0]);
    S.tube([[x + 2.5, y - 1, 14], [x + 3 + step, y - 1, 2]], 2.4, 2.2, P[0]);
    S.rod([x, y, 13], [x + 1, y - 0.5, 24], 4.8, 5.4, P[1]);
    S.ball([x + 1, y - 0.5, 23], 5.2, P[1]);
    S.tube([[x + 3, y - 2, 23], [x + 8, y - 4, 18 + step / 2]], 1.9, 1.7, P[1]);
    S.ell(x + 1.5, y - 0.8, 33, 6, 6, 6.2, P[1], (lx, ly, lz) => (L >= 2 && lx - x - 1.5 - (ly - y) * 0.2 > 3.4 && lz < 36 ? warm : undefined));
    if (L >= 3) {
      const pulse = f % 8 < 4 ? 0 : 1.2;
      for (const a of [3.3, 2.7, 2.05, 1.57, 1.09, 0.44, -0.16]) {
        S.line([cx + (16.5 + pulse) * Math.cos(a), -2, cz + (16.5 + pulse) * Math.sin(a)], [cx + (21 + pulse) * Math.cos(a), -2, cz + (21 + pulse) * Math.sin(a)], "#ffb830", 99);
      }
    }
    if (near > 0.3 && near < 0.99 && t < 24) {
      for (let k = 0; k < 2; k++) {
        const r = 6 + k * 4 + (f % 4);
        for (let a = 2.75; a < 3.55; a += 0.06) S.dot([cx + r * Math.cos(a), -1, 14 + r * Math.sin(a)], "#2a8ae0", 99);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sensor_light_iso;
},
function(){
const robot_mower_iso = (() => {
  // ロボット芝刈り機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 43.96, K = 0.66, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const grass = ramp("#4fae4e", 0.45), stripe = ramp("#85d45c", 0.4), soil = ramp("#8a5430"), shell = ramp("#32b450", 0.55);
  const dark = ramp("#504a68"), wheelM = ramp("#3a3450", 0.55), hub = ramp("#b4bed6"), redB = ramp("#f2554a"), gold = ramp("#ffcb3d", 0.35);
  const eyeY = flat("#ffee58"), eyeO = flat("#ffcb3d"), white = flat("#ffffff"), shine = flat("#d0ffb0"), face = flat("#1c1828");
  function build(f, S) {
    const bob = f % 8 < 4 ? 0 : 0.8;
    S.box(0, 0, -4, 20, 30, 4, soil, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.9) {
        if (ly < -2 && Math.abs(lx) < 13) return Math.floor((ly + 60 - f % 6) / 3) % 2 ? stripe : grass;
        const n = Math.abs(Math.floor(lx) * 13 + Math.floor(ly + f / 2) * 7) % 11;
        return n === 0 ? stripe : n === 4 ? ramp("#2e7a46") : grass;
      }
      if (lz > -2.2) return grass;
    });
    // 刈る前の草（手前側）
    for (let i = 0; i < 9; i++) {
      const y = 28 - ((i * 5 + f / 2) % 12) - (i % 2) * 3;
      const x = -16 + i * 4;
      const sw = Math.sin(f * TAU / 24 + i) * 1.4;
      S.rod([x, y, 0], [x + sw, y - sw, 7 + (i * 5) % 4], 1.3, 0.3, i % 2 ? stripe : grass);
    }
    // 車輪
    for (const sx of [-13, 13]) {
      for (const [y, r] of [[-9, 8], [9, 5.5]]) {
        S.rod([sx - 2.5, y, r], [sx + 2.5, y, r], r, r, wheelM);
        if (sx > 0) {
          S.rod([sx + 2.5, y, r], [sx + 3.3, y, r], r - 2.6, r - 2.6, hub);
          const a = f * TAU / 16;
          for (let k = 0; k < 3; k++) S.dot([sx + 4, y + (r - 1.6) * Math.cos(a + k * TAU / 3), r + (r - 1.6) * Math.sin(a + k * TAU / 3)], "#b4bed6", 3);
        }
      }
    }
    // 本体
    S.box(0, 0, 9 + bob, 11, 15, 2.5, dark);
    const cz = 11 + bob;
    S.ell(0, -1, cz, 13, 17, 12, shell, (lx, ly, lz) => {
      if (lz < cz) return null;
      if (lz < cz + 1.6) return shine;
      if (ly > 8 && lz < cz + 9 && Math.abs(lx) < 10.5) {
        const blink = f % 48 >= 40 && f % 48 < 42;
        for (const ex of [-4.5, 4.5]) {
          const u = lx - ex, v = lz - cz - 5;
          if (blink) { if (Math.abs(u) < 3 && Math.abs(v) < 0.8) return eyeO; }
          else if (u * u + v * v < 9) return u < -0.5 && v > 0.5 ? white : u * u + v * v < 4.5 ? eyeY : eyeO;
        }
        return face;
      }
    });
    S.cyl(0, -5, cz + 9, cz + 13, 6, 5.5, dark);
    S.ell(0, -5, cz + 13, 3.8, 3.8, 3, redB);
    const sw = Math.sin(f * TAU / 16) * 1.5;
    const tip = [-7 + sw, -10 - sw, cz + 22];
    S.rod([-6, -9, cz + 6], tip, 0.8, 0.8, hub);
    S.ball(tip, 2.5, f % 12 < 6 ? gold : dark);
    for (let i = 0; i < 8; i++) {
      const u = ((f + i * 3) % 24) / 24;
      const p = [(i % 4 - 1.5) * 7, -17 - u * 12, 6 + Math.sin(u * Math.PI) * (8 + (i % 4) * 4)];
      const q = (i + (f >> 1)) % 2 ? 1.8 : -1.8;
      S.line(p, [p[0] + 1.5, p[1], p[2] + q], i % 3 === 0 ? "#2e7a46" : i % 3 === 1 ? "#4fae4e" : "#85d45c", 99);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return robot_mower_iso;
},
function(){
const kamidana_iso = (() => {
  // 白木の神棚　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 49.83, K = 0.702, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#e6c696", 0.45), woodL = ramp("#f8e6c0", 0.4), woodD = ramp("#c49a6a", 0.5), leaf = ramp("#32964a", 0.55), leafL = ramp("#62c25a", 0.45);
  const white = ramp("#e8ecf6", 0.42), straw = ramp("#ecc86a", 0.45), brass = ramp("#cf8d1e"), candle = ramp("#fff0de", 0.3);
  const stem = ramp("#5a3a20"), blue = flat("#4580dc"), gold = flat("#cf8d1e");
  function build(f, S) {
    // 吊り棚
    S.box(0, 0, -2, 34, 13, 2.5, woodD, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && Math.abs(((ly + 40) % 6) - 3) < 0.5 && Math.floor((lx + 60) / 7) % 2 ? wood : undefined));
    for (const x of [-27, 27]) S.xpr(x - 1.5, x + 1.5, [[-12, -4.5], [8, -4.5], [-12, -18]], woodD);
    // 社
    S.box(0, -2, 2.5, 13, 9, 2, woodL);
    S.box(0, -3, 14, 10, 7, 9.5, wood, (lx, ly, lz, nx, ny) => {
      if (ny > 0.9) {
        if (Math.abs(lx) < 6 && lz < 20) {
          if (Math.abs(lx) < 0.7 || Math.abs(Math.abs(lx) - 5.6) < 0.5 || lz > 19) return woodD;
          if (Math.abs(Math.abs(lx) - 1.8) < 0.8 && Math.abs(lz - 12) < 1) return gold;
          return woodL;
        }
      }
    });
    for (const x of [-9.5, 9.5]) S.cyl(x, 5.5, 4.5, 23.5, 1.7, 1.7, woodL);
    // 屋根
    S.xpr(-15, 15, [[-14, 23], [-3, 23], [-3, 34]], woodD);
    S.xpr(-15, 15, [[-3, 23], [10, 23], [-3, 34]], woodL, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 && ((lx + 40) % 5) < 1 ? wood : undefined));
    S.box(0, -3, 34.5, 13, 2.2, 1.6, wood);
    for (const x of [-7, 0, 7]) S.rod([x, -6.5, 37], [x, 0.5, 37], 1.6, 1.6, woodL);
    for (const x of [-15, 15]) {
      S.rod([x, -3, 30], [x, 4, 43], 1.2, 1.2, woodL);
      S.rod([x, -3, 30], [x, -10, 43], 1.2, 1.2, woodL);
    }
    // 注連縄と紙垂
    S.tube([[-10, 8, 23.5], [-5, 9.5, 21.5], [0, 10, 21], [5, 9.5, 21.5], [10, 8, 23.5]], 1.4, 1.4, straw);
    const sw = Math.round(Math.sin(f * TAU / 24)) * 1.2;
    for (const x of [-5, 5]) {
      S.fpr(10.5, 11.3, [[x - 1.6, 20.5], [x + 1.4, 20.5], [x + 1.4 + sw * 0.5, 17], [x - 1.6 + sw * 0.5, 17]], white);
      S.fpr(10.5, 11.3, [[x - 0.2 + sw * 0.5, 18], [x + 2.8 + sw * 0.5, 18], [x + 2.8 + sw, 13.5], [x - 0.2 + sw, 13.5]], white);
    }
    // 榊
    for (const [cx, phase] of [[-26, 0], [26, 2]]) {
      const s = Math.sin(f * TAU / 24 + phase) * 1.8;
      S.cyl(cx, 0, 0.5, 9, 4.2, 4.6, white, (lx, ly, lz) => (Math.abs(lz - 5) < 0.7 ? blue : undefined));
      S.cyl(cx, 0, 9, 13, 2.4, 2.8, white);
      S.rod([cx, 0, 12], [cx + s * 0.6, -s * 0.6, 29], 0.9, 0.7, stem);
      for (const [dx, z, side] of [[-4, 17, -1], [4, 19, 1], [-4, 23, -1], [4, 25, 1], [-3, 29, -1], [3, 30, 1], [0, 32, 0]]) {
        const k = s * (z - 12) / 18;
        const x = cx + dx * 0.8 + k;
        S.ell(x + side, -k + (side ? 1 : 0), z, 3.2, 2.2, 2.6, (dx + z) % 2 ? leaf : leafL);
      }
    }
    // 灯明
    for (const [cx, ph] of [[-17, 0], [17, 5]]) {
      S.cyl(cx, 7, 0.5, 2.5, 3.4, 3, brass);
      S.cyl(cx, 7, 2.5, 10, 1.6, 1.6, candle);
      const fl = [0, 1, 1, 0, 2, 1][Math.floor((f + ph) / 2) % 6];
      const s = [0, 0, 1, 0, -1, 0][Math.floor((f + ph) / 4) % 6] * 0.8;
      S.ell(cx, 7, 13, 2.3, 2.3, 2.8, flat("#ff9c28"));
      S.rod([cx, 7, 13.5], [cx + s, 7 - s, 17 + fl * 1.2], 1.7, 0.3, flat("#ff9c28"));
      S.ball([cx + 0.6, 7.6, 13], 1.3, flat("#ffee78"));
      S.dot([cx + 1, 8.5, 13], "#ffffff", 8);
      if (fl === 2) { S.dot([cx - 3.5, 10.5, 13], "#ffcb3d", 99); S.dot([cx + 3.5, 3.5, 13], "#ffcb3d", 99); }
      S.dot([cx + ((f + ph) % 12 < 6 ? -2.5 : 2.5), 7, 21], "#ff9c28", 99);
    }
    // 白い器
    for (const [x, kind] of [[-7.5, 0], [0, 1], [7.5, 2]]) {
      S.cyl(x, 10.5, 0.5, 2.5, 1.6, 3.2, white);
      if (kind === 0) S.ell(x, 10.5, 2.8, 2.5, 2.5, 1.8, flat("#fffdf4"));
      else if (kind === 1) { S.ball([x, 10.5, 4.2], 2.5, white); S.cyl(x, 10.5, 6, 7.4, 1.2, 1.2, white); }
      else S.cyl(x, 10.5, 2.5, 7, 2.3, 0.3, flat("#eef4ff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kamidana_iso;
},
function(){
const kitchen_island_iso = (() => {
  // キッチンアイランド　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 61.189, K = 0.695, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const teal = ramp("#6ea4a8", 0.5), tealL = ramp("#96c8c4", 0.45), top = ramp("#dc9a4e", 0.5), grain = ramp("#b76e34"), knob = flat("#ffcb3d");
  const orange = ramp("#ff9a28"), green = ramp("#85d45c"), banana = ramp("#ffe052", 0.4), grape = ramp("#9a4ab4");
  const basket = ramp("#b76e34"), basketD = ramp("#8a4826"), rimB = ramp("#f5c477", 0.4);
  const hood = ramp("#e03a3e", 0.55), brass = ramp("#cf8d1e"), bulb = ramp("#fff09a", 0.15), cord = ramp("#504a68");
  const apple = ramp("#e03a3e", 0.55), stem = ramp("#6a3a18"), leafG = ramp("#62c25a");
  function build(f, S) {
    const ph = f / 48 * TAU;
    // 本体と扉
    S.box(0, 0, 12, 24, 11, 12, teal, (lx, ly, lz, nx, ny) => {
      if (lz < 2.5) return ramp("#4e7a86");
      if (ny > 0.9) {
        const u = Math.abs(lx);
        if (u > 3 && u < 21 && lz > 5 && lz < 21) {
          if (u < 6.5 && lz > 14 && lz < 17) return knob;
          if (u < 4.2 || u > 19.8 || lz < 6.2 || lz > 19.8) return ramp("#4e7a86");
          return tealL;
        }
      } else if (nx > 0.9 && Math.abs(ly) < 8 && lz > 5 && lz < 21) return Math.abs(ly) > 6.8 || lz < 6.2 || lz > 19.8 ? ramp("#4e7a86") : teal;
    });
    S.box(0, 0, 26, 29, 14, 2, top, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && ((ly + 40) % 7) < 1 && (lx + ly + 80) % 13 < 9 ? grain : undefined));
    // 果物かご
    S.cyl(-17, 1, 28, 35, 7.5, 10, basket, (lx, ly, lz) => {
      if (lz > 33.6) return rimB;
      const a = Math.floor(Math.atan2(ly - 1, lx + 17) * 6 + 30);
      return (a + Math.floor(lz / 2)) % 2 ? basketD : undefined;
    });
    for (const [x, y, z, m] of [[-20, -3, 37, orange], [-13, -2, 37, green], [-19, 4, 36, grape], [-15, 5, 36, grape], [-17, 2, 38, grape]]) S.ball([x, y, z], m === grape ? 2.8 : 4.3, m);
    S.tube([[-23, 1, 37], [-18, -1, 42], [-11, -2, 40]], 1.6, 2.2, banana);
    // 吊りランプ
    const a = 0.2 * Math.sin(ph);
    const piv = [3, -5, 72];
    const at = d => [piv[0] + Math.sin(a) * d * 0.75, piv[1] - Math.sin(a) * d * 0.75, piv[2] - Math.cos(a) * d];
    S.box(piv[0], piv[1], piv[2] + 1, 4, 3, 1.2, cord);
    S.rod(piv, at(12), 0.8, 0.8, cord);
    S.rod(at(11), at(14), 2.6, 2.6, brass);
    S.rod(at(21), at(14), 10.5, 4, hood);
    S.ball(at(22), 3.6, bulb);
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 7) % 24) / 24;
      const b = at(26 + u * 9);
      const s = (k - 2.5) * (2 + u * 2.2);
      S.line([b[0] + s, b[1] - s, b[2]], [b[0] + s, b[1] - s, b[2] - (u < 0.5 ? 1.5 : 0)], u < 0.5 ? "#ffcb3d" : "#ffe466", 99);
    }
    // 転がる林檎
    const roll = (1 - Math.cos(ph)) / 2;
    const x = 2 + 20 * roll, y = 4, z = 33.5;
    const th = (x - 2) / 5.5;
    S.ell(x, y, z, 5.6, 5.6, 5.3, apple, (lx, ly, lz) => (Math.hypot(lx - x + 1.5, lz - z - 2) < 1.3 && ly > y + 3 ? flat("#ffd0b0") : undefined));
    const d = [Math.sin(th), 0, Math.cos(th)];
    S.rod([x + d[0] * 4, y, z + d[2] * 4], [x + d[0] * 8.5, y, z + d[2] * 8.5], 0.8, 0.8, stem);
    S.ell(x + d[0] * 7 + d[2] * 2.5, y + 1, z + d[2] * 7 - d[0] * 2.5, 2.3, 1.6, 1.3, leafG);
    const v = Math.sin(ph);
    if (Math.abs(v) > 0.6) {
      const s = v > 0 ? -1 : 1;
      for (const h of [31, 37]) S.line([x + s * 8, y + 3, h], [x + s * 12, y + 3, h], "#8fa0c8", 99);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kitchen_island_iso;
},
function(){
const drafting_table_iso = (() => {
  // 傾斜式の製図台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.947, OY = 58.957, K = 0.702, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const metal = ramp("#98a2c0", 0.55), redK = ramp("#e03a3e"), board = ramp("#f6f7fb", 0.4), wood = ramp("#b76e34");
  const paper = flat("#a8d0f8"), edgeP = flat("#4a6aa8"), grid = flat("#94bcec"), B = flat("#1e4aa8"), B2 = flat("#5a80c8"), ink = flat("#1450d8");
  const yellow = ramp("#ffcb3d", 0.4), tick = flat("#8a5412"), dark = ramp("#504a68"), pen = ramp("#2c4fa8"), white = flat("#ffffff");
  function build(f, S) {
    const t = (f + 20) % 48;
    for (const x of [-18, 18]) {
      S.tube([[x, -4, 26], [x * 1.3, 13, 1]], 2.2, 2.2, metal);
      S.tube([[x, -4, 26], [x * 1.3, -16, 1]], 2.2, 2.2, metal);
    }
    S.rod([-21, 7, 9], [21, 7, 9], 1.6, 1.6, metal);
    S.rod([0, -4, 9], [0, -4, 28], 2.8, 2.8, metal);
    S.ball([0, 8, 10], 3.4, redK);
    const slide = sm(t, 0, 14) - sm(t, 40, 48);
    const rv = -2 - 7 * slide;
    const draw = sm(t, 16, 34);
    const hold = t < 42;
    const lx0 = -18 + 36 * draw;
    S.push(Rx(-0.72), [0, 0, 32]);
    S.box(0, 0, 32, 28, 21, 1.8, board, (u, y, z, nx, ny, nz) => {
      if (nz < 0.9) return;
      // 図面の座標：u は右、v は下向きが正
      const v = -y;
      if (Math.abs(u) > 23 || v < -17 || v > 17) return;
      const L = (a, b, c, d) => dseg(u, v, a, b, c, d) < 0.75;
      if (hold && draw > 0 && v > 6.4 && v < 8.6 && u >= -18 && u <= lx0) return ink;
      if (t >= 34 && hold && (L(-18, 13, 4, 13) || L(-18, 11, -18, 15) || L(4, 11, 4, 15))) return B;
      if (L(-17, -13, 0, -13) || L(-17, -13, -18, 1) || L(0, -13, 0, 1) || L(-18, 1, 0, 1) || L(-8, -13, -8, -6) || L(-18, -6, -8, -6)) return B;
      const r = Math.hypot(u - 13, v + 6);
      if (Math.abs(r - 7) < 0.8) return B;
      if (L(3, -6, 23, -6) || L(13, -16, 13, 4)) return B2;
      if (Math.abs(u) > 21.8 || v < -15.8 || v > 15.8) return edgeP;
      if (((u + 60) % 8) < 0.9 || ((v + 60) % 8) < 0.9) return grid;
      return paper;
    });
    S.box(0, -22.5, 34, 30, 2, 2.6, wood);
    // 定規
    S.box(0, rv, 34.8, 30, 2.8, 1, yellow, (u, y, z, nx, ny, nz) => (nz > 0.9 && y > rv && ((u + 60) % 4) < 1 && (y > rv + 1.2 || ((u + 60) % 12) < 4) ? tick : undefined));
    S.box(-28, rv, 35, 3, 7, 2, dark);
    const rest = t < 14 || t >= 36;
    const tx = rest ? 18 : lx0, ty = rest ? 6 : -7.5;
    S.rod([tx, ty, 34.5], [tx + 2, ty + 1, 38.5], 0.5, 1.6, metal);
    S.rod([tx + 2, ty + 1, 38.5], [tx + 7, ty + 3.5, 48], 2.2, 2.2, pen);
    S.ball([tx + 7, ty + 3.5, 48], 2.2, white);
    if (!rest && draw < 1 && f % 4 < 2) { S.dot([lx0 + 2, -10, 35], "#1e8ae0", 6); S.dot([lx0 + 3, -11, 35], "#1e8ae0", 6); }
    if (t >= 35 && t < 41) S.spark([18, -8, 36], Math.min(2, t - 35, 40 - t), "#58c0ff");
    S.pop();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drafting_table_iso;
}
]);
