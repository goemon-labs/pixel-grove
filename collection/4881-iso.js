window.pixelBatch("4881-iso",[
function(){
const toy_cash_register_iso = (() => {
  // おもちゃのレジスター　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 44, OY = 55, K = 0.784;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const pink = ramp("#ee6e98"), pinkL = ramp("#ff9cb8"), sky = ramp("#62a4f4"), skyL = ramp("#a8dcff");
  const gold = ramp("#ffcb3d"), silver = ramp("#bcc0ce");
  const btn = [ramp("#d02432"), ramp("#ffcb3d"), ramp("#38953f"), ramp("#3c72d8")];
  function build(t, S) {
    const open = t < 13 ? 1 : t < 16 ? 1 - (t - 12) * 0.25 : t < 40 ? 0 : (t - 39) / 9;
    const o = open * 13;
    const press = t >= 34 && t < 40;
    S.box(0, 0, 5.5, 22, 16, 5.5, pink, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x) < 19 && z > 1.5 && z < 9.5 && o > 1 ? flat("#5a1030") : pink));
    // 引き出し
    S.box(0, 2 + o, 5.5, 19, 14, 3.8, pinkL, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) > 17 || y > 14 + o ? pinkL : flat("#8c2a5c");
      if (ny > 0.5 && Math.abs(x) < 7 && Math.abs(z - 5.5) < 1.6) return sky;
      return pinkL;
    });
    if (o > 6) {
      for (let k = 0; k < 4; k++) {
        const x = -12 + k * 8, y = 11 + o;
        S.cyl(x, y, 9, 10.8, 3.2, 3.2, k % 3 === 2 ? silver : gold);
      }
    }
    // 斜めの鍵盤部
    const sl = 0.42, l = Math.hypot(sl, 1);
    S.pl([1, 0, 0, 20, -1, 0, 0, 20, 0, 1, 0, 14, 0, -1, 0, 14, 0, 0, -1, -11, 0, sl / l, 1 / l, (21) / l], [0, 0, 19], 27, pink,
      (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(x) < 17 && y > -6 && y < 12 ? pinkL : pink) : z < 13 ? skyL : pink));
    for (let row = 0; row < 2; row++) {
      for (let k = 0; k < 4; k++) {
        const x = -12 + k * 8, y = -1 + row * 8, z = 21 - y * sl;
        const down = press && row === 1 && k === 2 ? 1.6 : 0;
        S.cyl(x, y, z - 1, z + 3 - down, 3.2, 3.2, btn[(k + row) % 4]);
      }
    }
    // 表示部
    S.rod([4, -9, 24], [4, -9, 30], 3, 3, sky);
    S.box(4, -9, 36, 12, 4, 7, sky, (x, y, z, nx, ny) => {
      if (ny < 0.5) return sky;
      const u = x - 4, v = z - 36;
      if (Math.abs(u) > 9.5 || Math.abs(v) > 4.8) return skyL;
      const c = mod(u + 9, 6.2);
      if (o > 0 ? c > 1 && c < 4.4 && Math.abs(v) < 2.8 && !(c > 2 && c < 3.4 && Math.abs(v) < 1.6) : c > 1 && c < 4.4 && Math.abs(v + 2) < 1) return flat("#b0e468");
      return flat("#14442e");
    });
    // 呼び鈴
    S.rod([-15, -8, 24], [-15, -8, 36], 1.2, 1.2, silver);
    S.ball([-15, -8, 39], 4.2, gold);
    if (t < 14 && o > 6) {
      S.spark([-8, 14 + o, 14], t % 6 < 3 ? 3 : 2);
      if (t > 3) S.spark([14, 12 + o, 13], t % 6 < 3 ? 2 : 3);
    }
    if (t < 12) {
      const k = t % 4 < 2 ? 0 : 1;
      for (let i = 0; i < 3; i++) {
        S.dot([-15, -8, 45], "#ffcb3d", -5 - i - k, -i);
        S.dot([-15, -8, 45], "#ffcb3d", 0, -2 - i - k);
        S.dot([-15, -8, 45], "#ffcb3d", 5 + i + k, -i);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toy_cash_register_iso;
},
function(){
const pedal_car_iso = (() => {
  // 足こぎ豆自動車　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 41, OY = 52, K = 0.873;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d02432"), redL = ramp("#ec3d3c"), white = ramp("#e0e4ec", 0.4), tire = ramp("#4a4a62");
  const gold = ramp("#ffcb3d"), seat = ramp("#9c5430"), metal = ramp("#9396aa");
  function build(t, S) {
    const bob = t % 12 < 6 ? 0 : 1;
    const spin = t * TAU / N * 2;
    const b = bob;
    S.box(-3, 0, 13 + b, 21, 10, 5, red, (x, y, z) => (Math.abs(z - 13 - b) < 1 ? white : red));
    S.ell(13, 0, 17 + b, 14, 10.5, 7.5, redL, (x, y, z) => (Math.abs(y) < 1.8 && z > 20 + b ? white : x > 18 && x < 25 && mod(y, 4) < 1.3 && z < 21 + b ? ramp("#a3162a") : redL));
    S.ell(-18, 0, 17 + b, 8, 10.5, 7, redL);
    // 運転席
    S.box(-7, 0, 19 + b, 7, 8, 1.2, ramp("#6e0f1e"));
    S.ell(-14, 0, 25 + b, 3, 8, 8, seat);
    S.rod([4, 0, 21 + b], [-2, 0, 29 + b], 1.3, 1.3, metal);
    const ax = norm([-0.6, 0, 0.8]), ay = [0, 1, 0], az = cross(ax, ay);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      S.ball([-2 + Math.cos(a) * ax[0] * 6 + Math.sin(a) * 0, Math.sin(a) * 6, 29 + b + Math.cos(a) * ax[2] * 6], 1.5, tire);
    }
    S.rod([-2, -5, 29 + b], [-2, 5, 29 + b], 0.9, 0.9, metal);
    S.ball([26, 0, 18 + b], 3, gold);
    for (const sg of [-1, 1]) {
      for (const wx of [-14, 13]) {
        S.rod([wx, sg * 9, 9], [wx, sg * 15, 9], 9, 9, tire, (u, v, w) => {
          if (w < 5.8 && sg > 0) return tire;
          const r = Math.hypot(u, v);
          if (r > 6.6) return tire;
          if (r > 4.6) return white;
          if (r < 1.6) return gold;
          const a = mod(Math.atan2(v, u) * sg - spin, TAU / 4);
          return a < 0.42 || a > TAU / 4 - 0.1 ? white : red;
        });
      }
    }
    // ペダル
    const cr = [1 + Math.cos(spin * 2) * 3, 7 + Math.sin(spin * 2) * 3];
    S.rod([1, 12, 7], [cr[0], 13, cr[1]], 1, 1, metal);
    S.box(cr[0], 14, cr[1], 2.5, 2, 1, tire);
    for (let k = 0; k < 3; k++) {
      const u = mod(t + k * 8, 24);
      if (u < 14) {
        const p = [-27 - u * 0.5, 6 - k * 6, 4 + k * 3 + u * 0.3];
        S.dot(p, "#9396aa"); S.dot(p, "#bcc0ce", -1, 0); S.dot(p, "#6c6e86", 0, 1); S.dot(p, "#9396aa", -2, 0);
      }
    }
    if (t % 24 < 8) S.spark([14, 6, 24 + b], t % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pedal_car_iso;
},
function(){
const gas_station_bldg_iso = (() => {
  // ガソリンスタンド　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 56, K = 0.651;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d02432"), white = ramp("#f0e8e0", 0.4), grey = ramp("#9396aa"), greyD = ramp("#6c6e86");
  const blue = ramp("#3c72d8"), dark = ramp("#453049"), yellow = ramp("#ffcb3d"), lamp = ramp("#fff09a", 0.3);
  function build(t, S) {
    S.box(0, 0, 1.5, 27, 25, 1.5, grey, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y - 19) < 1.2 && mod(x, 12) < 7 ? yellow : grey));
    // 奥の事務所
    S.box(-17, -8, 14, 8, 13, 11, white, (x, y, z, nx, ny) => {
      if (z < 7) return red;
      if (nx > 0.5) {
        if (y > -18 && y < -9 && z > 11 && z < 21) return Math.abs(y + 13.5) < 0.7 ? blue : flat(y + z > 3 ? "#a8dcff" : "#62a4f4");
        if (y > -6 && y < 2 && z < 21) return y > -1 && y < 0.6 && z > 13 && z < 16 ? yellow : y < -4 || y > 0.8 || z > 19 ? red : flat("#62a4f4");
      }
      if (ny > 0.5 && x > -22 && x < -13 && z > 11 && z < 21) return flat("#62a4f4");
      return white;
    });
    S.box(-17, -8, 26.5, 9, 14, 1.8, red);
    // 支柱と給油台
    S.box(2, -13, 27, 2, 2, 25, white);
    S.box(2, 13, 27, 2, 2, 25, white);
    S.box(4, 0, 4.5, 6, 10, 1.8, greyD);
    S.box(4, 0, 15, 4, 6, 9, red, (x, y, z, nx) => {
      if (nx > 0.5 && Math.abs(y) < 4) {
        if (z > 16 && z < 22) return flat(Math.abs(y) < 3 && Math.abs(z - 19) < 1.6 && mod(y, 2.6) < 1.5 ? "#b0e468" : "#14442e");
        if (z > 10 && z < 12.5) return white;
      }
      return red;
    });
    S.box(4, 0, 25.5, 4.8, 6.8, 1.6, white);
    // 吊り下げ給油管
    const d = 5 - 5 * Math.cos(t * TAU / N);
    const nz = 30 - d;
    S.chain([[10, 7, 51], [11, 10, 39], [10, 11, nz + 3]], 1.1, 1.1, dark);
    S.box(10, 11, nz, 1.8, 2.2, 3.2, greyD);
    S.box(12.4, 11, nz - 1, 1.6, 1, 1.2, yellow);
    S.rod([10, 11, nz - 2], [13, 11, nz - 7], 1, 1, dark);
    // 大屋根
    S.box(4, 0, 55, 14, 21, 4, red, (x, y, z, nx, ny, nzz) => {
      if (nzz > 0.5) return x > 16 || y > 19 || x < -8 || y < -19 ? red : Math.hypot(x - 4, y) < 6 ? (Math.hypot(x - 4, y) < 3 ? red : yellow) : white;
      if (z > 52.5 && z < 55.5) return white;
      if (ny > 0.5 && Math.hypot(x - 4, z - 55) < 3.4) return yellow;
      return red;
    });
    const lit = Math.floor(t / 6) % 8;
    [[-6, 20], [5, 20], [15, 20], [17, 8], [17, -6]].forEach((q, k) => {
      const on = lit > k;
      S.ell(q[0], q[1], 50.4, 2.4, 2.4, 1.8, on ? lamp : dark);
      if (on && lit === k + 1) S.spark([q[0] + 1, q[1] + 1, 50], 2);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gas_station_bldg_iso;
},
function(){
const gentian_rindo_iso = (() => {
  // リンドウ　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 63, K = 0.767;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const stemC = ramp("#38953f"), leafC = ramp("#2f8a3c"), leafL = ramp("#68bf48"), purple = ramp("#53339c", 0.5), purpleL = ramp("#7650c8"), lilac = ramp("#a27ce4");
  const soil = ramp("#733828"), soilD = ramp("#4a2418"), dew = ramp("#a8dcff", 0.35);
  function build(t, S) {
    const ph = t * TAU / N;
    const sw = Math.sin(ph), sw2 = Math.sin(ph + 1.2);
    S.ell(0, 0, 1, 14, 14, 4, soil, (x, y, z) => (mod(Math.floor(x / 3) + Math.floor(y / 3) * 3, 5) === 0 ? soilD : soil));
    const leaf = (a, b, w) => {
      S.blade(a, b, w, 1.5, leafC, (x, y) => (Math.abs(y) < 0.7 ? leafL : y > 0 ? leafC : stemC));
    };
    leaf([0, 1, 6], [20, -4, 14], 5);
    leaf([0, 1, 6], [-4, 21, 13 + sw2], 5);
    leaf([0, -1, 6], [-19, -2, 16], 5);
    leaf([1, 0, 6], [6, -20, 14], 4.5);
    leaf([0, 0, 18], [12, 9, 23 + sw], 3.8);
    leaf([0, 0, 24], [-12, -8, 31 + sw2], 3.8);
    const h1 = [-8, 12 + sw2, 29], h2 = [12 + sw, -11, 31], h3 = [sw, sw, 44];
    S.chain([[0, 0, 3], [0, 0, 24], h3], 1.6, 1.4, stemC);
    S.chain([[0, 0, 10], [-5, 7, 20], h1], 1.3, 1.2, stemC);
    S.chain([[0, 0, 14], [7, -6, 23], h2], 1.3, 1.2, stemC);
    const flower = (p, tip, r, open) => {
      const d = norm([tip[0] - p[0], tip[1] - p[1], tip[2] - p[2]]), L = Math.hypot(tip[0] - p[0], tip[1] - p[1], tip[2] - p[2]);
      const at = (k) => [p[0] + d[0] * L * k, p[1] + d[1] * L * k, p[2] + d[2] * L * k];
      const R = 2.6 + (r - 2.6) * open;
      const f = basis(d);
      S.ball(at(0.05), 3, stemC);
      for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; S.chain([at(0), [at(0.35)[0] + (f[0][0] * Math.cos(a) + f[1][0] * Math.sin(a)) * r * 0.75, at(0.35)[1] + (f[0][1] * Math.cos(a) + f[1][1] * Math.sin(a)) * r * 0.75, at(0.35)[2] + (f[0][2] * Math.cos(a) + f[1][2] * Math.sin(a)) * r * 0.75]], 1.3, 0.7, leafL); }
      S.rod(at(0.05), at(0.45), 2.4, r * 0.8, purple, (x, y) => (mod(Math.atan2(y, x), TAU / 5) < 0.3 ? lilac : purple));
      S.rod(at(0.45), at(1), r * 0.8, R, purpleL, (x, y, z, nx, ny, nz) => {
        if (nz > 0.9) {
          const rr = Math.hypot(x, y);
          return rr < R * 0.55 ? flat("#35206a") : rr < R * 0.7 ? lilac : purpleL;
        }
        return mod(Math.atan2(y, x), TAU / 5) < 0.3 ? lilac : purpleL;
      });
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5 + 0.6, c = Math.cos(a), s = Math.sin(a), spread = R * (open > 0.15 ? 1.25 : 0.2), up = L * (open > 0.15 ? 0.22 : 0.4);
        const q = at(1);
        const dir = [f[0][0] * c + f[1][0] * s, f[0][1] * c + f[1][1] * s, f[0][2] * c + f[1][2] * s];
        S.chain([[q[0] + dir[0] * R * 0.8, q[1] + dir[1] * R * 0.8, q[2] + dir[2] * R * 0.8], [q[0] + dir[0] * spread + d[0] * up, q[1] + dir[1] * spread + d[1] * up, q[2] + dir[2] * spread + d[2] * up]], 1.8, 0.7, open > 0.15 ? lilac : purpleL);
      }
      if (open > 0.6) { S.ball(at(1.02), 1.5, ramp("#fff09a")); }
    };
    const bloom = t < 8 ? 0 : t < 22 ? (t - 8) / 14 : t < 40 ? 1 : (47 - t) / 8;
    flower(h1, [h1[0] - 3, h1[1] + 6, h1[2] + 13], 7, 1);
    flower(h2, [h2[0] + 6, h2[1] - 3, h2[2] + 12], 6.5, bloom);
    flower(h3, [h3[0] + 2, h3[1] + 2, h3[2] + 15], 8, 1);
    const dy = t % 24, lt = [-4, 19, 13 + sw2];
    S.ball([lt[0], lt[1], lt[2] + 1 - (dy > 16 ? (dy - 16) * 1.3 : 0)], 2.2, dew);
    if (dy < 10) S.spark([lt[0], lt[1], lt[2] + 3], dy < 3 || dy > 6 ? 2 : 3, "#62a4f4");
    if (bloom === 1) S.spark([h2[0] + 12, h2[1] - 4, h2[2] + 12], t % 8 < 4 ? 3 : 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gentian_rindo_iso;
},
function(){
const tern_bird_iso = (() => {
  // アジサシ　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 50, K = 0.69;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#f0eef8", 0.42), pale = ramp("#c9d4e6"), grey = ramp("#9396aa"), greyD = ramp("#4a4a62");
  const cap = flat("#2e2040"), beak = ramp("#d02432"), fish = ramp("#bcc0ce"), foot = ramp("#ec3d3c");
  function build(t, S) {
    const u = t < 24 ? 0 : (t - 24) / 24, dive = Math.sin(u * Math.PI);
    const flap = dive > 0.4 ? 0.45 : [1, 1, 0.8, 0.6, 0.3, -0.3, -0.5, -0.3, 0.3, 0.6, 0.8, 1][t % 12];
    const ox = dive * 6, oz = -dive * 12 + Math.sin(t * TAU / N * 2) * 1.5;
    const P = (x, y, z) => [x + ox, y, z + oz + (x > 0 ? -dive * x * 0.18 : -dive * x * 0.1)];
    const wing = (sg) => {
      const w = flap > 0 ? flap : flap * 0.6;
      const root = P(2, sg * 5, 23), mid = P(0, sg * 17, 23 + w * 13), tip = P(-11, sg * 28, 23 + w * 20);
      S.blade(root, mid, 9.5, 1.8, pale, (x, y) => (y * sg > 5 ? grey : pale));
      S.blade(P(-1, sg * 13, 23 + w * 9), tip, 6.5, 1.4, grey, (x) => (x > 6 ? greyD : grey));
    };
    wing(-1);
    S.blade(P(-10, -2, 19), P(-32, -10, 20), 3, 1.4, white);
    S.blade(P(-10, 2, 19), P(-32, 10, 20), 3, 1.4, white);
    S.blade(P(-14, 0, 19), P(14, 0, 20), 8.5, 8, white);
    S.ball(P(14, 0, 24), 8, white, (x, y, z) => (z > P(14, 0, 26)[2] ? cap : white));
    S.ell(P(14, 0, 29)[0], 0, P(14, 0, 29)[2], 7, 6.6, 3.6, cap);
    for (const sg of [-1, 1]) {
      S.ball(P(20, sg * 5, 25.5), 2, ramp("#251728"));
      S.dot(P(22, sg * 5.5, 27), "#ffffff");
    }
    S.rod(P(20, 0, 23), P(34, 0, 19), 2.8, 0.7, beak);
    // くわえた小魚
    const wig = t % 8 < 4 ? 1.5 : -1.5;
    S.ell(P(30, 1, 15)[0], 1, P(30, 1, 15)[2], 2.6, 2.6, 6, fish, (x, y, z) => (x > P(30, 1, 15)[0] + 1 ? ramp("#62a4f4") : fish));
    S.ball(P(31.5, 3, 18), 0.9, ramp("#251728"));
    S.blade(P(30, 1, 10), P(27 + wig, 1, 4), 2.6, 1, grey);
    S.blade(P(30, 1, 10), P(33 + wig, 1, 4), 2.6, 1, grey);
    for (const sg of [-1, 1]) {
      S.rod(P(-2, sg * 3, 13), P(-4, sg * 3, 8), 0.8, 0.8, foot);
      S.ell(P(-3, sg * 3, 8)[0], sg * 3, P(-3, sg * 3, 8)[2], 2.4, 1.4, 0.9, foot);
    }
    wing(1);
    if (dive > 0.6) {
      for (let i = 0; i < 7; i++) { S.dot([-24 + ox - i, 6, 38 - i * 0.2], "#62a4f4"); S.dot([-12 + ox - i, -6, 44 - i * 0.2], "#62a4f4"); }
    }
    if (t % 16 < 6) { S.spark([28, 2, -2], 1, "#62a4f4"); S.dot([22, 6, -4], "#62a4f4"); S.dot([34, -2, -3], "#62a4f4"); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tern_bird_iso;
},
function(){
const goulash_bowl_iso = (() => {
  // グヤーシュ煮込み　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 61, K = 0.92;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const pot = ramp("#453049", 0.45), potL = ramp("#6c6e86"), iron = ramp("#9396aa"), log = ramp("#9c5430"), logEnd = ramp("#e4a468");
  const soup = ramp("#b81c2c"), soupL = ramp("#ec3d3c"), meat = ramp("#733828"), potato = ramp("#ffcb3d"), herb = ramp("#68bf48");
  const f1 = flat("#dc6c1e"), f2 = flat("#ff9a2e"), f3 = flat("#fff09a");
  function build(t, S) {
    const ph = t * TAU / N;
    S.rod([-22, -6, 3], [22, 6, 3], 3, 3, log, (x, y, z) => (z > 45 || z < 0.5 ? logEnd : log));
    S.rod([-6, 22, 3], [6, -22, 3], 3, 3, log, (x, y, z) => (z > 45 || z < 0.5 ? logEnd : log));
    const flame = (x, y, k, h) => {
      const hh = h + Math.sin(ph * 4 + k * 2) * 2.5, lean = Math.sin(ph * 3 + k) * 1.8;
      S.cyl(x, y, 3, 9, 4, 5, f1);
      S.rod([x, y, 9], [x + lean, y - lean, 4 + hh], 5, 0.3, f1);
      S.rod([x + 1, y + 1, 7], [x + 1 + lean * 0.6, y + 1 - lean * 0.6, hh], 2.8, 0.3, f2);
      S.ball([x + 2.5, y + 2.5, 8], 1.8, f3);
    };
    flame(-13, 13, 0, 14);
    flame(13, -13, 2, 14);
    flame(8, 8, 4, 16);
    // 鍋
    S.lathe(0, 0, [[14, 9], [17, 17], [23, 21], [30, 21.5], [34, 20]], pot, (x, y, z) => (Math.abs(z - 24) < 0.8 ? potL : pot));
    S.cyl(0, 0, 33, 36, 22, 22, potL, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz > 0.7 && r < 19.5) return mod(Math.floor(x / 2.6) * 5 + Math.floor(y / 2.6) * 7, 17) < 3 ? soupL : soup;
      return potL;
    });
    const chunk = (x, y, m, k) => {
      const b = Math.sin(ph * 3 + k) * 0.8;
      S.box(x, y, 36.5 + b, 3.2, 3.2, 2.4, m);
    };
    chunk(-9, -3, meat, 0);
    chunk(3, -11, potato, 2);
    chunk(4, 4, meat, 4);
    chunk(12, -3, meat, 1);
    chunk(-5, 11, potato, 5);
    S.ball([-1, -4, 36], 1.6, herb);
    S.ball([11, 8, 36], 1.6, herb);
    for (let k = 0; k < 5; k++) {
      const u = (t + k * 10) % 16;
      const x = [-12, -2, -8, 10, 2][k], y = [5, -13, -11, 6, 14][k];
      if (u < 10) S.ball([x, y, 36 + (u > 5 ? 1 : 0)], 1.2 + u * 0.17, soupL);
      else if (u < 13) { S.dot([x, y, 39], "#ff6a58", -3, 0); S.dot([x, y, 39], "#ff6a58", 3, 0); S.dot([x, y, 39], "#ff6a58", 0, -2); }
    }
    // 吊り手
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; pts.push([-Math.cos(a) * 21.5 * 0.707, Math.cos(a) * 21.5 * 0.707, 35 + Math.sin(a) * 21]); }
    S.chain(pts, 1.3, 1.3, iron, null, 1);
    S.rod([-4, 4, 55.6], [4, -4, 55.6], 2.6, 2.6, log);
    for (let k = 0; k < 3; k++) {
      const u = mod(t + k * 16, 48) / 48;
      const x = -8 + k * 8, y = 5 - k * 6;
      for (let j = 0; j < (u > 0.6 ? 2 : 4); j++) {
        const p = [x, y, 41 + u * 9 + j];
        const w = Math.round(Math.sin(j + u * 6 + k) * 1.4);
        S.dot(p, "#c9d4e6", w, 0); S.dot(p, "#9396aa", w + 1, 0);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return goulash_bowl_iso;
},
function(){
const sakan_plasterer_iso = (() => {
  // 左官職人　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 32, OY = 56, K = 0.767;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const earth = ramp("#9c5430"), earthL = ramp("#c47a44"), plaster = ramp("#f0e8e0", 0.35), wood = ramp("#733828");
  const coat = ramp("#2a47a8"), coatL = ramp("#3c72d8"), pants = ramp("#35306a"), boot = ramp("#453049"), skin = ramp("#ffc8a0", 0.45);
  const towel = ramp("#eef4fc", 0.35), steel = ramp("#bcc0ce"), dark = ramp("#251728");
  function build(t, S) {
    const ph = t * TAU / N, a = -Math.cos(ph * 2);
    const tx = 12 + Math.sin(ph * 2) * 4, tz = 30 - a * 11;
    S.box(6, -5, 1, 24, 20, 1, ramp("#9396aa"));
    // 壁
    S.box(13, -14, 27, 15, 3, 25, earth, (x, y, z, nx, ny) => {
      if (ny < 0.5) return mod(x * 7 + z * 11, 19) < 3 ? wood : earth;
      const edge = 10 + Math.sin(x * 0.45) * 3, top = 44 + Math.sin(x * 0.6 + 1) * 2.5;
      if (z > edge && z < top) {
        if (Math.abs(z - tz) < 10) {
          const d = x - tx;
          if (Math.abs(d + 6) < 1 || Math.abs(d - 7) < 0.8) return flat("#ffffff");
        }
        return plaster;
      }
      return mod(Math.floor(x) * 7 + Math.floor(z) * 11, 19) < 3 ? wood : mod(x * 3 + z * 5, 23) < 2 ? earthL : earth;
    });
    S.box(-2.5, -13, 27, 1.5, 3, 26, wood);
    // 職人（右手前向き）
    const bx = -11, by = 2;
    for (const sg of [-1, 1]) {
      S.rod([bx, by + sg * 4, 4], [bx, by + sg * 3, 18], 3.6, 4.2, pants);
      S.ell(bx + 2, by + sg * 4.5, 4, 5, 3.4, 2.6, boot);
    }
    S.lathe(bx, by, [[16, 7.6], [25, 8.4], [33, 6]], coat, (x, y, z) => (Math.abs(z - 20) < 1.6 ? boot : x - bx > 5 && Math.abs(Math.abs(y - by) - (z - 20) * 0.3) < 1 ? towel : coat));
    const hz = 41;
    S.ball([bx + 1, by, hz], 8.6, skin);
    S.ell(bx, by, hz + 4.5, 9.4, 9.4, 5.6, towel, (x, y, z) => (z < hz + 3.2 && x - bx > 4 ? null : Math.abs(z - hz - 5) < 1.2 && mod(Math.atan2(y - by, x - bx) * 7, 3) < 1.6 ? coatL : towel));
    S.blade([bx - 7, by + 1, hz + 5], [bx - 13, by + 4, hz + 1], 2.4, 1.2, towel);
    const face = (deg, dz, r, m) => { const g = deg * Math.PI / 180; S.ball([bx + 1 + Math.cos(g) * r, by + Math.sin(g) * r, hz + dz], 1.3, m); };
    face(12, 0, 8, dark);
    face(58, 0, 8, dark);
    face(35, -2, 8.4, ramp("#e89c74"));
    face(72, -2.5, 7.6, ramp("#ff9cb8"));
    face(35, -5, 7, ramp("#8c2a2a"));
    // 鏝板を持つ左手
    S.rod([bx - 1, by + 7, 30], [bx + 6, by + 12, 24], 3, 2.6, coatL);
    S.ball([bx + 9, by + 11, 23], 2.6, skin);
    S.rod([bx + 9, by + 10, 18], [bx + 9, by + 10, 23], 1.2, 1.2, wood);
    S.box(bx + 10, by + 9, 24, 6, 6, 1.1, wood);
    S.ell(bx + 10, by + 9, 25.5, 4.4, 4.4, 2.6, plaster);
    // 鏝を持つ右手
    const hand = [tx - 1, -5, tz];
    const elbow = [bx + 10, by - 8, (30 + tz) / 2 - 2];
    S.rod([bx + 1, by - 7, 30], elbow, 3.4, 2.8, coatL);
    S.rod(elbow, hand, 2.4, 2.2, skin);
    S.ball(hand, 2.8, skin);
    S.rod(hand, [tx, -9, tz], 1.3, 1.3, wood);
    S.box(tx, -9.6, tz, 3, 1, 8, steel);
    if (t % 12 < 6) S.spark([tx + 9, -10, tz + 5], t % 12 < 3 ? 2 : 3, "#62a4f4");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sakan_plasterer_iso;
},
function(){
const barometer_aneroid_iso = (() => {
  // アネロイド気圧計　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 37, OY = 65, K = 0.793;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const brass = ramp("#ffcb3d"), brassD = ramp("#cf8d1e"), dial = ramp("#f0e8e0", 0.25), wood = ramp("#9c5430");
  const sun = ramp("#ff9a2e"), sunL = ramp("#ffcb3d"), cloud = ramp("#bcc0ce"), dark = ramp("#453049");
  function build(t, S) {
    const ph = t * TAU / N;
    const sunUp = Math.sin(ph) * 4, rainUp = -sunUp;
    const sx = -22, sy = -2, sz = 43 + sunUp;
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + ph / 8;
      S.chain([[sx + Math.cos(a) * 7.5, sy - Math.cos(a) * 3, sz + Math.sin(a) * 10], [sx + Math.cos(a) * 9.5, sy - Math.cos(a) * 4, sz + Math.sin(a) * 13]], 1.4, 1, sunL);
    }
    S.ball([sx, sy, sz], 7.6, sun, (x, y, z) => (z > sz + 2 ? sunL : sun));
    const cx = 2, cy = -22, cz = 44 + rainUp;
    S.ball([cx - 5, cy + 4, cz - 1], 6, cloud);
    S.ball([cx + 6, cy - 4, cz - 1], 6, cloud);
    S.ball([cx, cy, cz + 3], 8, cloud);
    for (let k = 0; k < 3; k++) {
      const u = (t + k * 4) % 12;
      const p = [cx - 2 + k * 4, cy + 6 - k * 3, cz - 8 - u * 0.8];
      S.dot(p, "#3c72d8"); S.dot(p, "#62a4f4", 0, 1);
    }
    // 台座
    S.box(0, 0, 2.5, 14, 9, 2.5, wood);
    S.box(0, 0, 8, 6, 4, 3.5, brassD);
    const zc = 30;
    S.rod([0, -4, zc], [0, 3, zc], 22, 22, brass);
    S.ball([0, 0, zc + 23], 3, brass);
    const n1 = -Math.PI / 2 + Math.sin(ph) * 0.7 + Math.sin(ph * 6) * 0.08;
    const n2 = -Math.PI / 2 - 0.9 + Math.sin(ph * 2) * 0.12;
    S.rod([0, 2, zc], [0, 5, zc], 21, 21, brass, (u, v, w, nx, ny, nz) => {
      if (nz < 0.9) return brassD;
      const r = Math.hypot(u, v);
      if (r > 19.2) return brass;
      if (r > 17) return brassD;
      if (r < 2.8) return brass;
      if (dseg(u, v, -Math.cos(n1) * 5, -Math.sin(n1) * 5, Math.cos(n1) * 13, Math.sin(n1) * 13) < 1.15) return flat("#c01828");
      if (dseg(u, v, 0, 0, Math.cos(n2) * 9, Math.sin(n2) * 9) < 0.75) return flat("#8a5412");
      const a = mod(Math.atan2(v, u) - Math.PI * 0.75, TAU);
      if (r > 12.5 && a <= Math.PI * 1.5 + 0.06) {
        const tick = mod(a + 0.05, Math.PI * 1.5 / 9);
        if (tick < 0.1 || r > 15.6) return flat(a < 1.5 ? "#3c72d8" : a > 3.2 ? "#d02432" : "#453049");
      }
      if (Math.hypot(u + 6, v - 8) < 2.4) return flat("#ff9a2e");
      if (Math.hypot(u - 6, v - 8) < 2.4) return flat("#9396aa");
      return dial;
    });
    S.ball([0, 6, zc], 2.4, brass);
    for (let i = 0; i < 6; i++) S.dot([-13 + i * 0.6, 6, zc + 4 + i], "#ffffff");
    if (t % 24 < 8) S.spark([-14, 6, zc + 12], t % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return barometer_aneroid_iso;
},
function(){
const finger_splint_iso = (() => {
  // 指の添え木　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 43, OY = 66, K = 0.812;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#ffc8a0", 0.45), skinD = ramp("#e89c74"), nail = ramp("#ffd0dc", 0.35), sleeve = ramp("#3c72d8"), foam = ramp("#3c72d8"), foamL = ramp("#62a4f4");
  const metal = ramp("#bcc0ce"), tapeC = ramp("#f0e8e0", 0.32), tapeD = ramp("#d8ccc8"), core = ramp("#c47a44");
  function build(t, S) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 0, 8, 14, 14, sleeve);
    S.cyl(0, 0, 8, 11, 15, 15, foamL);
    S.cyl(0, 0, 11, 18, 10.5, 11, skin);
    // 手のひら
    S.ell(0, 0, 25, 13.5, 11, 10, skin);
    // 握った指
    for (let i = 0; i < 3; i++) {
      const x = 2 + i * 5, z = 30 - i * 3.6;
      S.chain([[x, 4, z + 1], [x + 3, 12, z], [x + 2, 10, z - 6]], 3.6, 3.1, skin);
    }
    S.chain([[-10, 3, 20], [-4, 11, 23], [3, 14, 24]], 4.4, 3.4, skin);
    S.dot([5, 17, 25], "#ffd0dc"); S.dot([4, 17, 25], "#ffd0dc");
    // 添え木と人差し指
    S.rod([-14, 5.5, 25], [-14, 5.5, 61], 2.8, 2.8, metal, (x, y, z) => (mod(z, 8) < 1 ? ramp("#6c6e86") : metal));
    S.rod([-10.5, 3.5, 28], [-10.5, 3.5, 58], 3.8, 3.8, foam);
    S.rod([-5, -1, 28], [-5, -1, 54], 5.4, 4.6, skin);
    S.ball([-5, -1, 54], 4.6, skin);
    S.ell(-3, 1.8, 54, 2.2, 2.2, 3.6, nail);
    const band = (z, len) => S.cyl(-7, 1, z, z + 3.6, 8.2, 8.2, tapeC, (x, y, zz) => {
      const a = mod(Math.atan2(y - 1, x + 7) + 2.4, TAU);
      if (a > len * TAU) return null;
      return zz < z + 0.9 ? tapeD : tapeC;
    });
    const w = t < 8 ? 0 : t < 24 ? (t - 8) / 16 : 1;
    const len = t >= 42 ? 0 : w;
    band(32, 1);
    band(47, 1);
    if (len > 0.05) band(39.5, len);
    // テープの巻き芯
    let r = [-4, -20, 50];
    if (t >= 8 && t < 24) { const g = -2.4 + len * TAU; r = [-7 + Math.cos(g) * 13, 0.4 + Math.sin(g) * 13, 41]; }
    else if (t >= 24 && t < 30) { const k = (t - 24) / 6; r = [-11 + 7 * k, 10 - 30 * k, 41 + 9 * k]; }
    else if (t >= 42) { const k = (t - 42) / 6; r = [-4, -20 - Math.sin(k * Math.PI) * 3, 50]; }
    S.rod([r[0] - 2.4, r[1] - 2.4, r[2]], [r[0] + 2.4, r[1] + 2.4, r[2]], 7, 7, tapeC, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return tapeC;
      const d = Math.hypot(x, y);
      return d < 1.8 ? flat("#251728") : d < 3.6 ? core : d > 5.2 && d < 6 ? tapeD : tapeC;
    });
    const g = t % 24;
    if (t >= 24 && g % 12 < 9) {
      const rr = 14 + (g % 12) * 0.8;
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * TAU + ph;
        S.dot([-7 + Math.cos(a) * rr, Math.sin(a) * rr, 40], k % 2 ? "#ffcb3d" : "#cf8d1e");
      }
    }
    S.spark([6, -10, 60], [1, 1, 2, 2, 3, 3, 4, 4, 3, 2, 2, 1][t % 12]);
    S.spark([-16, 14, 36], [3, 3, 2, 2, 1, 1, 1, 1, 2, 2, 3, 3][t % 12]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return finger_splint_iso;
},
function(){
const drill_curls_iso = (() => {
  // 縦ロールの髪　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 41, OY = 67, K = 0.873;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const hair = ramp("#ffcb3d"), hairD = ramp("#cf8d1e"), hairL = ramp("#fff09a", 0.4), skin = ramp("#ffc8a0", 0.4);
  const blue = ramp("#3c72d8"), blueD = ramp("#2a47a8"), white = ramp("#eef4fc", 0.3), dark = ramp("#251728"), eye = ramp("#2a47a8");
  function build(t, S) {
    const ph = t * TAU / N;
    const step = 8 + Math.sin(ph * 2) * 1.1;
    const hop = t % 24 < 12 ? 0 : 1;
    const g = 62 * Math.PI / 180, f = [Math.cos(g), Math.sin(g), 0], side = [Math.sin(g), -Math.cos(g), 0];
    const P = (a, b, c) => [f[0] * a + side[0] * b, f[1] * a + side[1] * b, c + hop];
    // 後ろ髪と体
    S.ball(P(-4, 0, 44), 17, hairD);
    S.lathe(0, 0, [[8, 15], [17, 12], [24 + hop, 5]], blue, (x, y, z) => (z > 19 && x * f[0] + y * f[1] > 4 ? white : blue));
    S.cyl(0, 0, 22 + hop, 30 + hop, 4.6, 4.6, skin);
    S.ball(P(1, 0, 40), 14, skin);
    // 頭頂と前髪
    S.ball(P(-1, 0, 47), 14.6, hair, (x, y, z) => {
      const front = x * f[0] + y * f[1], s = x * side[0] + y * side[1];
      const fringe = 47 + hop - Math.abs(mod(s, 8) - 4) * 1.5 + 1.5;
      if (front > 6 && z < fringe) return null;
      if (z > 56 && mod(Math.atan2(s, front) * 4, 3) < 0.7) return hairL;
      return mod(Math.atan2(s, front) * 6, 3) < 0.45 ? hairD : hair;
    });
    for (const sg of [-1, 1]) {
      if (t % 48 >= 30 && t % 48 < 33) {
        S.chain([P(14.6, sg * 3.4, 40), P(13.8, sg * 7, 40)], 0.9, 0.9, dark);
      } else {
        S.ell(P(14, sg * 5, 40)[0], P(14, sg * 5, 40)[1], 40 + hop, 2, 2, 3, eye);
        S.dot(P(16, sg * 5, 41), "#ffffff");
      }
      S.ball(P(12.6, sg * 8, 35.5), 1.8, ramp("#ff9cb8"));
    }
    S.ball(P(14.2, 0, 34), 1.3, ramp("#a3162a"));
    // 縦ロール
    for (const sg of [-1, 1]) {
      for (let k = 4; k >= 0; k--) {
        const sway = Math.sin(ph * 2 - k * 0.7) * k * 0.5;
        const c = P(1, sg * (18 + sway), 41 - k * step);
        const r = 8.6 - k * 1.1;
        S.ell(c[0], c[1], c[2], r, r, 4.8 - k * 0.25, hair, (x, y, z) => {
          const s = (z - c[2]) - Math.atan2(y - c[1], x - c[0]) * 1.7 * sg;
          const v = mod(s, 5.4);
          return v < 1.3 ? hairD : v > 4 ? hairL : hair;
        });
      }
      const tip = P(1, sg * (18 + Math.sin(ph * 2 - 3.5) * 2.4), 41 - 4 * step - 3);
      S.rod(tip, [tip[0] + side[0] * sg * 2, tip[1] + side[1] * sg * 2, tip[2] - 5], 2.8, 0.4, hairD);
      // 青いリボン
      const q = P(8, sg * 16, 51);
      S.blade(q, P(7, sg * 25, 57), 4.2, 2, blue);
      S.blade(q, P(7, sg * 26, 48), 4.2, 2, blueD);
      S.blade(q, P(10, sg * 14, 41), 2.4, 1.2, blueD);
      S.ball(P(9.5, sg * 16, 51), 3, ramp("#62a4f4"));
    }
    if (t % 24 < 8) S.spark(P(10, -6, 62), t % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drill_curls_iso;
}
]);
