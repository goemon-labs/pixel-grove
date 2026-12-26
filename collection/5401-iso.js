window.pixelBatch("5401-iso",[
function(){
const rakugan_iso = (() => {
  // 四季の落雁　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 46, K = 1;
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

  const lac = ramp("#b02c32"), lacD = ramp("#6e1522"), gold = ramp("#e0b050");
  const kiku = ramp("#ffdf7a", 0.42), momiji = ramp("#ff9450", 0.42), ume = ramp("#ffa8c0", 0.42), green = ramp("#b4e4a8", 0.45);
  const disc = (cx, cy, r, a0, a1) => {
    const p = [];
    for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  };
  function still(S) {
    S.box(0, 0, 2, 17, 17, 2, lacD, (x, y, z, nx, ny, nz) => nz > 0.5 ? lac : lacD);
    for (const s of [-1, 1]) {
      S.box(s * 16, 0, 5, 1.5, 17.5, 1.5, lac, (x, y, z, nx, ny, nz) => nz > 0.5 ? gold : lac);
      S.box(0, s * 16, 5, 17.5, 1.5, 1.5, lac, (x, y, z, nx, ny, nz) => nz > 0.5 ? gold : lac);
    }
    // 菊（奥）
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10;
      S.cyl(-7.5 + Math.cos(a) * 5.2, -7.5 + Math.sin(a) * 5.2, 4, 8, 2.1, 2.1, kiku);
    }
    S.cyl(-7.5, -7.5, 4, 9, 4.8, 4.8, kiku, (x, y, z) => {
      const r = Math.hypot(x + 7.5, y + 7.5);
      return r < 1.7 ? momiji : z > 8.5 && r > 2.6 && Math.cos(Math.atan2(y + 7.5, x + 7.5) * 10) > 0.6 ? gold : kiku;
    });
    // 紅葉（右）
    const mx = 7.5, my = -7.5;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 4 + (i - 3) * 0.82, L = i === 3 ? 9.5 : i === 0 || i === 6 ? 6 : 8;
      S.vpr(4, 8, [[mx + Math.cos(a) * L, my + Math.sin(a) * L], [mx + Math.cos(a + 1.4) * 3, my + Math.sin(a + 1.4) * 3], [mx, my], [mx + Math.cos(a - 1.4) * 3, my + Math.sin(a - 1.4) * 3]], momiji, (x, y, z) => {
        const d = Math.abs((x - mx) * Math.sin(a) - (y - my) * Math.cos(a));
        return z > 7.5 && d < 0.55 ? lac : momiji;
      });
    }
    // 梅（左）
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + 0.3;
      S.cyl(-7.5 + Math.cos(a) * 4.4, 7.5 + Math.sin(a) * 4.4, 4, 8.5, 3.5, 3.5, ume);
    }
    S.cyl(-7.5, 7.5, 4, 9.5, 2, 2, kiku);
  }
  function move(f, S) {
    const open = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : f < 44 ? 1 - (f - 36) / 8 : 0;
    const g = Math.round(open * 3) * 0.55, c = 7.5;
    for (const s of [-1, 1]) {
      const ox = c + s * g * 0.9, oy = c - s * g * 0.9, mid = s > 0 ? -Math.PI / 4 : Math.PI * 3 / 4;
      const pat = (x, y, z, nx, ny, nz) => {
        if (!g) return green;
        const d = (x - ox) * Math.cos(mid) + (y - oy) * Math.sin(mid), t = (x - ox) * Math.sin(mid) - (y - oy) * Math.cos(mid);
        const zig = Math.abs(((t * s + 40) % 4) - 2) * 0.7;
        if (nz > 0.5 && d < zig) return null;
        return d < zig + 1.1 ? flat("#fffbe8") : green;
      };
      S.vpr(4, 9, disc(ox, oy, 5.8, mid - Math.PI / 2, mid + Math.PI / 2), green, pat);
      for (const da of [-0.95, 0.25]) S.cyl(ox + Math.cos(mid + da * s) * 5, oy + Math.sin(mid + da * s) * 5, 4, 8.5, 3, 3, green);
      if (!g) S.cyl(c, c, 8, 10, 1.6, 1.6, kiku);
    }
    if (f >= 10 && f < 40) {
      const b = S.proj([c, c, 9]);
      for (let k = 0; k < 9; k++) {
        if (f - 10 < k) continue;
        const q = Math.min(1, (f - 10 - k) / 10);
        S.dot(b[0] + (k * 7) % 9 - 4, b[1] + 1 + q * (7 + (k % 3) * 2), k % 2 ? "#e4fadc" : "#ffffff");
      }
    }
    const s = f % 16, spot = [[-7.5, -7.5, 10], [7.5, -7.5, 9], [-7.5, 7.5, 10]][Math.floor(f / 16)];
    if (s < 6) { const p = S.proj(spot); S.spark(p[0] - 3, p[1] - 2, [1, 2, 3, 2, 1, 1][s]); }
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
return rakugan_iso;
},
function(){
const sawachi_platter_iso = (() => {
  // 豪快な皿鉢料理　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 46, K = 1;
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

  const ai = ramp("#2e4aa4"), china = ramp("#eef2fc", 0.45), leaf = ramp("#34984a"), fry = ramp("#e8962c"), fryD = ramp("#b8661c");
  const orange = ramp("#ffa828"), red = ramp("#d8303c"), lime = ramp("#98d444"), katsuo = ramp("#d84450"), skin = ramp("#5a2830");
  const rice = ramp("#fbf6e8", 0.42), salmon = ramp("#ff7a3c"), tuna = ramp("#c4243c"), egg = ramp("#ffcc30"), nori = ramp("#1c3c28");
  function still(S) {
    S.cyl(0, 0, 0, 3, 17, 23, ai);
    S.cyl(0, 0, 3, 6, 23, 24, ai, (x, y, z) => {
      if (z < 5.5) return ai;
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      if (r > 19.5) return r > 20.5 && r < 23 && Math.cos(a * 18) > 0.55 ? china : ai;
      return china;
    });
    // 大葉
    for (const [x, y] of [[-12, 0], [0, -12], [-10, -10]]) S.ell(x, y, 7.5, 7, 7, 2, leaf, (lx, ly) => Math.abs(lx - x - ly + y) < 0.8 ? lime : leaf);
    // 揚げ物の山と海老
    for (const [x, y, z, r] of [[-11, -2, 10, 4.6], [-2, -11, 10, 4.6], [-9, -9, 11, 5], [-6, -4, 10, 4.4], [-4, -8, 15, 4.4], [-8, -5, 16, 4.2]]) {
      S.ell(x, y, z, r, r, r - 0.8, fry, (lx, ly, lz) => Math.sin(lx * 2.3) + Math.sin(ly * 2.7 + lz * 2.1) > 1.1 ? fryD : fry);
    }
    S.chain([[-7, -7, 17], [-9, -9, 22], [-12, -10, 24]], 2.4, 1.6, fry);
    S.ell(-14, -10, 24.5, 2.4, 1.4, 2, red);
    // 果物
    S.tube([7, -15, 11], [7.6, -12.6, 11], 6, 6, orange, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return orange;
      const r = Math.hypot(x, y);
      return r > 4.8 ? orange : r > 3.8 || Math.abs(Math.sin(Math.atan2(y, x) * 3)) < 0.22 ? rice : egg;
    });
    for (const [x, y] of [[14, -8], [15, -2]]) { S.ell(x, y, 8.8, 3.2, 3.2, 3.6, red); S.ell(x, y, 12.6, 2.4, 2.4, 1, leaf); }
    for (const [x, y, z] of [[-15, 6, 8.5], [-13, 10, 8.5], [-14, 8, 11.5]]) S.ell(x, y, z, 2.8, 2.8, 2.8, lime);
    // 鰹のたたき
    for (let i = 0; i < 5; i++) {
      const x = -7 + i * 4.4, y = 12 - i * 1.2;
      S.xf(Rz(-0.25), [x, y, 8]);
      S.box(x, y, 8.6, 1.7, 5.4, 2.8, katsuo, (lx, ly, lz) => Math.abs(ly - y) > 4.2 || lz < 7.2 ? skin : (lz > 11 && Math.abs(ly - y) < 1.2) ? salmon : katsuo);
      S.xf(null);
    }
    // 寿司
    const sushi = (x, y, top) => {
      S.ell(x, y, 8, 4.6, 3.2, 2.6, rice);
      S.ell(x, y, 10.4, 5.2, 3.6, 2, top, lx => Math.abs(((lx - x) % 3.4) - 0.6) < 0.5 ? rice : top);
    };
    sushi(8, -1, salmon);
    sushi(14, 6, tuna);
    sushi(3, 4, egg);
    S.box(3, 4, 10.5, 1.2, 4, 2.3, nori);
  }
  function move(f, S) {
    const ph = f * TAU / N;
    for (let k = 0; k < 3; k++) {
      const q = (f / N * 2 + k / 3) % 1, x = [23, 35, 45][k], y = 17 - q * 10;
      for (let j = 0; j < 7; j++) {
        if (q > 0.72 && j % 2) continue;
        const sx = x + Math.round(Math.sin(j * 1.1 + ph * 2 + k) * 1.6);
        S.dot(sx, y + j, "#ffffff"); S.dot(sx + 1, y + j, "#c8d4ea");
      }
    }
    const spot = [[1, 11, 12], [-9, -9, 16], [8, -1, 12], [7, -13, 15]][Math.floor(f / 12)], s = f % 12;
    if (s < 6) { const p = S.proj(spot); S.spark(p[0], p[1], [1, 2, 3, 3, 2, 1][s]); }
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
return sawachi_platter_iso;
},
function(){
const traction_frame_iso = (() => {
  // 脚の牽引装置　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 41, OY = 62, K = 0.92;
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

  const steel = ramp("#a8b8d4"), sheet = ramp("#e4ecfa", 0.45), bedB = ramp("#6c80a6"), gown = ramp("#58a4b4");
  const bandage = ramp("#f4d8a4", 0.45), wrap = ramp("#b8946c"), skin = ramp("#f4ac84", 0.45), blue = ramp("#3a7cc4"), brass = ramp("#e0a82c"), rope = "#9a7440";
  function still(S) {
    for (const x of [-18, 18]) for (const y of [-8, 8]) S.tube([x, y, 0], [x, y, 6], 1.3, 1.3, bedB);
    S.box(0, 0, 8, 20, 10, 2.5, bedB);
    S.box(0, 0, 12.5, 19.5, 9.5, 2, sheet);
    S.box(-21, 0, 14, 1.5, 10.5, 9, steel);
    S.ell(-13, 0, 16.5, 5, 6.5, 2.8, sheet);
    S.ell(-6, 0, 17.5, 5.5, 5.5, 4.2, gown);
    // 枠
    for (const x of [-19, 19]) S.tube([x, -10, 6], [x, -10, 45], 1.3, 1.3, steel);
    S.tube([-19, -10, 45], [19, -10, 45], 1.3, 1.3, steel);
    for (const x of [-1, 13]) S.tube([x, -10, 45], [x, 1, 45], 1, 1, steel);
  }
  function move(f, S) {
    const ph = f * TAU / N, sw = Math.sin(ph * 2) * 2.6, bob = Math.sin(ph * 2 + 1) * 0.9;
    const knee = [3, 2, 28 + bob], foot = [14, 2, 27 + bob];
    const band = (x, y, z) => Math.abs(((x * 0.8 + z * 0.55) % 3.4 + 3.4) % 3.4 - 1.7) < 0.55 ? wrap : bandage;
    S.tube([-5, 1, 18], knee, 4.6, 3.8, bandage, (x, y, z) => z % 3.4 < 1 ? wrap : bandage);
    S.ell(knee[0], knee[1], knee[2], 3.9, 3.9, 3.9, bandage);
    S.tube(knee, foot, 3.8, 2.8, bandage, (x, y, z) => z % 3.4 < 1 ? wrap : bandage);
    S.ell(16.5, 2, foot[2] + 3, 2.2, 3, 4.6, skin);
    S.box(8.5, 2, knee[2] - 2.5, 2, 4.8, 2.6, blue);
    // 滑車と紐
    for (const x of [-1, 13]) {
      S.tube([x, 0, 45], [x, 0, 42], 0.7, 0.7, steel);
      S.tube([x, -0.2, 39.5], [x, 2.4, 39.5], 3.2, 3.2, steel, (lx, ly) => Math.hypot(lx, ly) < 1.1 ? bedB : (Math.hypot(lx - Math.cos(ph * 3) * 2, ly - Math.sin(ph * 3) * 2) < 0.9 ? sheet : steel));
    }
    S.wire([[8, 4, knee[2] + 1], [-1, 3, 39.5]], rope);
    S.wire([[-1, 2, 43], [13, 2, 43]], rope);
    S.wire([[16, 2, foot[2] + 6], [13, 2, 39.5]], rope);
    const w = [24 + sw * 0.4, 6 - sw * 0.4, 18 - bob * 2];
    S.wire([[15, 2, 40], w], rope);
    S.cyl(w[0], w[1], w[2] - 6, w[2] - 1, 4.4, 4.4, brass);
    S.cyl(w[0], w[1], w[2] - 12, w[2] - 7, 3.8, 3.8, brass);
    S.cyl(w[0], w[1], w[2] - 1, w[2] + 1.5, 1.2, 1.2, steel);
    if (f % 24 < 5) { const p = S.proj([w[0], w[1] + 3, w[2] - 2]); S.spark(p[0] - 1, p[1], [1, 2, 2, 1, 1][f % 24]); }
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
return traction_frame_iso;
},
function(){
const infrared_lamp_iso = (() => {
  // 赤外線治療灯　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 56, K = 0.93;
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

  const steel = ramp("#9aaac8"), steelD = ramp("#56648a"), shell = ramp("#d8262e"), skin = ramp("#f8b890", 0.45), towel = ramp("#e8eefc", 0.45), hair = ramp("#6e3c28");
  const glow = [flat("#c12d18"), flat("#ff6a2a"), flat("#ffc040"), flat("#fff6c0")];
  const A = P(-21, 0, 0), H = P(-8, -3, 38);
  const D = [0.78, 0.42, -0.46];
  const along = (k, z) => [H[0] + D[0] * k, H[1] + D[1] * k, H[2] + D[2] * k + (z || 0)];
  function still(S) {
    S.cyl(A[0], A[1], 0, 3.5, 9, 8, steelD);
    S.cyl(A[0], A[1], 3.5, 5, 5, 3, steel);
    S.tube([A[0], A[1], 4], [A[0], A[1], 34], 1.8, 1.8, steel);
    S.cyl(A[0], A[1], 17, 22, 3, 3, steelD);
    S.chain([[A[0], A[1], 34], [A[0] + 1, A[1] - 1, 43], P(-17, -2, 47), along(-9, 3), along(-4)], 1.9, 1.9, steel);
    // 肩と頭
    const B = P(17, 4, 0);
    S.ell(B[0], B[1], 8, 11, 11, 10, skin, (x, y, z) => z < 8 + Math.sin(x * 0.4) ? towel : skin);
    S.cyl(B[0] + 2, B[1] - 2, 15, 22, 4, 3.6, skin);
    S.ell(B[0] + 3, B[1] - 3, 26, 6.4, 6.4, 6.8, skin, (x, y, z) => z > 28.5 || (x - B[0] - 3) + (y - B[1] + 3) < -2.5 ? hair : skin);
    S.box(B[0], B[1], 2, 10, 10, 2, towel);
  }
  function move(f, S) {
    const pulse = f % 12 < 6 ? 1 : 0;
    S.tube(along(-5), along(2), 5, 10.5, shell);
    S.tube(along(-8), along(-5), 2.6, 5, steelD);
    S.tube(along(2), along(3.6), 11, 11, steel, (x, y, z) => {
      if (z < 1.5) return steel;
      const r = Math.hypot(x, y);
      return r > 9.2 ? steel : r > 7 ? glow[0] : r > 4.4 - pulse ? glow[1] : r > 2 ? glow[2] : glow[3];
    });
    const a = S.proj(along(3)), b = S.proj(along(20)), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let k = 0; k < 3; k++) {
      const q = (f / N * 3 + k / 3) % 1, r = 10 + q * 12;
      for (let t = -0.5; t <= 0.5; t += 0.05) {
        const wob = Math.sin(t * 24) * 1.1;
        const x = a[0] + Math.cos(ang + t) * (r + wob), y = a[1] + Math.sin(ang + t) * (r + wob);
        S.dot(x, y, q < 0.35 ? "#ff5a1e" : q < 0.7 ? "#ff8a2a" : "#ffb45a");
        if (q < 0.7) S.dot(x + 1, y, "#ffd45a");
      }
    }
    if (f % 24 < 5) { const p = S.proj(along(-2, 9)); S.spark(p[0], p[1], [1, 2, 3, 2, 1][f % 24]); }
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
return infrared_lamp_iso;
},
function(){
const medicine_handbook_iso = (() => {
  // お薬手帳と処方袋　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 44, OY = 56, K = 1;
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

  const bag = ramp("#f4e8c8", 0.42), fold = ramp("#d4bc88"), cover = ramp("#1e8a4c"), page = ramp("#fffaec", 0.42), ink = ramp("#88aec4");
  const red = ramp("#e8444c"), blue = ramp("#4a9ae0"), yel = ramp("#ffc83c"), pink = ramp("#f0609a"), white = flat("#ffffff"), line = flat("#5a4c5c");
  const seg = (u, v, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay; let k = ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy); k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - u, ay + k * dy - v);
  };
  function still(S) {
    // 処方袋（奥に立てる）
    S.box(0, -13, 18, 12, 3.5, 18, bag, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return fold;
      if (ny < 0.5) return bag;
      if (z > 31) return Math.abs(z - 31.6) < 0.6 ? line : fold;
      const c = seg(x, z, -7, 17, 0, 25);
      if (c < 3.4) return c > 2.5 ? line : (x + z > 17.5 ? blue : red);
      const r = Math.hypot(x - 5.5, z - 16);
      if (r < 4.5) return r > 3.5 ? line : Math.abs(x - 5.5 - (z - 16)) < 0.7 ? fold : yel;
      if ((Math.abs(z - 8) < 0.7 && Math.abs(x) < 8) || (Math.abs(z - 4) < 0.7 && x > -8 && x < 3)) return ink;
      return bag;
    });
    // 手帳（開いた状態）
    S.box(0, 6, 1.5, 19, 12, 1.5, cover);
    for (const s of [-1, 1]) {
      S.box(s * 8.8, 6, 3.8, 8.6, 10.5, 1, page, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return Math.floor(z * 2) % 2 ? fold : page;
        if (Math.abs(x) < 1) return fold;
        const u = Math.abs(x);
        return u > 3 && u < 14.5 && Math.abs(((y + 4) % 4.2) - 2.1) < 0.55 && y > -2 && y < 14 ? ink : page;
      });
    }
  }
  function move(f, S) {
    if (f < 14) {
      const a = (f / 14) * Math.PI;
      S.xf(Ry(-a), [0, 0, 5]);
      S.box(8.6, 6, 5.2, 8.4, 10.3, 0.55, page, (x, y, z, nx, ny, nz) => Math.abs(nz) > 0.5 && x > 3 && x < 14 && (Math.abs(y - 3) < 0.6 || Math.abs(y - 9) < 0.6) ? ink : page);
      S.xf(null);
    }
    if (f >= 16) {
      const q = Math.min(1, (f - 16) / 8), sq = f >= 24 && f < 28 ? 1.25 : 1, out = f >= 44 ? (f - 43) * 0.2 : 0;
      const r = (5.6 - out * 4) * sq, cx = -8, cy = 8, z = 5 + (1 - q * q) * 24;
      S.cyl(cx, cy, z, z + 1.2, r, r, pink, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r - 1.2) return white;
        return !out && Math.min(seg(x, y, cx - 2.6, cy, cx - 0.4, cy + 2), seg(x, y, cx - 0.4, cy + 2, cx + 2.6, cy - 2.4)) < 0.75 ? white : pink;
      });
      if (f >= 27 && f < 40) {
        const a = S.proj([-15, 8, 7]), b = S.proj([-4, 16, 7]), c = S.proj([-2, 2, 7]);
        S.spark(a[0], a[1], f % 6 < 3 ? 3 : 2);
        S.spark(b[0], b[1], f % 6 < 3 ? 1 : 2);
        S.spark(c[0], c[1], f % 4 < 2 ? 2 : 1);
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
return medicine_handbook_iso;
},
function(){
const fundus_camera_iso = (() => {
  // 眼底検査カメラ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 56, K = 0.93;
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

  const white = ramp("#dce6f6"), base_ = ramp("#6c80a6"), steel = ramp("#a8b8d4"), dark = ramp("#4a5878"), cup = ramp("#58b4c8");
  const green = [flat("#2a9a4c"), flat("#58e878"), flat("#c0ffc8")], retina = ramp("#ee6a22", 0.35), vessel = flat("#961c18"), disc_ = flat("#ffe08a");
  const circle = (cx, cz, r) => { const p = []; for (let i = 0; i < 16; i++) p.push([cx + Math.cos(i * TAU / 16) * r, cz + Math.sin(i * TAU / 16) * r]); return p; };
  const seg = (u, v, a) => {
    const dx = a[2] - a[0], dy = a[3] - a[1]; let k = ((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy); k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(a[0] + k * dx - u, a[1] + k * dy - v);
  };
  const V = [[3, 0, 0, 5], [0, 5, -5, 7], [0, 5, -2, 2], [3, 0, 0, -5], [0, -5, -6, -6], [0, -5, -3, -2], [3, 0, 7, 4], [3, 0, 7, -5], [-5, 7, -8, 3], [-6, -6, -8, -3]];
  function still(S) {
    S.box(0, 0, 3, 23, 12, 3, base_);
    // 顎乗せ台
    for (const y of [-9, 9]) S.tube([-18, y, 6], [-18, y, 39], 1.4, 1.4, steel);
    S.box(-18, 0, 40, 2.2, 10.5, 2, dark);
    S.tube([-18, 0, 6], [-18, 0, 16], 1.3, 1.3, steel);
    S.ell(-17, 0, 17, 4, 6, 2.2, cup);
    // 本体
    S.box(9, 0, 9, 9, 8, 3, white);
    S.box(8, 0, 21, 13, 9, 9.5, white, (x, y, z, nx) => (nx < 0.5 && Math.abs(z - 16) < 0.7) ? base_ : white);
    S.tube([-4, 0, 22], [-9, 0, 22], 6, 6, dark);
    S.tube([-9, 0, 22], [-12, 0, 22], 4.4, 4.4, dark);
    S.cyl(10, 0, 30, 34, 3, 3, steel);
  }
  function move(f, S) {
    const lit = 0.5 + 0.5 * Math.sin(f * TAU / N * 3);
    S.tube([-12, 0, 22], [-13, 0, 22], 3, 3, green[lit > 0.66 ? 2 : lit > 0.33 ? 1 : 0]);
    S.ell(17, 9.4, 25, 2, 1, 2, green[f % 16 < 8 ? 1 : 0]);
    if (lit > 0.3) {
      const p = S.proj([-15, 0, 22]);
      S.dot(p[0] - 1, p[1], "#58e878"); S.dot(p[0] - 2, p[1] - 1, "#58e878");
      if (lit > 0.6) { S.dot(p[0] - 3, p[1] - 4, "#58e878"); S.dot(p[0] - 4, p[1] + 1, "#a0ffb0"); S.dot(p[0] - 2, p[1] + 4, "#58e878"); }
    }
    // 丸い表示窓
    const scan = -11 + (f % 24);
    S.fpr(-3, 4, circle(10, 45, 13), white, (x, y, z, nx, ny) => {
      if (ny < 0.5) return white;
      const u = x - 10, v = z - 45, r = Math.hypot(u, v);
      if (r > 11) return white;
      if (r > 9.8) return dark;
      if (Math.hypot(u - 3.5, v) < 2.8) return disc_;
      for (const s of V) if (seg(u, v, s) < 0.6) return vessel;
      if (Math.abs(v + scan) < 0.6 && (scrX & 1)) return disc_;
      return Math.hypot(u + 4, v) < 1.6 ? vessel : retina;
    });
    if (f % 24 < 5) { const p = S.proj([5, 5, 52]); S.spark(p[0], p[1], [1, 2, 3, 2, 1][f % 24]); }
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
return fundus_camera_iso;
},
function(){
const gallbladder_iso = (() => {
  // 胆のう　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 66, K = 0.82;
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

  const liver = ramp("#b4443c"), liverD = ramp("#8a2c30"), gb = ramp("#2e8a44"), gbD = ramp("#1c5c34"), duct = ramp("#74b048"), gut = ramp("#f49c88", 0.45), bile = ramp("#8ce040", 0.4);
  const path_ = [P(2, 3, 28), P(-9, 4, 27), P(-13, 6, 18), P(-13, 8, 9)];
  function still(S) {
    // 肝臓（左が厚く右へ薄くなるくさび形）
    const c = P(0, -10, 43);
    S.xf(Rz(-0.45), c);
    const layers = [[-8, -5, 0.8], [-5, 4, 1], [4, 7, 0.9], [7, 9, 0.72]];
    const outline = [[-28, 3], [-24, 11], [-12, 15], [4, 13], [20, 8], [28, 3], [16, -1], [0, -7], [-16, -10], [-25, -6]];
    for (const [y0, y1, k] of layers) {
      S.fpr(c[1] + y0, c[1] + y1, outline.map(q => [c[0] + q[0] * k, c[2] + q[1] * k]), liver, (x, y, z, nx, ny, nz) => {
        const u = x - c[0], w = z - c[2];
        if (Math.abs(u - 3 + w * 0.25) < 0.8) return liverD;
        return nz < -0.3 ? liverD : liver;
      });
    }
    S.xf(null);
    S.chain(path_, 2.4, 2.4, duct);
    S.chain([P(2, 3, 28), P(1, -2, 36)], 2, 2, duct);
    S.chain([P(-22, 9, 7), P(-14, 9, 5), P(-6, 10, 8), P(2, 10, 6)], 4.4, 4.4, gut, (x, y, z) => Math.sin((x - y) * 1.1) > 0.82 ? liver : gut);
  }
  function move(f, S) {
    const sq = f >= 12 && f < 32 ? Math.sin((f - 12) / 20 * Math.PI) : 0;
    const r = 10.4 - sq * 2.6, h = 11.5 - sq * 2;
    const c = P(12, 6, 29 - h);
    S.chain([P(2, 3, 28), P(8, 5, 31), [c[0], c[1], c[2] + h - 1]], 2.4, 5 - sq * 1.6, gb);
    S.ell(c[0], c[1], c[2] + h * 0.45, r * 0.72, r * 0.72, h * 0.8, gb);
    S.ell(c[0], c[1], c[2], r, r, h * 0.85, gb, (x, y, z) => z < c[2] - h * 0.5 ? gbD : gb);
    const b = S.proj([c[0], c[1], c[2] + 2]);
    for (let k = 0; k < 4; k++) S.dot(b[0] - 6 + sq * 1.5 + (k > 1 ? 1 : 0), b[1] - 4 + k, "#b8ec90");
    if (sq > 0.5) {
      for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) {
        const x = b[0] + s * (15 + Math.abs(k)), y = b[1] + k * 5;
        S.dot(x, y, "#2e7e40"); S.dot(x + s, y, "#7cc860"); S.dot(x + s * 2, y, "#7cc860");
      }
    }
    if (f >= 16 && f < 40) {
      const pts = [P(8, 5, 31), ...path_];
      const s = (f - 16) / 24 * 4, i = Math.min(3, Math.floor(s)), u = s - i, a = pts[i], e = pts[i + 1];
      S.ell(a[0] + (e[0] - a[0]) * u + 1.5, a[1] + (e[1] - a[1]) * u + 1.5, a[2] + (e[2] - a[2]) * u + 1.5, 3.2, 3.2, 3.2, bile);
    }
    if (f >= 40) { const p = S.proj([path_[3][0] + 3, path_[3][1] + 3, path_[3][2]]); S.spark(p[0], p[1], [2, 3, 3, 2, 2, 1, 1, 1][f - 40], "#8ce040"); }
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
return gallbladder_iso;
},
function(){
const ear_ossicles_iso = (() => {
  // 鼓膜と耳小骨　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 42, OY = 64, K = 0.93;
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

  const rim = ramp("#8a3a48"), skin = ramp("#ffa8a8", 0.42), skinD = ramp("#d8707c"), bone = ramp("#f0d8a8", 0.45), tissue = ramp("#d8749a"), pink = ramp("#f4a0ba");
  const circ = (cy, cz, ry, rz) => { const p = []; for (let i = 0; i < 18; i++) p.push([cy + Math.cos(i * TAU / 18) * ry, cz + Math.sin(i * TAU / 18) * rz]); return p; };
  const M = P(-20, 0, 0);
  function xdisc(S, x0, x1, pts, mat, pat) {
    // yz 面の輪郭を X 方向へ押し出す
    const cy = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const r = Math.hypot(pts[0][0] - cy, pts[0][1] - cz);
    S.tube([x0, cy, cz], [x1, cy, cz], r, r, mat, pat);
  }
  function still(S) {
    // 奥の内耳と渦
    const w = P(22, -4, 0);
    S.box(w[0], w[1], 17, 3, 8, 17, tissue);
    const k = P(24, 4, 12);
    S.ell(k[0], k[1], k[2], 7, 7, 7, pink);
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const a = i * 0.34, r = 6.4 - i * 0.14;
      pts.push([k[0] + 4.3 + Math.cos(a) * r * 0.7, k[1] + 4.3 - Math.cos(a) * r * 0.7, k[2] + 2 + Math.sin(a) * r]);
    }
    S.wire(pts, "#ffe4ec");
  }
  function move(f, S) {
    const wave = lag => Math.sin(f * TAU / N * 4 - lag) * 1.7;
    const m = wave(0), a = wave(0.6), b = wave(1.3), c = wave(2);
    // 鼓膜（縁の輪と薄い膜）
    xdisc(S, M[0] - 3, M[0], circ(M[1], 28, 18, 18), rim, (x, y) => Math.hypot(x, y) > 15 ? rim : null);
    xdisc(S, M[0] - 2 + m * 0.9, M[0] - 1 + m * 0.9, circ(M[1], 28, 15.6, 15.6), skin, (x, y, z) => {
      const r = Math.hypot(x, y), t = Math.atan2(y, x);
      return r > 12.5 ? skinD : Math.abs(Math.sin(t * 4)) < 0.14 && r > 3 ? skinD : skin;
    });
    const q = (h, d, z) => P(h, d, z);
    // 槌骨
    S.chain([[M[0] + m + 1, M[1], 27], q(-10 + a, 3, 37)], 1.7, 2.3, bone);
    const hm = q(-9 + a, 2, 42);
    S.ell(hm[0], hm[1], hm[2], 4.6, 4.6, 5, bone);
    // 砧骨
    const i1 = q(2 + b, 2, 41);
    S.ell(i1[0], i1[1], i1[2], 5, 5, 4.4, bone);
    S.chain([i1, q(11 + b, -3, 48)], 2.8, 1.3, bone);
    S.chain([i1, q(4 + b, 4, 28), q(5 + b, 5, 22)], 2.8, 1.5, bone);
    // 鐙骨
    const s0 = q(7 + c, 6, 20), s1 = q(17 + c, 3, 26), s2 = q(17 + c, 3, 13);
    S.ell(s0[0], s0[1], s0[2], 2.8, 2.8, 2.8, bone);
    S.chain([s0, s1], 1.6, 1.6, bone);
    S.chain([s0, s2], 1.6, 1.6, bone);
    S.chain([s1, s2], 2.1, 2.1, bone);
    // 音の波
    const o = S.proj([M[0], M[1], 28]);
    for (let k = 0; k < 3; k++) {
      const u = (f / N * 4 + k / 3) % 1;
      const x = o[0] - 18 + u * 4, hh = 5 + u * 6;
      for (let j = -hh; j <= hh; j++) {
        const bend = Math.round(j * j / (hh * hh) * 3);
        S.dot(x + bend, o[1] + j, u < 0.5 ? "#3a8ae8" : "#6cc0ff");
      }
    }
    const s = f % 12, sp = [q(-9, 2, 47), q(2, 2, 46), q(17, 3, 26), q(-9, 2, 47)][Math.floor(f / 12)];
    if (s < 6) { const p = S.proj(sp); S.spark(p[0], p[1], [1, 2, 3, 2, 1, 1][s]); }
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
return ear_ossicles_iso;
},
function(){
const sneeze_face_iso = (() => {
  // 盛大なくしゃみの鼻　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 61, K = 0.83;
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

  const skin = ramp("#f8b48a", 0.42), hair = ramp("#7a3e22"), nose = ramp("#f4685c", 0.42), shirt = ramp("#3a8ad0");
  const line = flat("#3a1c24"), blush = flat("#ff8a80"), mouth = flat("#6e1424"), teeth = flat("#ffffff"), tongue = flat("#ff7080");
  const CX = 2, CY = -9;
  const oct = (rx, ry, c) => [[CX + rx, CY - ry + c], [CX + rx, CY + ry - c], [CX + rx - c, CY + ry], [CX - rx + c, CY + ry], [CX - rx, CY + ry - c], [CX - rx, CY - ry + c], [CX - rx + c, CY - ry], [CX + rx - c, CY - ry]];
  const seg = (u, v, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay; let k = ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy); k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - u, ay + k * dy - v);
  };
  function still(S) {
    S.vpr(0, 6, oct(17, 12, 6), shirt);
    S.cyl(CX, CY, 6, 11, 5.5, 5.5, skin);
  }
  function move(f, S) {
    let dz = 0, open = 0, burst = -1;
    if (f < 18) { const q = f / 18; dz = q * 3; open = 2 + q * 5; }
    else if (f < 24) { dz = 3 + (f % 2); open = 7; }
    else if (f < 36) { dz = f < 27 ? -3 : f < 31 ? -2 : -1; open = f < 31 ? 9 : 6; burst = (f - 24) / 12; }
    else { const q = (f - 36) / 12; dz = -(1 - q); open = 6 - q * 4; }
    const z0 = 9 + dz, tight = f >= 14 && f < 40, F = CY + 13;
    const face = (x, y, z, nx, ny, nz) => {
      if (ny < 0.9) return skin;
      const u = x - CX, v = z - z0;
      for (const s of [-1, 1]) {
        const a = u - s * 8;
        const eye = tight ? Math.min(seg(a, v, s * 3, 27, -s * 2, 23.5), seg(a, v, -s * 2, 23.5, s * 3, 21)) : Math.min(seg(a, v, -3, 24, 0, 22.5), seg(a, v, 0, 22.5, 3, 24));
        if (eye < 0.9) return line;
        if (seg(a, v, -s * 3, tight ? 27 : 28, s * 3, tight ? 30 : 29) < 0.8 && v > 26) return hair;
        if ((a - s * 2.5) ** 2 / 9 + (v - 15) ** 2 / 4 < 1) return blush;
      }
      const mw = 4 + open * 0.6, mh = Math.max(1, open * 0.62), mv = 9 - open * 0.2;
      if (u * u / (mw * mw) + (v - mv) ** 2 / (mh * mh) < 1) {
        if (open > 3 && v > mv + mh - 2.4) return teeth;
        return open > 3 && v < mv - mh * 0.35 ? tongue : mouth;
      }
      return skin;
    };
    S.vpr(z0, z0 + 33, oct(14, 13, 4), skin, face);
    for (const s of [-1, 1]) S.ell(CX + s * 14.5, CY, z0 + 18, 2.4, 3.6, 5, skin);
    S.vpr(z0 + 30, z0 + 36, oct(15.5, 14.5, 5), hair);
    S.vpr(z0 + 36, z0 + 39, oct(11, 10, 4), hair);
    S.box(CX, CY - 11, z0 + 22, 15.5, 4, 9, hair);
    for (const s of [-10, -2, 7]) S.ell(CX + s, F, z0 + 32, 4.4, 2, 3, hair);
    S.ell(CX, F + 0.5, z0 + 17, 3.8, 3.4, 3.6, nose);
    const n = S.proj([CX, F + 4.6, z0 + 18]);
    S.dot(n[0] - 2, n[1] - 2, "#ffe0d4"); S.dot(n[0] - 1, n[1] - 2, "#ffe0d4");
    const m = S.proj([CX, F + 1, z0 + 8]);
    if (f >= 4 && f < 18) {
      const q = ((f - 4) % 7) / 7;
      for (const [sx, sy] of [[-1, 0.8], [-0.3, 1]]) {
        const x = m[0] + sx * (20 - q * 9) - 3, y = m[1] + sy * (15 - q * 7);
        for (let i = 0; i < 4; i++) { S.dot(x + sx * i, y + sy * i, "#8ab8e8"); S.dot(x + sx * i + 5, y + sy * i + 2, "#8ab8e8"); }
      }
    }
    if (burst >= 0) {
      for (let k = 0; k < 17; k++) {
        const a = Math.PI * 0.42 + (k / 16) * Math.PI * 0.66;
        const r = 5 + burst * (15 + (k % 3) * 5);
        const x = Math.max(3, m[0] + Math.cos(a) * r * 1.2), y = Math.min(76, m[1] + 1 + Math.sin(a) * r * 0.85);
        const c = k % 2 ? "#6cc0ff" : "#b8e8ff";
        S.dot(x, y, c); S.dot(x + 1, y, c);
        if (burst < 0.75) { S.dot(x, y - 1, "#ffffff"); S.dot(x, y + 1, "#3a8ae8"); S.dot(x + 1, y + 1, c); }
      }
      if (burst < 0.5) { S.spark(10, 38, 3, "#ffb020"); S.spark(69, 54, 3, "#ffb020"); }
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
return sneeze_face_iso;
},
function(){
const salute_hand_iso = (() => {
  // 敬礼の手　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標は X=右下、Y=左下、Z=上。動かない立体は最初に一度だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 36, OY = 62, K = 1;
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

  const navy = ramp("#34528c"), white = ramp("#eef4ff", 0.42), skin = ramp("#f8bc94", 0.42), red = ramp("#c8202c"), gold = ramp("#ffcb3d"), black = ramp("#2a2a44");
  const line = flat("#251728"), blush = flat("#ff9488"), lip = flat("#8a3a30"), hair = ramp("#4a2c24");
  const HX = -5, HY = -2;
  const oct = (rx, ry, c) => [[HX + rx, HY - ry + c], [HX + rx, HY + ry - c], [HX + rx - c, HY + ry], [HX - rx + c, HY + ry], [HX - rx, HY + ry - c], [HX - rx, HY - ry + c], [HX - rx + c, HY - ry], [HX + rx - c, HY - ry]];
  function still(S) {
    S.vpr(0, 16, oct(15, 9, 4), navy, (x, y, z, nx, ny) => {
      if (ny < 0.9) return navy;
      const u = x - HX;
      if (z > 16 - Math.max(0, 7 - Math.abs(u)) * 1.2) return Math.abs(u) < 1.5 ? black : white;
      if (Math.abs(u) < 1.2 && (Math.abs(z - 6) < 1.2 || Math.abs(z - 2) < 1.2)) return gold;
      return u < -6 && u > -12 && Math.abs(z - 9) < 1.2 ? gold : navy;
    });
    S.cyl(HX, HY, 16, 19, 4.5, 4.5, skin);
    S.vpr(18, 37, oct(10.5, 9.5, 4), skin, (x, y, z, nx, ny) => {
      if (ny < 0.9) return ny < -0.3 || (z > 30 && nx < 0.5) ? hair : skin;
      const u = x - HX, a = Math.abs(u) - 4.2;
      if (Math.abs(a) < 1.3 && z > 25 && z < 30) return z > 28 && u < 0 === a < 0 ? white : line;
      if (Math.abs(a) < 2.4 && Math.abs(z - 32) < 0.7) return hair;
      if (Math.abs(u) < 3 && Math.abs(z - 21.5) < 0.6) return lip;
      return Math.abs(Math.abs(u) - 6.5) < 1.8 && Math.abs(z - 23.5) < 1 ? blush : skin;
    });
    for (const s of [-1, 1]) S.ell(HX + s * 11, HY, 27, 1.8, 2.6, 3.6, skin);
    // 制帽
    S.cyl(HX, HY, 36, 39, 11, 11.5, red);
    S.cyl(HX, HY, 39, 43, 11.5, 13, navy);
    S.ell(HX, HY + 11, 39, 2.6, 1.6, 2.6, gold);
    S.ell(HX, HY + 9, 35.5, 7, 5, 1.1, black);
  }
  function move(f, S) {
    let q;
    if (f < 8) q = 0;
    else if (f < 14) { const u = (f - 8) / 6; q = 1 - (1 - u) * (1 - u); }
    else if (f < 38) q = 1;
    else q = 1 - (f - 38) / 10;
    const lerp = (a, b) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q];
    const tip = lerp([HX + 14, HY + 14, 12], [HX + 12, HY + 8.5, 32]);
    const wrist = lerp([HX + 23, HY + 10, 9], [HX + 22, HY + 2, 26]);
    const elbow = lerp([HX + 24, HY, 8], [HX + 27, HY - 6, 15]);
    const shoulder = [HX + 12, HY, 13];
    S.ell(shoulder[0], shoulder[1], shoulder[2], 4.4, 4.4, 4, navy);
    S.tube(shoulder, elbow, 4, 3.8, navy);
    S.ell(elbow[0], elbow[1], elbow[2], 3.9, 3.9, 3.9, navy);
    S.tube(elbow, wrist, 3.8, 3, navy);
    const cuff = [wrist[0] + (elbow[0] - wrist[0]) * 0.18, wrist[1] + (elbow[1] - wrist[1]) * 0.18, wrist[2] + (elbow[2] - wrist[2]) * 0.18];
    S.tube(wrist, cuff, 3.6, 3.7, gold);
    // そろえた指
    for (let k = -1; k <= 2; k++) {
      const a = [wrist[0], wrist[1], wrist[2] + k * 1.9 - 0.8], b = [tip[0], tip[1], tip[2] + k * 1.5 - 0.8];
      S.chain([a, b], 2.1, 1.5, white);
    }
    S.chain([[wrist[0] - 1, wrist[1], wrist[2] - 3], [wrist[0] - 7, wrist[1] + 3, wrist[2] - 2]], 1.9, 1.5, white);
    if (f >= 14 && f < 30) {
      const s = (f - 14) % 8, p = S.proj(tip);
      S.spark(p[0] - 1, p[1] - 9, [3, 4, 4, 3, 2, 1, 2, 3][s]);
      S.spark(68, 30, [1, 1, 2, 2, 3, 2, 1, 1][s]);
    }
    if (f >= 10 && f < 16) {
      const p = S.proj(elbow);
      for (let i = 0; i < 7; i++) { S.dot(p[0] + 5 - i * 0.4, p[1] + 4 + i, "#8ab8e8"); S.dot(p[0] + 1 - i * 0.6, p[1] + 9 + i * 0.6, "#8ab8e8"); }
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
return salute_hand_iso;
}
]);
