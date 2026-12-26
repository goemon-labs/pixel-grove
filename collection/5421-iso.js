window.pixelBatch("5421-iso",[
function(){
const bath_stool_set_iso = (() => {
  // 銭湯の椅子と桶　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 43, OY = 56, K = 0.96;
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

  const wood = ramp("#dc9c4c", 0.5), woodD = ramp("#b87030"), yellow = ramp("#ffc828", 0.45), yellowD = ramp("#e89c18"), water = ramp("#58b8ec", 0.4), ripple = flat("#e8faff");
  const towel = ramp("#f4f8ff", 0.42), stripe = ramp("#2a5ac8"), steel = ramp("#b8c6de"), red = ramp("#e0383c"), inside = ramp("#c87c10");
  const ST = P(-17, -2, 0), B = P(13, 5, 0);
  function still(S) {
    for (const a of [-8, 8]) for (const b of [-8, 8]) S.box(ST[0] + a, ST[1] + b, 8, 2, 2, 8, woodD);
    S.box(ST[0], ST[1], 17.5, 11, 11, 2.5, wood, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(((x - ST[0] + 22) % 5.5) - 2.7) < 0.45 ? woodD : wood);
    // 手ぬぐい
    const tx = ST[0] - 1;
    S.box(tx, ST[1] + 0.5, 21, 4.6, 11.5, 1, towel, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(y - ST[1] + 7) < 1 ? stripe : towel);
    S.box(tx, ST[1] + 11.8, 14.5, 4.6, 0.8, 7.5, towel, (x, y, z) => Math.abs(z - 10) < 0.8 || Math.abs(z - 12.8) < 0.8 ? stripe : towel);
    // 蛇口
    S.tube([B[0] - 15, B[1] - 15, 0], [B[0] - 15, B[1] - 15, 35], 2.2, 2.2, steel);
  }
  function move(f, S) {
    const t = f / N, ph = t * TAU;
    S.cyl(B[0], B[1], 0, 14, 11.6, 13.4, yellow, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const u = x - B[0], v = y - B[1], r = Math.hypot(u, v);
        if (r > 11.2) return yellow;
        if (r > 10) return inside;
        const rr = Math.hypot(u + 2, v + 2);
        for (let k = 0; k < 2; k++) {
          const q = (t * 4 + k / 2) % 1;
          if (Math.abs(rr - 2 - q * 9) < 0.6) return ripple;
        }
        return water;
      }
      return Math.abs(z - 3) < 0.9 || Math.abs(z - 11.5) < 0.9 ? yellowD : yellow;
    });
    S.tube([B[0] - 15, B[1] - 15, 34], [B[0] - 3, B[1] - 3, 34], 2.2, 2.2, steel);
    S.tube([B[0] - 3, B[1] - 3, 35], [B[0] - 2, B[1] - 2, 29], 2.4, 2.4, steel);
    S.cyl(B[0] - 9, B[1] - 9, 35, 39, 1.2, 1.2, steel);
    S.box(B[0] - 9, B[1] - 9, 39.8, 3.4, 1.4, 1, red);
    const a = S.proj([B[0] - 2, B[1] - 2, 29]), b = S.proj([B[0] - 2, B[1] - 2, 14]);
    for (let y = a[1]; y <= b[1]; y++) {
      const w = Math.round(Math.sin(y * 0.6 - ph * 6) * 0.7);
      S.dot(a[0] - 1 + w, y, "#e8faff"); S.dot(a[0] + w, y, "#6cc8f8"); S.dot(a[0] + 1 + w, y, "#3a94e0");
    }
    const q = (f % 12) / 12;
    for (const s of [-1, 1]) {
      const x = b[0] + s * (3 + q * 9), y = b[1] - 1 - Math.sin(q * Math.PI) * 8;
      S.dot(x, y, "#c4ecff"); S.dot(x, y - 1, "#ffffff"); S.dot(x + 1, y, "#3a94e0");
    }
    for (let k = 0; k < 3; k++) {
      const u = (t * 2 + k / 3) % 1;
      const p = S.proj([P(2, 0, 0), P(24, 2, 0), P(-17, -2, 0)][k].map((v, i) => i === 2 ? 24 + u * 16 : v));
      for (let j = 0; j < 7; j++) {
        if (u > 0.7 && j % 2) continue;
        const x = p[0] + Math.round(Math.sin(j * 0.9 + ph * 3 + k * 2) * 1.8);
        S.dot(x, p[1] + j, "#8ca8d4"); S.dot(x + 1, p[1] + j, "#eef6ff");
      }
    }
    if (f % 24 < 5) { const p = S.proj([B[0] + 9, B[1] + 9, 14]); S.spark(p[0], p[1], [1, 2, 3, 2, 1][f % 24]); }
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
return bath_stool_set_iso;
},
function(){
const papyrus_reed_pen_iso = (() => {
  // パピルスと葦のペン　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 45, K = 0.78;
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

  const paper = ramp("#ecca84", 0.45), fiber = ramp("#d8b064", 0.45), light = ramp("#f8dea0", 0.4), roll = ramp("#d8ac5c"), core = ramp("#6e4418");
  const ink = flat("#2a1c24"), reed = ramp("#8aa034"), node = ramp("#5c6c20"), tipC = ramp("#d8b870");
  const strokes = [
    [[15, 25], [19, 21], [25, 20], [31, 23], [35, 27]],
    [[15, 25], [19, 29], [25, 30], [31, 27], [35, 23]],
    [[35, 27], [35, 23]],
    [[21, 24], [22, 24]],
    [[27, 22], [29, 25], [27, 28]],
    [[22, 41], [28, 36], [36, 36], [44, 41]],
    [[22, 41], [29, 44], [37, 44], [44, 41]],
    [[32, 39], [34, 40], [32, 42], [31, 40], [32, 39]],
    [[31, 45], [30, 49]],
    [[23, 37], [30, 33], [37, 33], [44, 36]],
    [[36, 45], [40, 49], [45, 46]]
  ];
  const segs = [];
  for (const s of strokes) for (let i = 1; i < s.length; i++) segs.push([s[i - 1], s[i]].map(p => [p[0] - 30, p[1] - 35]));
  const lens = segs.map(s => Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let drawn = [];
  function still(S) {
    for (const y of [-20, 20]) {
      S.tube([-20, y, 3.6], [20, y, 3.6], 3.6, 3.6, roll, (x, yy, z) => z > 39.5 ? (Math.hypot(x, yy) < 1.6 ? core : light) : (Math.abs((z % 13) - 2) < 0.8 ? fiber : roll));
    }
  }
  function move(f, S) {
    let left = f >= 46 ? 0 : Math.min(1, f / 36) * total, tip = [-15, -10];
    drawn = [];
    for (let i = 0; i < segs.length && left > 0; i++) {
      const [a, b] = segs[i], u = Math.min(1, left / lens[i]);
      tip = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      drawn.push([a[0], a[1], tip[0] - a[0], tip[1] - a[1]]);
      left -= lens[i];
    }
    S.box(0, 0, 1.2, 18, 18, 1.2, paper, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return fiber;
      for (const s of drawn) {
        let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[2] * s[2] + s[3] * s[3] || 1); k = k < 0 ? 0 : k > 1 ? 1 : k;
        if (Math.hypot(s[0] + s[2] * k - x, s[1] + s[3] * k - y) < 0.95) return ink;
      }
      const ix = Math.floor(x + 40), iy = Math.floor(y + 40);
      if (iy % 4 === 0 && (ix + iy) % 7 < 4) return fiber;
      return ix % 6 === 0 && (iy + ix) % 8 < 4 ? light : paper;
    });
    if (f >= 36) {
      const u = Math.min(1, (f - 36) / 10);
      tip = [tip[0] + (-15 - tip[0]) * u, tip[1] + (-10 - tip[1]) * u];
    }
    const lift = f >= 36 && f < 46 ? Math.sin((f - 36) / 10 * Math.PI) * 6 : 0;
    const at = k => [tip[0] + k * 0.75, tip[1] - k * 0.2, 2.8 + lift + k * 0.82];
    S.tube(at(0), at(3), 0.4, 1.4, ink);
    S.tube(at(3), at(8), 1.4, 2.4, tipC);
    S.tube(at(8), at(27), 2.4, 2.4, reed);
    S.tube(at(17), at(19), 2.9, 2.9, node);
    if (f >= 36 && f < 44) {
      const s = [1, 2, 3, 3, 2, 2, 1, 1][f - 36];
      for (const p of [[-16, -13, 3], [14, 11, 3]]) { const q = S.proj(p); S.spark(q[0], q[1], s); }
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
return papyrus_reed_pen_iso;
},
function(){
const finger_moistener_iso = (() => {
  // 指先湿らせ器　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 37, OY = 57, K = 0.97;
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

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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

  const green = ramp("#2ea454"), greenD = ramp("#14522c"), sponge = ramp("#ffe468", 0.42), hole = ramp("#c89c1c"), paper = ramp("#fffef4", 0.4), paperD = ramp("#c4cce0"), ink = ramp("#90a8d0");
  const skin = ramp("#f8bc94", 0.42), nail = ramp("#ffc8c4", 0.4), cuff = ramp("#3a6cc4"), water = ramp("#40c0ff", 0.35);
  const C0 = P(-15, 3, 0), B = P(17, 1, 0);
  function still(S) {
    for (let k = 0; k < 5; k++) S.box(B[0], B[1], 1.2 + k * 2.4, 9, 12, 1.1, k % 2 ? paperD : paper);
    S.box(B[0], B[1], 12.6, 9, 12, 0.6, paper, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(x - B[0]) < 6 && ((y - B[1] + 40) % 5) < 1.2 && Math.abs(y - B[1]) < 9 ? ink : paper);
    S.cyl(C0[0], C0[1], 0, 9, 10.5, 12, green);
  }
  function move(f, S) {
    const flip = f >= 24 && f < 40 ? (f - 24) / 16 : -1;
    if (flip >= 0) {
      const a = flip * Math.PI;
      S.xf(Ry(-a), [B[0] - 9, B[1], 13.6]);
      S.box(B[0], B[1], 14, 9, 11.8, 0.5, paper, (x, y) => Math.abs(y - B[1] - 3) < 0.7 || Math.abs(y - B[1] + 3) < 0.7 ? ink : paper);
      S.xf(null);
    }
    const press = f >= 10 && f < 18 ? 1 : 0;
    S.cyl(C0[0], C0[1], 9, 11.5, 12, 12, green, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x - C0[0], y - C0[1]) < 9.6 ? null : green);
    const q = f >= 10 && f < 28 ? (f - 10) / 18 : -1;
    S.cyl(C0[0], C0[1], 9, 11.8 - press, 9.6, 9.6, sponge, (x, y, z, nx, ny, nz) => {
      const u = x - C0[0], v = y - C0[1], r = Math.hypot(u, v);
      if (q >= 0 && Math.abs(r - 2 - q * 7.5) < 0.8) return water;
      return nz > 0.5 && Math.sin(u * 1.7) * Math.sin(v * 1.9) > 0.55 ? hole : sponge;
    });
    if (q >= 0 && q < 0.5) for (const s of [-1, 1]) {
      const p = S.proj([C0[0], C0[1], 12]);
      const x = p[0] + s * (7 + q * 12), y = p[1] - 3 - Math.sin(q * 2 * Math.PI) * 7;
      S.dot(x, y, "#40c0ff"); S.dot(x, y - 1, "#e8faff"); S.dot(x + 1, y, "#1c80d8");
    }
    let h;
    if (f < 10) h = 1 - f / 10;
    else if (f < 18) h = 0;
    else if (f < 26) h = (f - 18) / 8;
    else h = 1;
    const tip = [C0[0] + 1 + h * 2, C0[1] + 1 + h * 2, 14.4 - press + h * 11];
    const at = (k, z) => [tip[0] + k * 0.45, tip[1] - k * 0.45, tip[2] + z];
    S.chain([tip, at(9, 9), at(17, 14)], 2.9, 3.8, skin);
    S.ell(tip[0] - 0.2, tip[1] + 1.6, tip[2] + 2.2, 1.7, 1.4, 2.2, nail);
    S.ell(...at(22, 16), 5.6, 5.6, 5, skin);
    S.chain([at(18, 14), at(15, 7)], 2.6, 2.4, skin);
    S.tube(at(25, 18), at(30, 22), 5.2, 5.6, cuff);
    if (f >= 10 && f < 16) { const p = S.proj([C0[0] - 8, C0[1] + 6, 17]); S.spark(p[0], p[1], [2, 3, 3, 2, 2, 1][f - 10], "#40c0ff"); }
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
return finger_moistener_iso;
},
function(){
const name_badge_clip_iso = (() => {
  // 安全ピン付き名札　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 67, K = 0.9;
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

  const pinkA = ramp("#ff98bc", 0.45), pinkB = ramp("#f870a0", 0.45), pinkD = ramp("#c85484"), pinkC = ramp("#ffacc8", 0.42), cover = ramp("#d4ecfc", 0.45), card = flat("#ffffff"), head = flat("#58b4f0"), line = flat("#7c8aaa");
  const steel = ramp("#d4e0f4", 0.5), clip = ramp("#eef4ff", 0.45), gold = ramp("#e8a828"), hole = flat("#a83868");
  const circ = (cx, cz, r) => { const p = []; for (let i = 0; i < 14; i++) p.push([cx + Math.cos(i * TAU / 14) * r, cz + Math.sin(i * TAU / 14) * r]); return p; };
  const Z = 30;
  function still(S) {}
  function move(f, S) {
    let a = 0;
    if (f >= 16 && f < 24) a = (f - 16) / 8 * Math.PI;
    else if (f >= 24 && f < 40) a = Math.PI;
    else if (f >= 40) a = Math.PI + (f - 40) / 8 * Math.PI;
    const turn = a - 0.3;
    S.xf(Rz(turn), [0, 0, 0]);
    for (let k = 0; k < 8; k++) {
      const q = k * TAU / 8 + Math.PI / 2, d = (k % 2) * 0.7;
      const px0 = Math.cos(q) * 18, pz = Z + Math.sin(q) * 18;
      S.fpr(-2 - d, 1.2 + d, circ(px0, pz, 8), k % 2 ? pinkA : pinkB, (x, y, z, nx, ny) => {
        return ny < -0.5 || Math.hypot(x - px0, z - pz) > 6.6 ? pinkD : k % 2 ? pinkA : pinkB;
      });
    }
    S.fpr(-3, 2.4, circ(0, Z, 16), pinkC, (x, y, z, nx, ny) => ny < -0.5 ? pinkD : pinkC);
    // 表：透明覆いと名札
    S.box(0, 3.4, Z, 15, 1.2, 10, cover, (x, y, z, nx, ny) => {
      if (ny < 0.5) return cover;
      const u = x, v = z - Z;
      if (Math.abs(u) > 13 || Math.abs(v) > 8) return cover;
      if (Math.abs(u - v - 9) < 0.7 || Math.abs(u - v - 12) < 0.7) return cover;
      if (v > 3.5) return head;
      if ((Math.abs(v) < 0.8 && Math.abs(u) < 9) || (Math.abs(v + 4) < 0.8 && Math.abs(u) < 6)) return line;
      return card;
    });
    S.box(0, 4.4, Z + 10, 5, 1.6, 3, clip, (x, y, z, nx, ny) => ny > 0.5 && Math.abs(z - Z - 10) < 0.7 && Math.abs(x) < 3 ? line : clip);
    // 裏：安全ピン
    S.tube([-12, -5, Z], [11, -5, Z + 6], 1.7, 1.7, clip);
    S.tube([-12, -5, Z - 1], [11, -5, Z - 7], 1.7, 1.7, clip);
    S.tube([-12, -3, Z - 0.5], [-12, -5.6, Z - 0.5], 3.4, 3.4, steel, (x, y) => Math.hypot(x, y) < 1.3 ? hole : steel);
    S.box(12, -4.4, Z - 0.5, 3, 1.8, 8, gold);
    S.xf(null);
    if (f < 14) {
      const spots = [[0, Z + 25], [18, Z + 12], [20, Z - 17], [-20, Z - 17], [-20, Z + 12]][Math.floor(f / 3) % 5];
      const p = S.proj([spots[0] * 0.7, -spots[0] * 0.7, spots[1]]);
      S.spark(p[0], p[1], [2, 4, 3][f % 3]);
    }
    if (f >= 26 && f < 38) { const p = S.proj([-8, 8, Z + 1]); S.spark(p[0], p[1], [1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1, 1][f - 26]); }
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
return name_badge_clip_iso;
},
function(){
const departure_bell_iso = (() => {
  // 駅の発車ベル箱　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 35, OY = 73, K = 0.93;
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

  const teal = ramp("#3c6c80"), yellow = ramp("#ffcb3d"), dark = ramp("#2c2440"), base_ = ramp("#6c80a6"), steel = ramp("#98a8c8"), boxC = ramp("#d4deee", 0.45);
  const screen = flat("#1c2438"), lampOn = flat("#60ff80"), lampW = flat("#e8ffe8"), lampOff = flat("#1e5c34"), btn = ramp("#d8202c"), grey = flat("#7888ac");
  const red = ramp("#e0303a"), redD = ramp("#a3162a"), shine = flat("#ffb0a0");
  const PX = -12, PY = -8;
  function still(S) {
    S.box(PX, PY, 2, 11, 11, 2, base_);
    S.box(PX, PY, 29, 6, 6, 26, teal, (x, y, z) => z > 8 && z < 12 ? yellow : z >= 6 && z <= 8 ? dark : teal);
    S.box(PX, PY, 56, 7, 7, 1.6, base_);
    S.tube([PX, PY, 48], [6, PY, 48], 2, 2, steel);
  }
  function move(f, S) {
    const ringing = f < 36, shake = ringing ? [0, 1, 0, -1][f % 4] * 0.7 : 0, lamp = Math.floor(f / 8) % 3, down = f % 24 < 6 ? 1 : 0;
    S.box(PX + 6, PY + 10, 20, 12, 5, 11, boxC, (x, y, z, nx, ny) => {
      if (ny < 0.5) return boxC;
      const u = x - PX - 6, v = z - 20;
      if (v > 1 && v < 8 && Math.abs(u) < 10) {
        for (let k = 0; k < 3; k++) {
          const d = Math.hypot(u - (k - 1) * 6, v - 4.5);
          if (d < 2.3) return k === lamp ? (d < 0.9 ? lampW : lampOn) : lampOff;
        }
        return screen;
      }
      if (v < -3 && v > -7 && u > 0 && u < 9) return Math.abs(v + 5) < 0.6 ? boxC : grey;
      return boxC;
    });
    S.ell(PX + 1, PY + 15.6 - down, 15, 3, 1.8, 3, btn);
    // 赤い丸鐘
    const cx = 9 + shake, cy = PY, cz = 42;
    S.tube([cx, cy, 48], [cx, cy, cz + 10], 1.6, 1.6, steel);
    S.tube([cx, cy - 1, cz], [cx, cy + 2, cz], 13, 13, redD);
    S.ell(cx, cy + 2, cz, 12, 6, 12, red, (x, y, z) => {
      const r = Math.hypot(x - cx, z - cz);
      return r > 8 && r < 9.2 ? redD : red;
    });
    S.ell(cx, cy + 8, cz, 3.4, 2.4, 3.4, steel);
    const h = S.proj([cx - 5, cy + 8, cz + 6]);
    for (let k = 0; k < 4; k++) S.dot(h[0] + k, h[1] - (k > 1 ? 1 : 0), "#ffb0a0");
    const hit = ringing && f % 2 ? 1.2 : 0;
    S.tube([PX + 16, PY + 7, 30], [19 - hit, PY + 4, 34 + hit], 1, 1, steel);
    S.ell(19 - hit, PY + 4, 34 + hit, 2.6, 2.6, 2.6, yellow);
    if (ringing) {
      const c = S.proj([cx, cy + 3, cz]);
      for (let k = 0; k < 2; k++) {
        const q = (f / 12 + k / 2) % 1, r = 17 + q * 4, col = q < 0.5 ? "#ff8a20" : "#ffc040";
        for (const mid of [-1.25, -0.25, 0.65]) {
          for (let d = -0.3; d <= 0.3; d += 0.06) {
            const x = c[0] + Math.cos(mid + d) * r, y = c[1] + Math.sin(mid + d) * r;
            S.dot(x, y, col); S.dot(x + Math.cos(mid), y + Math.sin(mid), col);
          }
        }
      }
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
return departure_bell_iso;
},
function(){
const milestone_stone_iso = (() => {
  // 旅の道しるべ石　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 54.3, K = 0.985;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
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
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
    prims = []; post = []; lines = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("#9d9fb0"), cap = ramp("#b3b5c2"), moss = ramp("#5c9a3c"), grass = ramp("#5f8f42"), soil = ramp("#7a6450");
  const carveOff = flat("#46465a"), carveOn = flat("#ffd65a"), hi = flat("#e4e5ea"), crack = flat("#62647a");
  const stem = hex("#3f7a34"), petals = [ramp("#ff8fb0"), ramp("#fff4ea", 0.35), ramp("#8fb6ff")], core = flat("#ffcb3d");

  function build(t, S) {
    const ph = t * TAU / 48, step = Math.floor(t / 12) % 4;
    const hand = step === 0 || step === 3 ? carveOn : carveOff;
    const arrow = step === 1 || step === 3 ? carveOn : carveOff;
    S.cyl(0, 0, -4, 0, 21, 21, soil);
    S.cyl(0, 0, 0, 2, 21, 19, grass, (x, y) => (((Math.round(x * 0.8) * 7 + Math.round(y * 0.8) * 13) % 11 === 0) ? moss : grass));
    const face = (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        // 指差す手
        if ((x >= -7 && x < -1 && z >= 23 && z < 31) || (x >= -1 && x < 8 && z >= 28 && z < 31) || (x >= -5 && x < -2 && z >= 31 && z < 34)) return hand;
        if (x >= -1 && x < 3 && (Math.floor(z) === 24 || Math.floor(z) === 26)) return hand;
        // 矢印
        if (x >= -7 && x < 1 && z >= 11 && z < 15) return arrow;
        if (x >= 1 && x < 8 && Math.abs(z - 13) < (8 - x) * 0.95) return arrow;
        if (z >= 19 && z < 20 && Math.abs(x) < 7) return crack;
      }
      if (nx > 0.5 && Math.abs(y - 1 - (z - 16) * 0.3) < 0.8 && z > 10 && z < 22) return crack;
      if (z < 5 + 2.5 * Math.sin((x + y) * 0.8)) return moss;
      if (z > 34 + 2 * Math.sin(x * 0.9 - y * 0.7)) return moss;
      return stone;
    };
    S.box(0, 0, 19, 10, 8, 18, stone, face);
    const top = (x, y, z) => (x + y * 0.6 < -4 + 2 * Math.sin(z) ? moss : cap);
    S.xpr(-10, 10, [[-8, 37], [8, 37], [5, 41], [0, 43], [-5, 41]], cap, top);
    S.ell(-9, 6, 3, 5, 4, 3.5, moss);
    S.ell(8, -6, 3, 5, 5, 4, stone);
    S.ell(12, 6, 3, 3.5, 3.5, 2.6, stone);
    const flower = (u, d, h, p, m) => {
      const [x, y] = W(u, d), sw = 1.8 * Math.sin(ph * 2 + p);
      const tx = x + sw * 0.7, ty = y - sw * 0.7;
      S.line([[x, y, 2], [x, y, h * 0.6], [tx, ty, h]], stem);
      S.ell(x + 1.5, y - 1, 5, 1.8, 1.4, 1, moss);
      for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) S.ell(tx + a, ty + b, h, 1.7, 1.7, 1.3, petals[m]);
      S.ell(tx, ty, h + 1.3, 1.2, 1.2, 1.2, core);
    };
    flower(-17, 4, 16, 0, 0);
    flower(-11, 12, 8, 2, 1);
    flower(17, 3, 13, 1.4, 2);
    flower(10, 14, 6, 3, 1);
    if (step < 2 && t % 12 > 2 && t % 12 < 9) S.spark(9, 9, step === 0 ? 31 : 17, 2, hex("#fff09a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return milestone_stone_iso;
},
function(){
const rail_turntable_iso = (() => {
  // 機関車の転車台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 46.8, K = 0.85;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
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
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
    prims = []; post = []; lines = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("#a29ca8"), wall = ramp("#6d6272"), floor = ramp("#6f5d52"), rail = flat("#c9ccd8"), railD = flat("#6b6e80");
  const deck = ramp("#b85c3a"), side = ramp("#8e382c"), tie = ramp("#4a2c22"), wheel = ramp("#4c4a60"), hub = flat("#ffcb3d");
  const hut = ramp("#3f8a7c"), roof = ramp("#d02432"), lit = flat("#ffe466"), dim = flat("#e8a418"), metal = ramp("#9a9db0");
  const red = ramp("#f75218"), green = ramp("#2fb56a");

  function build(t, S) {
    const a = t * TAU / 48 + 0.35;
    S.cyl(0, 0, -6, 4, 28, 28, stone, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) {
        const an = Math.atan2(y, x) * 9;
        return (Math.floor(z + 10) % 5 === 0 || Math.abs(an - Math.round(an)) < 0.09) ? wall : stone;
      }
      const r = Math.hypot(x, y);
      if (r >= 23.5) {
        const an = Math.atan2(y, x) * 16 / TAU;
        return r > 24.5 && Math.abs(an - Math.round(an)) < 0.07 ? wall : stone;
      }
      const fr = Math.hypot(x - 6, y - 6);
      if (fr >= 23.5) return r > 22.5 ? railD : wall;
      if (Math.abs(fr - 18.5) < 0.8) return rail;
      if (Math.abs(fr - 17) < 0.8) return railD;
      if (Math.abs(fr - 17.8) < 2.2 && Math.floor((Math.atan2(y - 6, x - 6) + 4) * 11) % 2 === 0) return tie;
      return floor;
    });
    S.cyl(0, 0, -1, 5, 6, 5, metal);
    S.xf(Rz(a), [0, 0, 0]);
    S.box(0, 0, 5.5, 25, 7, 1.5, side);
    S.box(0, 0, 8, 25, 7, 1, deck, (x, y) => (((x + 100) % 4) < 1.4 && Math.abs(y) < 5.5 ? tie : deck));
    for (const v of [-3.5, 3.5]) S.box(0, v, 9.6, 24.5, 0.8, 0.8, rail);
    for (const u of [-23, 23]) for (const v of [-7.6, 7.6]) {
      S.ell(u, v, 4, 3.4, 1.5, 3.4, wheel);
      S.ell(u, v * 1.18, 4, 1.2, 0.8, 1.2, hub);
    }
    const win = (x, y, z, nx, ny, nz) => (nz < 0.5 && z > 14 && z < 19 && Math.abs(Math.abs(nx) > 0.5 ? y - 10.5 : x + 17) < 2.4 ? (t % 24 < 12 ? lit : dim) : hut);
    S.box(-17, 10.5, 14, 5, 4.5, 7, hut, win);
    S.box(-17, 10.5, 6.5, 5.5, 5, 1, side);
    S.cyl(-17, 10.5, 21, 27, 8, 0.6, roof);
    S.cyl(22, -5, 9, 16, 1, 1, rail);
    S.ell(22, -5, 17.5, 2.4, 2.4, 2.4, t % 12 < 6 ? red : green);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rail_turntable_iso;
},
function(){
const crossing_flag_stand_iso = (() => {
  // 横断旗の設置箱　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.4, OY = 54.7, K = 0.795;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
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
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
    prims = []; post = []; lines = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const yel = ramp("#ffc21f"), flagC = ramp("#ffd21f", 0.45), stripe = flat("#2c2a3a"), pole = ramp("#a86a32"), tip = ramp("#d8d9de", 0.3);
  const walk = ramp("#aaa9b6"), seam = flat("#7b7a8c"), white = ramp("#fffaf2", 0.3), blue = flat("#2b5fb8"), inside = flat("#4a2c18");
  const skin = ramp("#f0b890", 0.4), sleeve = ramp("#2b5fb8"), rim = ramp("#ffdc48", 0.45);

  function build(t, S) {
    const ph = t * TAU / 48;
    const sm = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
    const lift = sm(6, 15, t) * (1 - sm(36, 45, t));
    const wave = t >= 15 && t < 36 ? Math.sin((t - 15) / 21 * TAU * 3) : 0;
    S.box(0, 0, -2.5, 18, 18, 2.5, walk, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) < 0.7 || Math.abs(y) < 0.7) ? seam : walk));
    const flag = (base, dir, len, side, p, fly) => {
      const l = Math.hypot(dir[0], dir[1], dir[2]), d = [dir[0] / l, dir[1] / l, dir[2] / l];
      const tp = [base[0] + d[0] * len, base[1] + d[1] * len, base[2] + d[2] * len];
      S.chain([base, tp], 0.9, 0.9, pole, null, 1.4);
      S.ell(tp[0], tp[1], tp[2] + 0.8, 1.6, 1.6, 1.6, tip);
      // 旗は厚みのある板を5枚つないで波打たせる（右の旗はx軸方向、左の旗はy軸方向）
      for (let i = 0; i < 5; i++) {
        const u0 = 0.5 + i * 2.6, u1 = u0 + 2.7, w = u => Math.sin(p - u * 0.45) * u * 0.14 * fly;
        const z = tp[2], w0 = w(u0), w1 = w(u1);
        const q = [[u0, z - 10 + w0], [u1, z - 10 + w1], [u1, z + w1], [u0, z + w0]];
        const band = (x, y, zz) => {
          const u = side > 0 ? x - tp[0] : y - tp[1], h = z + w(u) - zz;
          return h > 5 && h < 7 ? stripe : flagC;
        };
        if (side > 0) S.fpr(tp[1] - 0.7, tp[1] + 0.7, q.map(c => [tp[0] + c[0], c[1]]), flagC, band);
        else S.xpr(tp[0] - 0.7, tp[0] + 0.7, q.map(c => [tp[1] + c[0], c[1]]), flagC, band);
      }
    };
    flag([-4, 2, 18], [-0.4, 0.3, 1], 23, -1, ph * 2, 1);
    flag([-3, -5, 18], [-0.12, -0.12, 1], 32, -1, ph * 2 + 2, 1);
    const front = [4 + lift * 7, -1 + lift * 3, 18 + lift * 10];
    const dir = [0.4 + wave * 0.28, -0.4 - wave * 0.28, 1];
    if (lift < 0.5) flag(front, dir, 19, 1, ph * 3, 1);
    S.cyl(0, 0, 0, 3, 12.5, 12.5, stripe);
    S.cyl(0, 0, 3, 24, 11, 11.5, yel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) < 9.5 ? inside : rim;
      const u = (Math.atan2(y, x) - Math.PI / 4) * 11.3;
      if (z > 18 && z < 20) return stripe;
      if (Math.abs(u) < 6.5 && z > 6 && z < 17) {
        if (Math.hypot(u - 0.3, z - 14.5) < 1.5) return blue;
        const seg = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, k = clamp(((u - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(u - ax - dx * k, z - az - dz * k) < 0.8; };
        if (seg(0, 13, -0.5, 10.5) || seg(-0.5, 10.5, -3, 7.5) || seg(-0.5, 10.5, 2.5, 7.5) || seg(0, 12, 3, 11)) return blue;
        return white;
      }
      return yel;
    });
    if (lift >= 0.5) {
      flag(front, dir, 17, 1, ph * 6, 1.4);
      const h = [front[0] + dir[0] * 4, front[1] + dir[1] * 4, front[2] + 4];
      S.ell(h[0], h[1], h[2], 3.4, 3.4, 3, skin);
      S.chain([[h[0] + 2, h[1] + 2, h[2] - 3], [h[0] + 6, h[1] + 4, h[2] - 8]], 2.6, 2.8, sleeve);
      if (Math.abs(wave) > 0.7) for (let i = 0; i < 3; i++) S.dot(front[0] + 14 * Math.sign(wave) * 0.7, front[1] - 14 * Math.sign(wave) * 0.7, front[2] + 12 + i * 3, hex("#ffffff"), 2, 1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return crossing_flag_stand_iso;
},
function(){
const sarafan_iso = (() => {
  // 刺繍のサラファン衣装　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.8, OY = 61.6, K = 0.88;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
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
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
    prims = []; post = []; lines = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d02432"), redD = ramp("#a3162a"), white = ramp("#eeeaf4", 0.42), gold = ramp("#ffcb3d", 0.45), navy = ramp("#2a2f6e");
  const blue = flat("#4d8ae0"), teal = flat("#5ad0b0"), orange = flat("#ff8a4a"), flash = flat("#fff09a"), pearl = ramp("#fffefd", 0.3), gem = ramp("#2b7fd8");

  function build(t, S) {
    const ph = t * TAU / 48, sway = 1.4 * Math.sin(ph), lit = Math.floor(t / 4) % 6;
    const front = (x, y) => Math.atan2(y, x) - Math.PI / 2, turn = -0.38;
    // スカート（裾が少し揺れる）
    const skirt = (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y), a = front(x, y) - 0.38, u = a * r;
      if (z < 9) {
        if (z > 7.6 || z < 1.6) return gold;
        const k = ((a / (TAU / 16)) % 1 + 1) % 1, i = ((Math.floor(a / (TAU / 16)) % 6) + 6) % 6;
        const dm = Math.abs(k - 0.5) * 7 + Math.abs(z - 4.6);
        if (dm < 2.8) return i === lit ? flash : i % 2 ? teal : orange;
        return navy;
      }
      if (Math.abs(u) < 4.5) {
        if (Math.abs(u) > 3.4) return redD;
        if (Math.abs(u) < 1.2 && z % 5 < 2) return blue;
        return gold;
      }
      const fold = ((a * 2.6) % 1 + 1) % 1;
      return fold < 0.2 ? redD : red;
    };
    S.xf(Ry(sway * 0.04), [0, 0, 28]);
    S.cyl(0, 0, 0, 29, 18, 8.5, red, skirt);
    S.xf(Rz(turn));
    // 胸と肩紐
    S.cyl(0, 0, 28, 39, 8.5, 7.5, white, (x, y, z) => {
      const a = front(x, y);
      if (z < 31) return gold;
      if (Math.abs(Math.abs(a) - 0.85) < 0.2) return red;
      if (z > 36.5 && Math.abs(a) < 0.6) return red;
      return white;
    });
    // ふくらむ袖
    for (const s of [-1, 1]) {
      const sx = s * 11.5, sy = 0, ex = s * 18, ey = 2, wx = s * 20, wy = 3;
      S.ell(sx, sy, 34, 5.2, 5.2, 5.4, white, (x, y, z) => {
        const u = x - sx;
        return Math.abs(u) + Math.abs(z - 35) < 2.6 ? (Math.abs(u) + Math.abs(z - 35) < 1 ? gold : red) : white;
      });
      S.chain([[sx, sy, 32], [ex, ey, 22]], 4, 3, white);
      S.ell(wx, wy, 19.5, 3.5, 3.5, 2.6, red, (x, y, z) => (Math.abs(z - 20) < 0.8 ? gold : red));
    }
    S.cyl(0, 0, 39, 45, 3, 3, redD);
    // 頭飾り（ココシニク）
    const crown = [[-13, 45], [-12, 51], [-8, 56], [-3, 59], [0, 61], [3, 59], [8, 56], [12, 51], [13, 45], [6, 48], [0, 49], [-6, 48]];
    const cpat = (u, z) => {
      const edge = Math.hypot(u, (z - 45) * 0.85);
      if (edge > 11.2) return gold;
      if (Math.hypot(u, z - 54) < 2.9) return Math.hypot(u, z - 54) < 2 ? gem : gold;
      if (Math.abs(edge - 8.6) < 0.8 && Math.floor(u * 0.6 + 20) % 2 === 0) return pearl;
      return red;
    };
    // 画面に対して斜めに立つ板
    
    S.fpr(-2, 1, [crown[0], crown[1], crown[2], crown[11]], red, (x, y, z) => cpat(x, z));
    S.fpr(-2, 1, [crown[11], crown[2], crown[3], crown[4], crown[10]], red, (x, y, z) => cpat(x, z));
    S.fpr(-2, 1, [crown[10], crown[4], crown[5], crown[6], crown[9]], red, (x, y, z) => cpat(x, z));
    S.fpr(-2, 1, [crown[9], crown[6], crown[7], crown[8]], red, (x, y, z) => cpat(x, z));
    S.xf(null);
    const a = lit * TAU / 16 - TAU / 8 + 0.38;
    S.spark(17 * Math.cos(a + Math.PI / 2), 17 * Math.sin(a + Math.PI / 2), 4, 2, hex("#fff09a"));
    if (t % 24 < 8) S.spark(1, 2, 54, t % 24 < 4 ? 1 : 2, hex("#8fd8ff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sarafan_iso;
},
function(){
const fustanella_iso = (() => {
  // 白ひだスカートの衛兵服　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 66.8, K = 1.031;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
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
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
    prims = []; post = []; lines = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#e6e3f0", 0.45), white2 = ramp("#c4c0da", 0.45), white3 = ramp("#fffefd", 0.3), navy = ramp("#2f3f86"), gold = ramp("#ffcb3d", 0.45);
  const red = ramp("#dc3038"), black = ramp("#34324a"), skin = ramp("#f0b890", 0.4), sh = flat("#2c2a3a");

  function build(t, S) {
    const ph = t * TAU / 48, sw = Math.sin(ph * 2), hop = Math.abs(sw) * 2.5;
    const front = (x, y) => Math.atan2(y, x) - Math.PI / 4;
    for (const s of [-1, 1]) {
      const [x, y] = W(s * 6, 0), [tx, ty] = W(s * 8, 6);
      S.cyl(x, y, 3, 22, 3, 3.8, white, (a, b, z) => (z > 13 && z < 15.5 ? sh : white));
      S.chain([[x, y, 2.5], [tx, ty, 2.5]], 3.4, 2.8, red);
      S.ell(tx, ty, 1, 3.6, 3.6, 1.4, black);
      S.ell(tx, ty, 6 + hop, 2.8, 2.8, 2.6, black);
      S.dot(tx + 1, ty + 1, 8.5 + hop, hex("#c9ccd8"));
    }
    // ひだスカート
    S.cyl(0, 0, 14, 31, 19, 8, white, (x, y, z) => {
      const a = front(x, y) + sw * 0.05 * (31 - z) / 10, k = a * 30 / TAU;
      const i = ((Math.floor(k) % 2) + 2) % 2;
      if (z < 16.5 + 1.8 * Math.sin(a * 9 + ph * 2) + (i ? 1.5 : 0) - 0.5) return null;
      return i ? white2 : k - Math.floor(k) < 0.35 ? white3 : white;
    });
    // 胴衣
    S.cyl(0, 0, 30, 43, 8, 8.5, white, (x, y, z) => {
      const a = front(x, y), u = a * 8.3;
      if (z < 33) return z > 31 && z < 32 ? gold : red;
      if (Math.abs(u) < 1) return z % 3 < 1.2 ? gold : white;
      const open = 2 + (z - 33) * 0.3;
      if (Math.abs(u) < open) return white;
      if (Math.abs(u) < open + 1.2) return gold;
      if (Math.abs(u) < 7.5 && Math.hypot(Math.abs(u) - 5.4, z - 38) < 1.6) return gold;
      return navy;
    });
    for (const s of [-1, 1]) {
      const [sx, sy] = W(s * 9, 0), [ex, ey] = W(s * 17 + 0, 2);
      S.chain([[sx, sy, 40], [ex, ey, 29 + sw * s * 1.5]], 3.3, 4.4, white);
      S.ell(ex, ey, 25.5 + sw * s * 1.5, 2.4, 2.4, 2.4, skin);
    }
    S.ell(0, 0, 44, 3, 3, 2.4, skin);
    // 赤い帽子と房
    S.cyl(0, 0, 45, 53, 7.5, 6.5, red, (x, y, z) => (z < 47 ? flatBand : red));
    const [ax, ay] = W(5, 0), [bx, by] = W(9 + sw, 1), [cx, cy] = W(10 + sw * 2, 2);
    S.chain([[0, 0, 54], [ax, ay, 55], [bx, by, 51]], 0.9, 0.9, black);
    S.chain([[bx, by, 51], [cx, cy, 41]], 1.4, 2.4, black, (x, y, z) => (z > 47 && z < 49.5 ? gold : black));
    if (t % 16 < 6) S.spark(8, 4, 37, t % 16 < 3 ? 1 : 2, hex("#fff09a"));
  }
  const flatBand = flat("#7a1220");

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fustanella_iso;
}
]);
