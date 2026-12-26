window.pixelBatch("5411-iso",[
function(){
const rotary_evaporator_iso = (() => {
  // ロータリーエバポレーター　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 44, OY = 61, K = 0.92;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));

  // 画面の横位置 h・手前への距離 d・高さ z から立体座標を作る
  function P(h, d, z) { return [d + h / 2, d - h / 2, z]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const steel = ramp("#98a8c8"), steelD = ramp("#56648a"), glass = ramp("#cfeefc", 0.4), rimG = ramp("#7ab0d4"), amber = ramp("#ffac30", 0.4), water = ramp("#4aa8e8", 0.4);
  const green = flat("#58e878"), red = flat("#ff6a3a"), dark = flat("#1c2a48"), white = flat("#ffffff"), coil = flat("#2a78c4");
  const BATH = P(-18, 4, 0), FL = P(-17, 4, 21), POLE = P(2, -6, 0), MOT = P(1, -2, 42), CON = P(17, -1, 0), REC = P(18, 3, 11);
  function still(S) {
    S.box(POLE[0], POLE[1], 2, 8, 8, 2, steelD);
    S.tube([POLE[0], POLE[1], 4], [POLE[0], POLE[1], 40], 2, 2, steel);
    // 湯浴
    S.box(BATH[0], BATH[1], 7, 10, 10, 7, steel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.max(Math.abs(x - BATH[0]), Math.abs(y - BATH[1])) < 8 ? water : steel;
      if (ny > 0.5 && z > 4 && z < 10) {
        const u = x - BATH[0];
        if (u > -8 && u < 1) return u < -3 && Math.abs(z - 7) < 1 ? red : dark;
        if (Math.hypot(u - 6, z - 7) < 2.4) return amber;
      }
      return steel;
    });
    // 冷却管
    S.tube([CON[0], CON[1], 0], [CON[0], CON[1], 2], 5, 5, steelD);
    S.tube([CON[0], CON[1], 22], [CON[0], CON[1], 29], 1.8, 1.8, glass);
  }
  function move(f, S) {
    const ph = f * TAU / N;
    S.tube(FL, [MOT[0], MOT[1], MOT[2]], 2.8, 2.8, glass);
    S.ell(FL[0], FL[1], FL[2], 9.4, 9.4, 9.4, glass, (x, y, z) => {
      const u = x - FL[0] - (y - FL[1]), v = z - FL[2];
      if (v < -0.5 + Math.sin(ph * 3 + u * 0.3) * 1.2 + u * 0.08) return Math.sin(Math.atan2(y - FL[1], x - FL[0]) * 3 + ph * 4) > 0.82 && v < -2 ? white : amber;
      return glass;
    });
    const hl = S.proj([FL[0] + 3, FL[1] + 7, FL[2] + 5]);
    for (let k = 0; k < 4; k++) S.dot(hl[0] - 1 + (k > 1 ? 1 : 0), hl[1] + k - 2, "#ffffff");
    S.box(MOT[0], MOT[1], MOT[2], 6, 6, 5, steelD, (x, y, z, nx, ny) => ny > 0.5 && Math.abs(x - MOT[0]) < 3 && Math.abs(z - MOT[2]) < 2 ? green : steelD);
    S.tube(MOT, [CON[0], CON[1], 45], 2.4, 2.4, glass);
    S.cyl(CON[0], CON[1], 29, 55, 6, 6, glass, (x, y, z) => {
      if (z < 31 || z > 53) return rimG;
      const a = Math.atan2(y - CON[1], x - CON[0]);
      const w = ((z * 0.22 - a / TAU - f / N * 4) % 1 + 1) % 1;
      return w < 0.28 ? coil : glass;
    });
    S.cyl(CON[0], CON[1], 55, 57, 3, 3, steelD);
    // 受けフラスコ
    const lv = REC[2] - 3 + Math.sin(ph) * 0.8;
    S.ell(REC[0], REC[1], REC[2], 8, 8, 8, glass, (x, y, z) => z < lv ? water : glass);
    S.cyl(REC[0], REC[1], REC[2] + 7, REC[2] + 11, 2.2, 2.2, rimG);
    const g = S.proj([REC[0], REC[1] + 6, REC[2] + 4]);
    S.dot(g[0], g[1], "#ffffff"); S.dot(g[0], g[1] + 1, "#ffffff");
    for (let k = 0; k < 3; k++) {
      const q = (f / N * 3 + k / 3) % 1;
      const p = S.proj([FL[0] + (MOT[0] - FL[0]) * (0.35 + q * 0.6) + 2, FL[1] + (MOT[1] - FL[1]) * (0.35 + q * 0.6) + 2, FL[2] + (MOT[2] - FL[2]) * (0.35 + q * 0.6) + 2]);
      S.dot(p[0], p[1], "#ffffff"); S.dot(p[0] + 1, p[1], "#5c94b8"); S.dot(p[0], p[1] - 1, "#5c94b8");
    }
    const d = (f % 16) / 16;
    const p = S.proj([CON[0] + 3, CON[1] + 5, 28 - d * d * 7]);
    S.dot(p[0], p[1], "#1c6cc4"); S.dot(p[0], p[1] - 1, "#6cc0ff"); S.dot(p[0] + 1, p[1], "#4aa8e8");
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rotary_evaporator_iso;
},
function(){
const gel_electrophoresis_iso = (() => {
  // 電気泳動のゲル槽　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 52, K = 0.95;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));


  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const wall = ramp("#c4d8ec"), water = ramp("#4ab0e8", 0.4), gel = ramp("#c4ecf8", 0.4), gelS = ramp("#6cb4d8"), blk = ramp("#3a3a54"), red = ramp("#d8202c"), well = flat("#2c4a70");
  const lanes = ["#f0407c", "#8a4ae0", "#2a9a54", "#f07818", "#2a5ad8"].map(flat);
  function still(S) {
    S.box(0, 0, 2, 22, 14, 2, wall);
    S.box(0, 0, 4.4, 20.5, 12.5, 0.6, water);
    S.box(0, -13, 7, 22, 1.2, 5, wall);
    S.box(-21, 0, 7, 1.2, 14, 5, wall);
    for (const [x, m] of [[-18, blk], [18, red]]) {
      S.box(x, -9, 15, 3.4, 3.4, 3.4, m);
      S.tube([x, -9, 18], [x, -9, 20], 1.4, 1.4, m);
    }
  }
  function move(f, S) {
    const t = f / N;
    S.box(0, 0, 6.5, 14.5, 11, 1.8, gel, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return gelS;
      const k = Math.floor((y + 10.5) / 4.2);
      if (k < 0 || k > 4) return gel;
      const v = y + 10.5 - k * 4.2;
      if (v < 0.7 || v > 3.5) return gel;
      if (x < -10.5 && x > -13) return well;
      const phase = [0, 0.37, 0.16, 0.55, 0.28][k];
      for (let j = 0; j < 3; j++) {
        const q = (t + phase + j / 3) % 1, c = -8 + q * 20;
        if (Math.abs(x - c) < (q > 0.9 || q < 0.05 ? 0.7 : 1.35)) return lanes[k];
      }
      return gel;
    });
    S.box(0, 13, 6, 22, 1.2, 4, wall, (x, y, z, nx, ny, nz) => nz > 0.5 ? gel : ny > 0.5 && z > 4.5 && z < 8 ? (((x + f / 2) % 9 + 9) % 9 < 2 ? gel : water) : wall);
    S.box(21, 0, 6, 1.2, 14, 4, wall, (x, y, z, nx) => nx > 0.5 && z > 4.5 && z < 8 ? water : wall);
    S.wire([[-18, -9, 20], [-19, -11, 27], [-12, -14, 30], [-5, -16, 24], [-4, -18, 14]], "#3a3a54", 2);
    S.wire([[18, -9, 20], [17, -11, 27], [10, -13, 30], [6, -15, 24], [6, -18, 14]], "#d8202c", 2);
    if (f % 12 < 6) { const p = S.proj([0, -9, 24]); for (const [x, y, c] of [[0, 0, "#ffcb3d"], [-1, 2, "#ffe466"], [0, 2, "#ffe466"], [-1, 4, "#ffcb3d"], [1, -1, "#ffcb3d"]]) S.dot(p[0] + x, p[1] + y, c); }
    for (let k = 0; k < 4; k++) {
      const q = (t * 2 + k / 4) % 1;
      const p = S.proj([-18 + k, -5 + k * 3, 5 + q * 14]), r = S.proj([18 - k, 8 - k * 4, 5 + q * 11]);
      S.dot(p[0], p[1], "#e8fcff"); S.dot(r[0], r[1], "#e8fcff");
    }
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gel_electrophoresis_iso;
},
function(){
const polarizer_rainbow_iso = (() => {
  // 偏光板の虹模様　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 45, K = 0.95;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const plate = ramp("#8c96b0"), plateL = ramp("#b4bcd4"), frame = ramp("#4a5470"), clear = ramp("#eef8ff", 0.4), tick = flat("#251728"), white = flat("#ffffff");
  const hues = ["#f0384c", "#ff8c20", "#ffe030", "#40d058", "#28c0e8", "#3864e8", "#a048e0", "#f060b0"].map(flat);
  const dim = ["#8a1c38", "#94501c", "#8c7a1c", "#1c7440", "#186c8c", "#203a8c", "#5c2484", "#8c2c68"].map(flat);
  const hue = (x, y, t) => ((Math.floor(x / 3.6 + Math.sin(y * 0.3) * 1.3 + y * y * 0.02 + t * 8) % 8) + 8) % 8;
  function still(S) {
    S.box(0, 0, 2, 18, 18, 2, frame, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.max(Math.abs(x), Math.abs(y)) > 16 ? frame : (Math.floor((x - y) / 3) % 4 === 0 ? plateL : plate)) : frame);
  }
  function move(f, S) {
    const t = f / N, a = t * Math.PI / 2, dark = (1 - Math.cos(4 * a)) / 2;
    S.box(0, 2, 5.5, 24, 6, 1.2, clear, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return clear;
      const v = y - 2;
      if (v > 2.6 && ((x + 40) % 4) < 1.1) return tick;
      if (Math.abs(v) > 4.6 || v > 2.6) return clear;
      return hues[hue(x, v, t)];
    });
    // 上の偏光板（網目で透け具合を表す）
    S.xf(Rz(a), [0, 0, 0]);
    S.box(0, 0, 16, 12.5, 12.5, 1, frame, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return frame;
      const m = Math.max(Math.abs(x), Math.abs(y));
      if (m > 10.8) return (Math.abs(x) < 1 && y < 0) ? white : frame;
      if (Math.abs(x + y + 12) < 0.8 && x < -2) return white;
      const on = dark > 0.66 ? (scrX + scrY * 2) % 4 !== 0 : dark > 0.33 ? ((scrX + scrY) & 1) === 0 : (scrX + scrY * 2) % 5 === 0;
      if (!on) return null;
      const c = Math.cos(a), s = Math.sin(a), wx = x * c - y * s, wy = x * s + y * c - 2;
      if (Math.abs(wy) < 4.6 && Math.abs(wx) < 24) return dim[hue(wx + 5, wy, t)];
      return dark > 0.5 ? frame : plate;
    });
    S.xf(null);
    if (f % 24 < 5) { const p = S.proj([20, 2, 9]); S.spark(p[0], p[1], [1, 2, 3, 2, 1][f % 24]); }
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return polarizer_rainbow_iso;
},
function(){
const spot_the_difference_iso = (() => {
  // 間違い探しの二枚絵　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 42, OY = 62, K = 0.92;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));


  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const wood = ramp("#c8a060"), card = flat("#f4e4c0"), flashC = flat("#fff09a"), edge = ramp("#f4e4c0", 0.42);
  const sky = flat("#8cd4fc"), skyD = flat("#6cc0f4"), grass = flat("#6cc444"), grassD = flat("#3c9a34"), sun = flat("#ffcb3d"), white = flat("#ffffff");
  const wall = flat("#ffe4b8"), roof = flat("#e0383c"), roofL = flat("#ff8070"), door = flat("#8a4a24"), win = flat("#3a8ae0"), leaf = flat("#2f8a3c"), leafL = flat("#80d058"), line = flat("#251728");
  const red = flat("#f0142c");
  let flash = false, prog = [0, 0];
  const circ = (u, v, cu, cv, r) => Math.hypot(u - cu, v - cv) < r;
  function picture(u, v, second) {
    // u: -18..18 / v: 0..20
    const i = second ? 1 : 0, mu = 12, mv = 15, d = Math.hypot(u - mu, v - mv);
    if (prog[i] > 0 && d > 3.8 && d < 6) {
      const a = (Math.atan2(u - mu, v - mv) / TAU + 1) % 1;
      if (a <= prog[i]) return d > 5.2 ? line : red;
    }
    if (!second) { if (circ(u, v, mu, mv, 3.4)) return circ(u, v, mu - 1, mv + 1, 1.2) ? white : sun; }
    else if (circ(u, v, mu, mv - 0.5, 2.6) || circ(u, v, mu + 2.4, mv - 1, 2) || circ(u, v, mu - 2.6, mv - 1.2, 1.8)) return white;
    // 家
    const roofTop = 17 - Math.abs(u + 7) * 0.8;
    if (v >= 9 && v < roofTop) return v > roofTop - 1.3 && u < -7 ? roofL : roof;
    if (u > -13 && u < -1 && v >= 3 && v < 10) {
      if (u > -11 && u < -7.5 && v < 8) return door;
      if (u > -6 && u < -2.5 && v > 5 && v < 8.5) return Math.abs(u + 4.2) < 0.5 ? white : win;
      return wall;
    }
    // 木
    if (circ(u, v, 4, 10, 4.8)) return circ(u, v, 2.5, 11.5, 2) ? leafL : leaf;
    if (Math.abs(u - 4) < 1.3 && v >= 3 && v < 7) return door;
    if (v < 5) return v < 1.2 ? grassD : grass;
    return v > 17 ? skyD : sky;
  }
  function still(S) {}
  function move(f, S) {
    flash = f >= 30 && f < 42 && (f - 30) % 6 < 3;
    const fade = f >= 45 ? 0 : 1;
    prog = [Math.min(1, Math.max(0, (f - 4) / 10)) * fade, Math.min(1, Math.max(0, (f - 16) / 10)) * fade];
    [[25, false], [0, true]].forEach(([z0, second]) => {
      S.box(0, 0, z0 + 11.5, 20, 2.5, 11.5, edge, (x, y, z, nx, ny, nz) => {
        if (ny < 0.5) return nz > 0.5 ? edge : wood;
        const u = x, v = z - z0 - 1.5;
        if (Math.abs(u) > 18 || v < 0 || v > 20) return flash ? flashC : card;
        return picture(u, v, second);
      });
    });
    if (f >= 30 && f < 42) {
      const s = [2, 3, 4, 3, 2, 1][(f - 30) % 6];
      for (const p of [[-20, 3, 48], [20, 3, 2], [-20, 3, 23], [20, 3, 27]]) { const q = S.proj(p); S.spark(q[0], q[1], s); }
    }
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spot_the_difference_iso;
},
function(){
const bread_eating_race_iso = (() => {
  // パン食い競走　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 59, K = 0.85;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));


  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const ground = ramp("#d89c58"), groundD = ramp("#a86c34"), wood = ramp("#b8703c"), red = ramp("#e0383c"), bun = ramp("#dc8c30", 0.5);
  const skin = ramp("#f4ac84", 0.42), shirt = ramp("#eef4ff", 0.42), pants = ramp("#2a5ac8"), hair = ramp("#4a2c24"), line = flat("#251728"), mouth = flat("#8a1c2c");
  const rope = "#c8a060";
  const sag = (x, b) => 45 - (1 - (x / 24) ** 2) * (4 + b);
  function still(S) {
    S.box(0, 0, 2, 27, 9, 2, groundD, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.abs(y - 5) < 0.7 || Math.abs(y + 5) < 0.7 ? shirt : ground) : groundD);
    for (const x of [-24, 24]) {
      S.tube([x, -3, 4], [x, -3, 45], 1.8, 1.8, wood);
      S.ell(x, -3, 46, 2.6, 2.6, 2.6, red);
    }
  }
  function move(f, S) {
    const jump = f >= 10 && f < 34 ? Math.sin((f - 10) / 24 * Math.PI) : 0;
    const hit = f >= 22 ? f - 22 : f + 26;
    const sw = Math.sin(hit * TAU / 24) * 5 * Math.max(0, 1 - hit / 44);
    const bounce = Math.sin(hit * TAU / 8) * 2.4 * Math.max(0, 1 - hit / 26);
    const r = [];
    for (let x = -24; x <= 24; x += 4) r.push([x, -3, sag(x, bounce)]);
    S.wire(r, rope, 2);
    const bread = (x, z, hx) => {
      S.wire([[hx, -3, sag(hx, bounce)], [x, 1, z + 4]], "#e8d4a0");
      S.ell(x, 1, z, 5.4, 5.4, 4.8, bun, (lx, ly, lz) => {
        const dx = lx - x, dz = lz - z;
        if (dz > 3.4 && ((Math.round(dx) + Math.round(ly)) % 3 === 0)) return line;
        return bun;
      });
    };
    bread(7 + sw, 31 - bounce, 5);
    bread(18 - sw * 0.6, 29 + bounce * 0.6, 17);
    // 走者
    const dz = jump * 9, x = -5, y = 3, z = 4 + dz, air = jump > 0.05;
    for (const s of [-1, 1]) {
      const foot = air ? [x - 5 - s * 2, y + s * 3, z + 2 + s] : [x + s * 0.5, y + s * 3.4, z + 1.5];
      S.tube([x, y + s * 2.6, z + 9], foot, 1.8, 1.6, skin);
      S.ell(foot[0] + 1, foot[1], foot[2], 3, 2.2, 1.8, red);
    }
    S.box(x, y, z + 10, 3.6, 4.4, 2, pants);
    S.box(x, y, z + 15, 3.4, 4.4, 3.2, shirt, (lx, ly, lz, nx) => nx > 0.5 && Math.abs(ly - y) < 2.2 && Math.abs(lz - z - 15) < 1.8 ? red : shirt);
    for (const s of [-1, 1]) S.tube([x, y + s * 5, z + 17], air ? [x + 3, y + s * 8, z + 13] : [x - 2, y + s * 7.5, z + 11], 1.5, 1.4, skin);
    const hz = z + 24;
    S.ell(x + 1, y, hz, 7.4, 7.4, 7, skin, (lx, ly, lz) => {
      const dx = lx - x - 1, dy = ly - y, v = lz - hz;
      if (v > 2.6 && v < 4.4) return red;
      if (v >= 4.4 || dx < -2.5 || (dx + Math.abs(dy) * 0.3 < 1 && v > -2)) return hair;
      if (dx > 3 && v > -1.2 && v < 2 && Math.abs(Math.abs(dy) - 2.8) < 1) return line;
      if (dx > 3 && v < -2 && Math.abs(dy) < 2) return air || f >= 34 ? (v < -2.4 ? mouth : skin) : v > -3.6 ? mouth : skin;
      return skin;
    });
    if (!air && f < 10) { const p = S.proj([-16, 3, 6 + (f % 3)]); S.dot(p[0], p[1], "#c8a070"); S.dot(p[0] - 3, p[1] + 1, "#c8a070"); }
    if (f >= 20 && f < 28) { const p = S.proj([6 + sw, 6, 30]); S.spark(p[0] - 4, p[1], [2, 3, 4, 3, 3, 2, 1, 1][f - 20]); }
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bread_eating_race_iso;
},
function(){
const catan_like_tiles_iso = (() => {
  // 六角タイルの開拓盤　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 41, K = 0.95;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const R = 9.6, sand = ramp("#e8d0a0", 0.45), base_ = ramp("#8a5a2c"), lit = ramp("#fff09a", 0.35), forest = ramp("#3c9a44"), tree = ramp("#1c6c38"), wheat = ramp("#f0c434"), wheatD = ramp("#c88a14"), rock = ramp("#9aa0b4"), mtn = ramp("#70748c"), snow = ramp("#ffffff", 0.3);
  const die = ramp("#fff8e8", 0.4), pip = flat("#c8142c"), dark = flat("#251728");
  const W = R * Math.sqrt(3);
  const centers = [[-W / 2, -R * 1.5], [W / 2, -R * 1.5], [-W, 0], [0, 0], [W, 0], [-W / 2, R * 1.5], [W / 2, R * 1.5]];
  const kinds = [0, 1, 2, 0, 1, 1, 2], order = [3, 0, 4, 5, 1, 6, 2];
  const hex = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map(k => [cx + Math.cos(k * TAU / 6 - Math.PI / 2) * r, cy + Math.sin(k * TAU / 6 - Math.PI / 2) * r]);
  const house = (S, x, y, wallC, roofC) => {
    S.box(x, y, 8, 2.6, 2.6, 2.4, wallC, (lx, ly, lz, nx, ny) => ny > 0.5 && Math.abs(lx - x) < 1 && lz < 8 ? dark : wallC);
    S.cyl(x, y, 10.4, 15, 4.2, 0.4, roofC);
  };
  function still(S) {
    centers.forEach(([cx, cy]) => S.vpr(0, 4, hex(cx, cy, R - 0.1), base_));
  }
  function move(f, S) {
    const on = order[Math.floor(f / 48 * 7) % 7];
    centers.forEach(([cx, cy], i) => {
      const k = kinds[i], hi = i === on;
      S.vpr(4, 6, hex(cx, cy, R - 0.4), sand, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return hi && f % 6 < 3 ? lit : sand;
        const u = x - cx, v = y - cy, e = Math.max(Math.abs(u), Math.abs(u * 0.5 + v * 0.866), Math.abs(u * 0.5 - v * 0.866));
        if (e > (R - 0.4) * 0.866 - (hi ? 2 : 1.3)) return hi ? (f % 6 < 3 ? snow : lit) : sand;
        if (hi && f % 6 < 3) return lit;
        if (k === 0) return forest;
        if (k === 1) return ((x - y + 100) % 3.6) < 1.4 ? wheatD : wheat;
        return rock;
      });
      if (k === 0) for (const [dx, dy] of [[-4, -1], [2, -5], [1, 3]]) { S.cyl(cx + dx, cy + dy, 6, 13, 3.2, 0.3, tree); }
      if (k === 1) for (const [dx, dy] of [[-4, 2], [3, -4], [4, 3]]) { S.cyl(cx + dx, cy + dy, 6, 8.5, 1.4, 2, wheat); }
      if (k === 2) {
        S.cyl(cx - 1, cy - 1, 6, 16, 6, 0.4, mtn, (x, y, z) => z > 12.5 ? snow : mtn);
        S.cyl(cx + 3, cy + 2, 6, 11.5, 3.8, 0.3, rock);
      }
    });
    house(S, centers[3][0] + 3.5, centers[3][1] + 3, ramp("#f0504c"), ramp("#a3162a"));
    house(S, centers[4][0] - 3, centers[4][1] + 2, ramp("#4a90e8"), ramp("#1c3c9a"));
    house(S, centers[5][0] + 1, centers[5][1] - 3, snow, ramp("#f09a20"));
    const rolling = f < 14, hop = rolling ? Math.abs(Math.sin(f / 14 * Math.PI * 2)) * 8 : 0, c = [22, 17, 4.5 + hop];
    if (rolling) S.xf(Rax(1, -1, 0, f / 14 * TAU), c);
    const face = rolling ? Math.floor(f / 2) % 6 : 4;
    S.box(c[0], c[1], c[2], 4.5, 4.5, 4.5, die, (x, y, z, nx, ny, nz) => {
      const u = Math.abs(nx) > 0.5 ? y - c[1] : x - c[0], v = Math.abs(nz) > 0.5 ? y - c[1] : z - c[2];
      const pips = Math.abs(nz) > 0.5 ? [[[0, 0]], [[-2, -2], [2, 2]], [[-2, -2], [0, 0], [2, 2]], [[-2, -2], [2, -2], [-2, 2], [2, 2]], [[-2, -2], [2, -2], [0, 0], [-2, 2], [2, 2]], [[-2, -2], [2, -2], [-2, 0], [2, 0], [-2, 2], [2, 2]]][face] : Math.abs(nx) > 0.5 ? [[-2, -2], [2, 2]] : [[-2, -2], [0, 0], [2, 2]];
      for (const p of pips) if (Math.hypot(u - p[0], v - p[1]) < 1.1) return pip;
      return die;
    });
    S.xf(null);
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return catan_like_tiles_iso;
},
function(){
const thread_window_game_iso = (() => {
  // ゴム跳び遊び　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 51, K = 0.88;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));

  // 画面の横位置 h・手前への距離 d・高さ z から立体座標を作る
  function P(h, d, z) { return [d + h / 2, d - h / 2, z]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const ground = ramp("#d89c58"), groundD = ramp("#a86c34"), skin = ramp("#f4ac84", 0.42), line = flat("#251728"), mouth = flat("#a3342c"), blush = flat("#ff8888");
  const kidA = [ramp("#48ac44"), ramp("#2c4478"), ramp("#4a2c24")], kidB = [ramp("#f0a020"), ramp("#a3162a"), ramp("#6e3820")], kidC = [ramp("#f0609a"), ramp("#3a7cc4"), ramp("#2c2440")];
  function still(S) {
    S.box(0, 0, 2, 20, 20, 2, groundD, (x, y, z, nx, ny, nz) => nz > 0.5 ? ground : groundD);
  }
  function kid(S, x, y, z, fx, fy, [shirt, pants, hair], girl) {
    const fl = Math.hypot(fx, fy); fx /= fl; fy /= fl;
    const sx = -fy, sy = fx;
    for (const s of [-1, 1]) {
      const a = x + sx * s * 2.6, b = y + sy * s * 2.6;
      S.tube([a, b, z + 1], [a, b, z + 9], 1.5, 1.6, skin);
      S.ell(a + fx * 1.2, b + fy * 1.2, z + 1.4, 2.4, 2.4, 1.6, pants);
    }
    S.cyl(x, y, z + 8, z + 11, 4.4, 4.2, pants);
    S.cyl(x, y, z + 11, z + 18, 4.6, 3, shirt);
    for (const s of [-1, 1]) S.tube([x + sx * s * 3.4, y + sy * s * 3.4, z + 16], [x + sx * s * 8, y + sy * s * 8, z + 12], 1.3, 1.3, skin);
    const hz = z + 24;
    S.ell(x, y, hz, 6.8, 6.8, 6.6, skin, (lx, ly, lz) => {
      const f = (lx - x) * fx + (ly - y) * fy, s = (lx - x) * sx + (ly - y) * sy, v = lz - hz;
      if (v > 3 || f < -1.5 || (f < 2 && v > 0)) return hair;
      if (f > 3.5 && v > -1.4 && v < 1.6 && Math.abs(Math.abs(s) - 2.6) < 0.95) return line;
      if (f > 3 && v < -1.8 && v > -3.4 && Math.abs(s) < 1.3) return mouth;
      if (f > 2.5 && v < -0.8 && v > -2.8 && Math.abs(Math.abs(s) - 4.2) < 1) return blush;
      return skin;
    });
    if (girl) for (const s of [-1, 1]) S.ell(x + sx * s * 7, y + sy * s * 7, hz - 1, 2.6, 2.6, 3.4, hair);
  }
  function move(f, S) {
    const jump = Math.abs(Math.sin(f * TAU / N * 2)), dz = jump * 9, cross = Math.floor(f / 12) % 2;
    const A = P(-25, 0, 4), B = P(25, 0, 4);
    kid(S, A[0], A[1], 4, 1, -0.2, kidA, false);
    kid(S, B[0], B[1], 4, -0.2, 1, kidB, true);
    const C = P(0, 0, 4 + dz);
    kid(S, C[0], C[1], C[2], 1, 1, kidC, true);
    const k = cross * 4, z = 4 + dz;
    S.wire([P(-25, -4, 9), P(-9 - k, -5, z + (cross ? 7 : 3)), P(9 + k, -5, z + (cross ? 1 : 5)), P(25, -4, 9)], "#c040a8", 2);
    S.wire([P(-25, 4, 9), P(-7 + k, 5, z + (cross ? 8 : 2)), P(7 - k, 5, z + 2), P(25, 4, 9)], "#ffd420", 2);
    S.wire([P(-25, -4, 9), P(-25, 4, 9)], "#ffd420", 2);
    S.wire([P(25, -4, 9), P(25, 4, 9)], "#ffd420", 2);
    if (jump > 0.8) for (const h of [-6, 0, 6]) { const p = S.proj(P(h, 7, 8)); for (let i = 0; i < 4; i++) S.dot(p[0], p[1] + i, "#4a90e8"); }
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return thread_window_game_iso;
},
function(){
const meat_slicer_iso = (() => {
  // 電動ハムスライサー　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 33, OY = 52, K = 0.93;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const steel = ramp("#b4c2dc"), steelD = ramp("#56648a"), blade = ramp("#d4dff0", 0.5), shine = flat("#ffffff"), meat = ramp("#f07884", 0.45), meatL = ramp("#ffb0b0", 0.4), fat = ramp("#fff0e4", 0.35), red = ramp("#d8202c"), plate = ramp("#eef2fc", 0.4), dark = ramp("#3a3a54");
  function still(S) {
    S.box(2, -5, 5, 22, 9, 4, steel);
    for (const x of [-17, 21]) for (const y of [-12, 2]) S.box(x, y, 0.8, 2, 2, 0.8, dark);
    S.ell(-13, 4.6, 5, 2.6, 1.6, 2.6, red);
    S.box(4, 4.2, 5, 8, 0.6, 1, steelD);
    S.box(-8, -10, 14, 3, 3, 6, steelD);
    S.box(13, 14, 0.8, 12, 9, 0.8, plate);
  }
  function move(f, S) {
    const ph = f * TAU / N, u = (f % 24) / 24, stroke = (1 - Math.cos(u * TAU)) / 2, cx = stroke * 6;
    // 丸刃
    S.tube([-7, -7, 27], [-7, -4.5, 27], 16, 16, steel, (x, y, z) => {
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      if (z < 2 || r > 13.6) return steel;
      if (r < 1.3) return dark;
      if (r < 4.5) return steelD;
      return r > 6 && r < 12 && ((a + r * 0.04 - ph * 6) % (TAU / 3) + TAU) % (TAU / 3) < 0.2 ? shine : blade;
    });
    // 滑り台と肉
    S.box(12 + cx, -1, 10.6, 10, 6, 1.6, steelD);
    S.box(21.5 + cx, -1, 19, 1.6, 5, 7, steelD);
    S.box(12 + cx, -1, 19, 8, 4.6, 6.8, meat, (x, y, z, nx, ny, nz) => {
      const l = x - cx;
      if (nz > 0.5 && y > 1) return fat;
      if (ny > 0.5 && z > 23) return fat;
      return Math.abs(Math.sin(l * 0.8 + z * 0.5) + (z - 18) * 0.04) < 0.18 ? fat : meat;
    });
    S.box(23 + cx, -1, 27, 2.4, 2.4, 2.4, dark);
    const slice = (x, y, z, tilt) => {
      S.xf(Rx(tilt), [x, y, z]);
      S.cyl(x, y, z - 0.7, z + 0.7, 7.4, 7.4, meat, (lx, ly) => {
        const r = Math.hypot(lx - x, ly - y);
        return r > 5.8 ? meat : Math.abs(Math.sin((lx - x) * 0.7) * 3 - (ly - y)) < 0.8 ? fat : meatL;
      });
      S.xf(null);
    };
    slice(15, 16, 2.4, 0);
    slice(11, 13, 4, 0);
    const q = Math.min(1, u / 0.75);
    if (u < 0.75) slice(4 + q * 8 + Math.sin(q * TAU) * 2, 4 + q * 10, 6 + (1 - q * q) * 15, Math.cos(q * Math.PI * 1.5) * 1.1);
    else slice(13, 15, 5.6, 0);
    if (f % 24 >= 8 && f % 24 < 14) { const p = S.proj([-14, -4, 37]); S.spark(p[0], p[1], [1, 2, 3, 3, 2, 1][f % 24 - 8]); }
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return meat_slicer_iso;
},
function(){
const companion_robot_home_iso = (() => {
  // 家庭の会話ロボット　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 64, K = 0.95;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 画面の横位置 h・手前への距離 d・高さ z から立体座標を作る
  function P(h, d, z) { return [d + h / 2, d - h / 2, z]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const white = ramp("#e4ecfc", 0.45), steel = ramp("#7c8aaa"), bezel = flat("#46567a"), screen = flat("#141c3c"), eye = flat("#30d8ff"), eyeL = flat("#a0f8ff"), pink = flat("#ff6a9a"), glint = flat("#5c70a8");
  const halo = [flat("#1c94e8"), flat("#40d0ff"), flat("#b4f4ff")], core = ramp("#1c94e8", 0.4);
  const FACE = 1.12;
  function still(S) {
    S.cyl(0, 0, 0, 2.5, 15, 13, steel);
  }
  function move(f, S) {
    const tilt = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : 0;
    const bob = Math.sin(f * TAU / N * 2), blink = (f >= 20 && f < 23) || (f >= 42 && f < 44), glow = 0.5 + 0.5 * Math.sin(f * TAU / N * 2);
    S.xf(Rax(1, 1, 0, -tilt * 0.22), [0, 0, 16], [0, 0, bob]);
    S.ell(0, 0, 17, 15.5, 15.5, 15, white, (x, y, z) => {
      return Math.abs(z - 18.5) < 0.6 ? steel : white;
    });
    const uv = (x, y, z) => { let a = Math.atan2(y, x) - FACE; a = Math.atan2(Math.sin(a), Math.cos(a)); return a * Math.hypot(x, y); };
    S.ell(0, 0, 12, 4, 4, 4, core);
    const c = [Math.cos(FACE) * 14.6, Math.sin(FACE) * 14.6];
    S.ell(c[0], c[1], 12, 2.6, 2.6, 3, core);
    S.ell(0, 0, 35, 16, 16, 13, white, (x, y, z) => {
      const u = uv(x, y, z), v = z - 35;
      const q = (u / 14) ** 4 + (v / 9) ** 4;
      if (q > 1.5) return white;
      if (q > 1) return bezel;
      for (const s of [-1, 1]) {
        const a = u - s * 6;
        if (blink) { if (Math.abs(a) < 3 && Math.abs(v - 1) < 0.8) return eye; }
        else if ((a / 2.8) ** 2 + ((v - 1) / 4) ** 2 < 1) return Math.abs(a + 1) < 0.9 && Math.abs(v - 2.6) < 0.9 ? white : (a * a / 4 + (v - 2) ** 2 / 5 < 1 ? eyeL : eye);
        if (Math.abs(u - s * 10) < 1.5 && Math.abs(v + 3.2) < 0.9) return pink;
      }
      if (Math.abs(v + 4.5 - u * u * 0.22) < 0.75 && Math.abs(u) < 2.8) return eye;
      return Math.abs(u + v + 13) < 0.7 && v > 2 ? glint : screen;
    });
    const ring = [];
    for (let i = 0; i < 40; i++) ring.push([Math.cos(i * TAU / 40) * 10, Math.sin(i * TAU / 40) * 10, 53]);
    ring.forEach((p, i) => S.ell(p[0], p[1], p[2], 1.3, 1.3, 1.2, halo[(glow > 0.6 ? 1 : 0) + ((i + f) % 20 < 4 ? 1 : 0)]));
    S.xf(null);
    const L = P(-23, 2, 17 + bob), R = P(23, 2, 17 + bob + tilt * 12);
    S.ell(L[0], L[1], L[2], 4.6, 4.6, 4.6, white);
    S.ell(R[0], R[1], R[2], 4.6, 4.6, 4.6, white);
    if (glow > 0.6) for (const h of [-19, 19]) { const p = S.proj(P(h, 0, 53)); S.dot(p[0], p[1], "#6ce0ff"); S.dot(p[0] + (h < 0 ? -1 : 1), p[1] - 3, "#6ce0ff"); }
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return companion_robot_home_iso;
},
function(){
const nail_dryer_iso = (() => {
  // ネイル硬化ライト　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 48, K = 0.83;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  let base = null, uid = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const C = h => pack(rgb(h));


  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], wires = [], dots = [], curM = null, curT = null, scrX = 0, scrY = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT;
    const c = o.c, m = curM, t = curT;
    o.bc = m ? [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形の辺から側面の平面を作る（ax: 使わない軸）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, row = [0, 0, 0, a * p[0] + b * p[1]];
      row[u] = a; row[v] = b; pl.push(...row);
      for (const e of [a0, a1]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = e; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0]; top[ax] = 1; bot[ax] = -1; pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    //<vpr>
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // 上へ伸びる柱（pts は xy）
    //</vpr>
    //<fpr>
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（pts は xz）
    //</fpr>
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    //<tube>
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.95 ? [-w[1], w[0], 0] : [1, 0, -w[0] / w[2]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const m = curM, t = curT;
      const B = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      if (m) {
        curM = []; curT = [0, 1, 2].map(i => m[i * 3] * a[0] + m[i * 3 + 1] * a[1] + m[i * 3 + 2] * a[2] + t[i]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curM.push(m[i * 3] * B[j] + m[i * 3 + 1] * B[3 + j] + m[i * 3 + 2] * B[6 + j]);
      } else { curM = B; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = m; curT = t;
    },
    //</tube>
    //<chain>
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    //</chain>
    //<wire>
    wire(pts, c, w) { wires.push([pts, C(c), w || 1]); }, // 奥行き判定つきの細い線
    //</wire>
    proj(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
    dot(x, y, c) { dots.push([Math.round(x), Math.round(y), typeof c === "number" ? c : C(c)]); },
    //<spark>
    spark(x, y, r, c) {
      if (r < 1) return;
      const e = C(c || "#ffe466");
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? e : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    }
    //</spark>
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * E;
        if (D < 0) return false;
        sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A;
      } else if (E > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const id = ++uid;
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
            scrX = x; scrY = y;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, c, w] of wires) {
      const id = ++uid;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 2) + 1;
        for (let k = 0; k <= n; k++) {
          const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const s = S.proj(q), dv = q[0] + q[1] + q[2] + 1.5;
          for (let h = 0; h < w; h++) {
            const x = s[0], y = s[1] + h;
            if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = c;
          }
        }
      }
    }
    prims = []; wires = []; curM = null; curT = null;
  }

  const white = ramp("#e4eafa", 0.45), inner = ramp("#8c3cd8", 0.5), back = ramp("#6a28a8"), lamp = flat("#f0d0ff"), skin = ramp("#f8bc94", 0.42);
  const nailA = ramp("#e8609c", 0.4), nailB = ramp("#f0206c", 0.4), blue = ramp("#40d0ff", 0.4), purple = ramp("#3a2458"), green = flat("#60f0a0");
  const Ro = 23, Ri = 17, BZ = 7;
  const arc = (a0, a1, r0, r1) => [[Math.cos(a0) * r1, BZ + Math.sin(a0) * r1], [Math.cos(a1) * r1, BZ + Math.sin(a1) * r1], [Math.cos(a1) * r0, BZ + Math.sin(a1) * r0], [Math.cos(a0) * r0, BZ + Math.sin(a0) * r0]];
  function still(S) {
    S.box(0, 0, 3.5, 24, 17, 3.5, white, (x, y, z, nx, ny) => {
      if (ny > 0.5 && z > 2 && z < 5 && x > 6 && x < 20) return x < 14 ? green : purple;
      return ny > 0.5 && Math.hypot(x + 15, z - 3.5) < 2.6 ? blue : white;
    });
  }
  function move(f, S) {
    const pulse = 0.5 + 0.5 * Math.sin(f * TAU / N * 3);
    // 奥の壁
    const wall = [];
    for (let i = 0; i <= 12; i++) wall.push([Math.cos(i * Math.PI / 12) * (Ri + 1), BZ + Math.sin(i * Math.PI / 12) * (Ri + 1)]);
    S.fpr(-15, -12, wall, back, (x, y, z, nx, ny) => {
      if (ny < 0.5) return back;
      const r = Math.hypot(x, z - BZ);
      return r < 6 + pulse * 3 ? flat("#c474ff") : r < 12 + pulse * 2 ? inner : back;
    });
    // アーチ
    for (let i = 0; i < 12; i++) {
      const a0 = i * Math.PI / 12, a1 = (i + 1) * Math.PI / 12;
      S.fpr(-15, 4, arc(a0, a1, Ri, Ro), white, (x, y, z, nx, ny, nz) => {
        const r = Math.hypot(x, z - BZ);
        if (nx * x + nz * (z - BZ) < -0.5 * r && Math.abs(ny) < 0.5) return Math.abs(y + 5) < 2 && i % 2 === 0 ? lamp : inner;
        return ny > 0.5 && r < Ri + 1.4 ? (pulse > 0.4 ? lamp : inner) : white;
      });
    }
    S.box(0, -5, 29.6, 3, 2, 0.8, purple);
    // 手
    const out = f < 8 ? 1 - f / 8 : f >= 42 ? (f - 42) / 6 : 0, oy = out * 6 - 3;
    S.ell(0, 13 + oy, 11, 9, 7, 3.6, skin);
    S.tube([0, 16 + oy, 11], [0, 24 + oy, 10], 6, 6, skin);
    const fingers = [[-7.5, 1], [-2.6, -3], [2.6, -3.5], [7.5, 0]];
    const set = f >= 24;
    const nails = [];
    for (const [x, y] of fingers) {
      S.chain([[x * 0.8, 11 + oy, 11], [x, y + oy + 1, 10]], 2.5, 2.1, skin);
      nails.push([x, y + oy + 1.2, 11.8]);
    }
    S.chain([[7, 16 + oy, 10], [13, 8 + oy, 10]], 2.8, 2.3, skin);
    nails.push([13.2, 8 + oy, 12]);
    for (const n of nails) {
      S.ell(n[0], n[1], n[2], 1.8, 2.6, 1, set ? nailB : nailA);
      const p = S.proj([n[0], n[1], n[2] + 1]); S.dot(p[0], p[1], set ? "#ffffff" : "#ffb0d0");
    }
    nails.forEach((n, i) => {
      const s = f - 24 - i * 3;
      if (s >= 0 && s < 6) { const p = S.proj([n[0], n[1], n[2] + 1]); S.spark(p[0], p[1], [1, 2, 3, 3, 2, 1][s]); }
    });
    if (pulse > 0.4) for (const x of [-10, 0, 10]) { const p = S.proj([x, -5, 17]); S.dot(p[0], p[1], "#d8a0ff"); S.dot(p[0], p[1] + 2, "#b878f0"); }
  }

  function render(t) {
    dots = [];
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); uid = 0;
      still(S); raster();
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), uid];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]); uid = base[4];
    move(t, S); raster();
    // 立体の境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const q of dots) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nail_dryer_iso;
}
]);
