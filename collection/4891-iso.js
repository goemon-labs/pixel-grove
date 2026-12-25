window.pixelBatch("4891-iso",[
function(){
const snowball_pile_iso = (() => {
  // 雪合戦の雪玉と旗　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 42, OY = 52, K = 0.67;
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

  const snow = ramp("#e8eefc", 0.4), snowG = ramp("#b4c4e4", 0.45), sack = ramp("#c0a888", 0.5), seam = ramp("#8a705c"), rim = flat("#94a4cc"), rope = ramp("#9c5430");
  const red = ramp("#d02432"), redL = ramp("#ec3d3c"), pole = ramp("#9c5430"), gold = ramp("#ffcb3d");
  function build(t, S) {
    const ph = t * TAU / N;
    S.box(0, 0, 1.5, 24, 24, 1.5, snowG);
    // 旗
    S.rod([17, -18, 3], [17, -18, 52], 1.4, 1.4, pole);
    S.ball([17, -18, 53], 2.6, gold);
    for (let i = 0; i < 16; i++) {
      const w = Math.sin(ph * 4 - i * 0.45) * i * 0.2, slope = Math.cos(ph * 4 - i * 0.45);
      const half = 8 * (1 - i / 19);
      S.box(16.4 - i * 1.0, -18 + i * 0.35 + w, 43, 0.9, 0.9, half, slope > 0.4 ? redL : slope < -0.4 ? ramp("#a3162a") : red);
    }
    const u = t < 8 ? -1 : (t - 8) / 40;
    const ball = (p, r) => S.ball(p, r, snow, (x, y, z, nx, ny, nz) => (nx + ny + nz < 0.78 ? rim : snow));
    const R = 7.4;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) ball([-13 + i * 12, -13 + j * 12, 3 + R], R);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) ball([-7 + i * 12, -7 + j * 12, 3 + R + 9.6], R);
    if (u < 0 || u > 0.75) {
      const r = u < 0 ? R : Math.min(R, (u - 0.75) * 36);
      if (r > 1.5) ball([-1, -1, 3 + R + 19], r);
    }
    const bag = (x, y, ax) => {
      const hx = ax ? 6.6 : 4.6, hy = ax ? 4.6 : 6.6;
      S.ell(x, y, 7, hx, hy, 4.6, sack, (a, b, c) => (Math.abs(c - 7) < 0.6 ? seam : sack));
      const e = ax ? [x + 6.4, y, 7] : [x, y + 6.4, 7];
      S.ball(e, 1.8, rope);
    };
    bag(-12, 19, true); bag(2, 19, true); bag(19, -5, false); bag(19, 9, false); bag(16, 19, true);
    if (u >= 0 && u <= 0.35) {
      const v = u / 0.35;
      const p = [-1 - v * 20, -1 + v * 16, 29 + Math.sin(v * Math.PI * 0.6) * 20];
      ball(p, 6);
      for (let k = 2; k < 9; k++) { S.dot([p[0] + k + 4, p[1] - k, p[2] - 2], "#62a4f4"); S.dot([p[0] + k + 2, p[1] - k + 2, p[2] - 7], "#62a4f4"); }
    } else if (u > 0.35 && u < 0.62) {
      const v = (u - 0.35) / 0.27;
      const c = [-21, 15, 47];
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + 0.3, rr = 3 + v * 9, x = Math.cos(a) * rr;
        ball([c[0] + x * 0.7, c[1] - x * 0.7, c[2] + Math.sin(a) * rr - v * v * 6], 3.2 - v * 1.8);
      }
      if (v < 0.3) ball(c, 5);
    }
    for (let k = 0; k < 6; k++) {
      const p = [-22 + mod(k * 21, 44), 22 - mod(k * 31, 44), 56 - mod(k * 17 + t, 48)];
      if (p[2] > 32) { S.dot(p, "#62a4f4"); S.dot(p, "#a8dcff", 1, 0); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return snowball_pile_iso;
},
function(){
const auto_plant_waterer_iso = (() => {
  // 自動水やり機　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 60, K = 0.784;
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

  const glass = ramp("#c9d4e6", 0.4), water = ramp("#3c72d8"), waterL = ramp("#8cc8ff", 0.35), white = ramp("#f0e8e0", 0.35), grey = ramp("#9396aa");
  const tubeC = ramp("#35a8b4"), pot = ramp("#dc6c1e"), potL = ramp("#ff9a2e"), soil = ramp("#4a2418"), leafC = ramp("#38953f"), leafL = ramp("#68bf48");
  const green = ramp("#68bf48"), drop = ramp("#62a4f4", 0.4);
  function build(t, S) {
    const k = t % 16;
    const perk = t < 8 ? 0 : t < 28 ? (t - 8) / 20 : t < 40 ? 1 : (48 - t) / 8;
    const tx = -12, ty = 11;
    const level = 18 + perk * 3;
    S.box(tx, ty, 15, 9, 9, 15, water, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return glass;
      if (z > level) return ny > 0.5 && x < tx - 5 ? flat("#ffffff") : glass;
      if (z > level - 1.4) return waterL;
      const by = mod(t + 16 * (x > tx ? 1 : 0), 48) * 0.35 + 3;
      if (ny > 0.5 && ((Math.abs(x - tx + 2) < 0.8 && Math.abs(z - by) < 0.8) || (x < tx - 6 && z > 4))) return waterL;
      return water;
    });
    S.box(tx, ty, 31, 10, 10, 1.5, grey);
    S.box(tx, ty, 37, 8, 8, 5, white, (x, y, z) => (z < 34.5 ? grey : white));
    const on = k < 8;
    S.rod([tx, ty + 8, 37], [tx, ty + 10, 37], 3, 3, on ? green : ramp("#21693a"));
    if (on) S.spark([tx, ty + 11, 37], 2, "#b0e468");
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) S.dot([tx + 9, ty + 2 - i * 4, 39 - j * 3], "#4a4a62");
    // 給水管
    const px0 = 10, py0 = -10;
    const A = [tx, ty, 42], B = [tx, ty, 63], C = [px0 - 2, py0 + 2, 63], D = [px0 - 2, py0 + 2, 43];
    const bez = u => { const v = 1 - u; return [0, 1, 2].map(i => v * v * v * A[i] + 3 * v * v * u * B[i] + 3 * v * u * u * C[i] + u * u * u * D[i]); };
    const pts = [];
    for (let i = 0; i <= 40; i++) pts.push(bez(i / 40));
    S.chain(pts, 1.8, 1.8, tubeC, null, 1.2);
    for (let i = 0; i <= 40; i++) if ((i + 60 - t % 12) % 8 < 2 && i > 2) S.dot(pts[i], "#a8dcff");
    S.cyl(D[0], D[1], 40, 44, 2.6, 2.6, grey);
    // 鉢
    S.cyl(px0, py0, 0, 14, 8, 11, pot);
    S.cyl(px0, py0, 14, 18.5, 12.5, 12.5, potL, (x, y, z, nx, ny, nz) => (nz > 0.7 && Math.hypot(x - px0, y - py0) < 10.5 ? soil : potL));
    S.rod([px0 + 1, py0, 18], [px0 + 1, py0, 33], 1.3, 1, leafC);
    const leaf = (z, dx, dy, droop, up, w) => {
      const a = [px0 + 1, py0, z], m = [px0 + 1 + dx * 0.55, py0 + dy * 0.55, z - droop * 0.4 + up], b = [px0 + 1 + dx, py0 + dy, z - droop];
      const mat = (x, y) => (Math.abs(y) < 0.6 ? leafL : leafC);
      S.blade(a, m, w, 1.3, leafC, mat);
      S.blade([m[0] - dx * 0.1, m[1] - dy * 0.1, m[2]], b, w * 0.85, 1.2, leafC, mat);
    };
    const p = perk;
    leaf(25, -9, 10, 9 - p * 14, 3, 4);
    leaf(25, 11, -8, 10 - p * 15, 3, 4);
    leaf(30, 10, 8, 4 - p * 13, 3, 4);
    leaf(31, -9, -9, 5 - p * 13, 3, 4);
    leaf(33, 3 - p * 2, 3 - p * 2, -5 - p * 5, 1, 2.6);
    if (k < 13) {
      S.ball([D[0], D[1], 39 - k * 1.5], 2, drop);
      S.dot([D[0], D[1], 40 - k * 1.5], "#ffffff", -1, 0);
    } else {
      S.dot([D[0], D[1], 20], "#62a4f4", -4, 0); S.dot([D[0], D[1], 20], "#62a4f4", 4, 0); S.dot([D[0], D[1], 20], "#a8dcff", 0, -3);
    }
    if (p > 0.9) { S.spark([px0 + 10, py0 - 10, 46], t % 8 < 4 ? 3 : 2); S.spark([px0 + 2, py0 + 14, 34], t % 8 < 4 ? 2 : 3); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return auto_plant_waterer_iso;
},
function(){
const lactic_mini_bottle_iso = (() => {
  // 乳酸菌飲料の小瓶　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 68, K = 0.711;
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

  const amber = ramp("#f0a83c", 0.45), pale = ramp("#ffe6b0", 0.35), lid = ramp("#bcc0ce"), foil = ramp("#e0e4ec", 0.4);
  const red = ramp("#d02432"), white = ramp("#fffaf2", 0.3), line1 = ramp("#fffbd6", 0.3);
  function build(t, S) {
    const level = t < 10 ? 39 : t < 38 ? 39 - (t - 10) : t < 40 ? 11 : 11 + (t - 39) * 3.1;
    const down = t < 4 ? 0 : t < 8 ? (t - 4) / 4 : t < 40 ? 1 : t < 44 ? 1 - (t - 40) / 4 : 0;
    const body = (x, y, z) => {
      const a = Math.atan2(y, x);
      if (z > 4 && Math.abs(a - 2.0) < 0.14) return line1;
      if (Math.abs(z - level) < 0.8) return line1;
      return z < level ? (z < 3 ? ramp("#cf8d1e") : amber) : pale;
    };
    S.lathe(0, 0, [[0, 12], [3, 14], [17, 14], [22, 10.5], [28, 10.5], [32, 14], [38, 14], [44, 9], [48, 8.5]], amber, body);
    S.cyl(0, 0, 47, 53, 10.5, 10.5, lid, (x, y, z, nx, ny, nz) => (nz > 0.7 ? (Math.hypot(x, y) > 8.5 ? lid : foil) : mod(Math.atan2(y, x) * 14, 2) < 0.8 ? ramp("#9396aa") : lid));
    // ストロー
    const tipZ = 58 - down * 16, topZ = tipZ + 27;
    const stripe = (x, y, z) => (mod(z + Math.atan2(y, x) * 1.3, 7) < 3 ? red : white);
    S.rod([1, -1, Math.max(tipZ, 52.5)], [8, -8, Math.max(topZ, 66)], 2.2, 2.2, red, stripe);
    if (down > 0.8) S.ell(1, -1, 53, 3.4, 3.4, 1, ramp("#6c6e86"));
    if (t >= 7 && t < 12) { for (const q of [[-9, 0], [-8, 1], [8, 0], [9, -1], [0, -5]]) S.dot([1, -1, 57], "#ffcb3d", q[0], q[1]); }
    if (t >= 12 && t < 38) {
      for (let k = 0; k < 3; k++) {
        const u = (t + k * 4) % 12, z = 8 + u * 2;
        if (z < level - 2) { S.dot([10, 10 - k * 6, z], "#fffbd6"); S.dot([10, 10 - k * 6, z], "#fff09a", 1, 0); }
      }
    }
    if (t % 24 < 10) S.spark([4, 13, 34], t % 24 < 5 ? 2 : 3);
    S.spark([12, -16, 36], [1, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 1][t % 12]);
    S.spark([-14, 14, 14], [3, 2, 2, 1, 1, 1, 1, 1, 2, 2, 3, 3][t % 12]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lactic_mini_bottle_iso;
},
function(){
const sand_art_bottle_iso = (() => {
  // 色砂の地層瓶　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 60, K = 0.812;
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

  const cols = [["#3c72d8", "#62a4f4"], ["#ff9a2e", "#ffc860"], ["#e8e0e8", "#ffffff"], ["#35a8b4", "#8ce0e0"], ["#d02432", "#ff6a58"], ["#ffcb3d", "#fff09a"]].map(c => [ramp(c[0], 0.42), ramp(c[1], 0.42)]);
  const glass = ramp("#c9d4e6", 0.35), shine = flat("#ffffff"), cork = ramp("#c47a44"), corkD = ramp("#9c5430"), cord = ramp("#733828"), tag = ramp("#e4a468");
  function build(t, S) {
    const off = t * 24 / 48;
    const sand = (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return glass;
      const u = ny > 0.5 ? x : 36 - y;
      const edge = ny > 0.5 ? Math.abs(x) : Math.abs(y);
      const surface = 33 - edge * 0.2;
      if (edge > 15.4) return glass;
      if (ny > 0.5 && x > -12 && x < -10 && z > 8) return shine;
      if (z > surface || z < 2) return glass;
      const wv = Math.sin(u * 0.27) * 2.6 + Math.sin(u * 0.11 + 2) * 1.5;
      const d = mod(z + off + wv, 24), k = Math.floor(d / 4);
      return cols[k][d % 4 < 1.2 || mod(Math.floor(u) * 7 + Math.floor(z + off) * 5, 13) === 0 ? 1 : 0];
    };
    S.box(0, 0, 19, 17, 17, 19, glass, sand);
    S.pl([1, 0, 0, 17, -1, 0, 0, 17, 0, 1, 0, 17, 0, -1, 0, 17, 0, 0, -1, -38, 0.6, 0, 0.8, 0.6 * 8 + 0.8 * 45, -0.6, 0, 0.8, 0.6 * 8 + 0.8 * 45, 0, 0.6, 0.8, 0.6 * 8 + 0.8 * 45, 0, -0.6, 0.8, 0.6 * 8 + 0.8 * 45], [0, 0, 41.5], 25, glass);
    S.cyl(0, 0, 42, 49, 8.6, 8.6, glass);
    S.cyl(0, 0, 48, 51, 10, 10, glass);
    S.cyl(0, 0, 51, 60, 7, 9, cork, (x, y, z) => (mod(Math.floor(x * 1.3) * 5 + Math.floor(y * 1.3 + z) * 7, 11) < 2 ? corkD : cork));
    // ひもと札
    S.cyl(0, 0, 45, 47, 9.4, 9.4, cord);
    S.rod([4, 9, 45], [8, 18, 38], 0.9, 0.9, cord);
    S.box(9, 19, 33, 5, 1, 5.5, tag, (x, y, z, nx, ny) => (ny > 0.5 && Math.hypot(x - 9, z - 36) < 1.4 ? cord : tag));
    // 降る砂
    for (let k = 0; k < 10; k++) {
      const z = 45 - ((k * 5 + t) % 13);
      const x = (k * 3) % 3 - 1;
      const c = k % 3 === 0 ? "#ffcb3d" : k % 3 === 1 ? "#ff9a2e" : "#cf8d1e";
      S.dot([x + 7, 7 - x, z], c);
      if (k % 2) S.dot([x + 7, 7 - x, z + 1], "#ffcb3d");
    }
    S.dot([13, 17, 34 + (t % 4 < 2 ? 0 : 1)], "#cf8d1e"); S.dot([17, 8, 33 + (t % 4 < 2 ? 1 : 0)], "#cf8d1e");
    if (t % 24 < 10) S.spark([-13, 18, 30], t % 24 < 5 ? 2 : 3);
    S.spark([8, -18, 52], [1, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 1][t % 12]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sand_art_bottle_iso;
},
function(){
const field_hockey_stick_iso = (() => {
  // フィールドホッケー　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 38, OY = 58, K = 0.704;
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

  const turf = ramp("#38953f"), turfL = ramp("#68bf48"), soil = ramp("#21693a"), grip = ramp("#453049"), shaft = ramp("#2a47a8"), head = ramp("#3c72d8"), headL = ramp("#62a4f4");
  const ballC = ramp("#eef4fc", 0.45), band = ramp("#ffcb3d"), tape = ramp("#f0e8e0", 0.3);
  function build(t, S) {
    const ang = t < 14 ? -0.42 * (t / 14) : t < 18 ? -0.42 + (t - 14) / 4 * 0.54 : t < 30 ? 0.12 : t < 42 ? 0.12 * (1 - (t - 30) / 12) : 0;
    const a = -ang;
    S.box(2, 0, 2, 28, 17, 2, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (mod(Math.floor(x / 3) * 3 + Math.floor(y / 3) * 5, 7) < 2 ? turfL : turf) : z > 2.6 ? turf : soil));
    for (let k = 0; k < 16; k++) {
      const x = -23 + mod(k * 19, 52), y = -14 + mod(k * 11, 30);
      S.rod([x, y, 4], [x + 0.5, y - 0.5, 7], 1.2, 0.3, turfL);
    }
    // 打棒（手元を軸に振る）
    const T = q => { const dx = q[0] + 26, dz = q[1] - 56; return [-26 + dx * Math.cos(a) + dz * Math.sin(a), 0, 56 - dx * Math.sin(a) + dz * Math.cos(a)]; };
    const path = [[-26, 56], [-19, 46], [-12, 33], [-7, 22], [-3, 14], [2, 9], [8, 7.6], [12, 11], [13, 16]].map(T);
    S.chain(path.slice(0, 3), 2.8, 2.8, grip, (x, y, z) => grip, 1);
    for (let k = 1; k < 7; k++) {
      const p = T([-26 + k * 1.9, 56 - k * 3]);
      S.ball(p, 3.1, k % 2 ? ramp("#6c6e86") : grip);
    }
    S.chain(path.slice(2, 4), 2.8, 3, shaft, null, 1);
    S.chain(path.slice(3), 3.6, 4, head, (x, y, z, nx, ny, nz) => (nz > 0.6 ? headL : head), 1);
    S.ball(T([-9, 26]), 3.6, tape);
    S.ball(T([-5.4, 18.5]), 3.9, band);
    S.ball(path[0], 3.4, grip);
    let b = [22, 0, 10], show = true;
    if (t >= 17 && t < 30) { const u = (t - 17) / 13; b = [22 + u * 5, -u * 16, 10 + Math.sin(u * Math.PI * 0.62) * 40]; }
    else if (t >= 30 && t < 36) show = false;
    else if (t >= 36 && t < 42) b = [22 + (41 - t) * 1.2, 0, 10];
    if (show) {
      S.ball(b, 6, ballC, (x, y, z) => (mod(Math.floor(x * 0.6) * 3 + Math.floor(y * 0.6) * 5 + Math.floor(z * 0.6) * 7, 9) === 0 ? ramp("#bcc0ce") : ballC));
    }
    if (t >= 17 && t < 20) S.spark([17, 2, 10], 6);
    if (t >= 17 && t < 24) {
      for (let k = 6; k < 13; k++) { S.dot([b[0] - 2, b[1], b[2] - k], "#62a4f4"); S.dot([b[0] + 2, b[1] - 2, b[2] - k - 1], "#62a4f4"); }
    }
    if (t >= 17 && t < 31) {
      const u = (t - 17) / 14;
      [[-12, 8, 18], [-5, 12, 24], [8, 8, 14], [10, -6, 22], [-16, -4, 10], [6, 12, 8]].forEach((v, k) => {
        const p = [16 + v[0] * u, v[1] * u, 6 + v[2] * u - u * u * 14];
        S.rod(p, [p[0] + (k % 2 ? 2 : -2), p[1], p[2] + 3], 1.3, 0.6, turfL);
      });
    }
    if (t < 14) S.spark([24, 0, 22], [1, 2, 3, 2, 1, 1, 1][t % 7]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return field_hockey_stick_iso;
},
function(){
const almiraj_iso = (() => {
  // 一角うさぎアルミラージ　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 63, K = 0.793;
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

  const fur = ramp("#ffcb3d"), furD = ramp("#cf8d1e"), furL = ramp("#fff09a", 0.4), pink = ramp("#ff9cb8"), belly = ramp("#fffbd6", 0.3);
  const horn = ramp("#453049"), hornL = ramp("#7650c8"), dark = ramp("#251728"), shadow = ramp("#6c6e86");
  function build(t, S) {
    const k = t % 24;
    const up = [0, 0, 0, -1, 2, 4, 6, 7, 7, 6, 4, 2, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0][k];
    const h = up * 1.2, sq = up < 0 ? 1.5 : 0, air = up > 2;
    const g = 55 * Math.PI / 180, f = [Math.cos(g), Math.sin(g)], s = [Math.sin(g), -Math.cos(g)];
    const P = (a, b, c) => [f[0] * a + s[0] * b, f[1] * a + s[1] * b, c + h];
    const r0 = 19 - Math.max(0, up);
    S.cyl(0, 0, 0, 1.5, r0, r0, shadow);
    S.ball(P(-15, -3, 14), 6.5, furL);
    // 体
    S.ell(P(-3, 0, 14)[0], P(-3, 0, 14)[1], 14 + h - sq * 0.5, 13, 13, 11 - sq, fur, (x, y, z) => {
      const d = (x * f[0] + y * f[1]);
      return d > 4 && z < 20 + h ? belly : fur;
    });
    for (const sg of [-1, 1]) {
      S.ball(P(-6, sg * 9.5, 10), 7.6, fur);
      S.ell(P(1, sg * 11, 3.6)[0], P(1, sg * 11, 3.6)[1], 3.6 + h, 5, 5, 3, furL);
      S.rod(P(7, sg * 5, 15 - sq), P(10, sg * 5.5, air ? 9 : 4), 3.4, 3, fur);
      S.ball(P(11, sg * 5.5, air ? 9 : 4), 3.6, furL);
    }
    // 頭
    const hz = 30 - sq;
    S.ball(P(3, 0, hz), 13, fur);
    for (const sg of [-1, 1]) {
      S.chain([P(8, sg * 9, hz - 3), P(7, sg * 14, hz - 8)], 3.6, 1, fur);
      const twitch = sg > 0 && t % 48 >= 40 && t % 48 < 44 ? 5 : 0;
      const base = P(0, sg * 7, hz + 9), tip = P(-3, sg * (18 + (air ? 2 : 0)) + twitch * 0.4, hz + 28 - sq * 2 - twitch);
      S.blade(base, tip, 5.4, 2.6, fur, (x, y, z, nx, ny, nz) => (x > 8 ? furD : fur));
      const mid = [base[0] * 0.45 + tip[0] * 0.55 + f[0] * 2.6, base[1] * 0.45 + tip[1] * 0.55 + f[1] * 2.6, base[2] * 0.45 + tip[2] * 0.55];
      const lo = [base[0] * 0.85 + tip[0] * 0.15 + f[0] * 2.6, base[1] * 0.85 + tip[1] * 0.15 + f[1] * 2.6, base[2] * 0.85 + tip[2] * 0.15];
      const hi = [base[0] * 0.2 + tip[0] * 0.8 + f[0] * 2.4, base[1] * 0.2 + tip[1] * 0.8 + f[1] * 2.4, base[2] * 0.2 + tip[2] * 0.8];
      S.chain([lo, mid, hi], 1.8, 1.2, pink);
    }
    S.ball(P(12, 0, hz - 4), 5, belly);
    for (const sg of [-1, 1]) {
      const e = P(14.4, sg * 5.6, hz + 1.5);
      if (t % 48 >= 33 && t % 48 < 36) S.chain([P(15.2, sg * 3.8, hz + 1), P(14.4, sg * 7.4, hz + 1)], 0.9, 0.9, dark);
      else { S.ell(e[0], e[1], e[2], 2.2, 2.2, 3.2, dark); S.dot(P(16.8, sg * 5.6, hz + 3), "#ffffff"); }
      S.ball(P(12.4, sg * 9, hz - 3), 2, pink);
    }
    S.ball(P(17, 0, hz - 2.5), 1.5, ramp("#c4487c"));
    S.dot(P(17, 0, hz - 6), "#733828"); S.dot(P(17, 0, hz - 6), "#733828", -1, 0); S.dot(P(17, 0, hz - 6), "#733828", 1, 0);
    // 黒いらせんの角
    const hb = P(9, 0, hz + 10), ht = P(14, 0, hz + 34);
    S.rod(hb, ht, 4, 0.4, horn, (x, y, z) => (mod(z + Math.atan2(y, x) * 1.2, 5.5) < 1.8 ? hornL : horn));
    const g1 = t % 24;
    if (g1 >= 3 && g1 < 15) S.spark([ht[0] + 1, ht[1] + 1, ht[2]], g1 < 6 || g1 > 11 ? 2 : 4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return almiraj_iso;
},
function(){
const loose_socks_iso = (() => {
  // ルーズソックス　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 61, K = 0.793;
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

  const skin = ramp("#ffc8a0", 0.45), sock = ramp("#f0eef8", 0.34), sockD = ramp("#d8d4e4", 0.4), shoe = ramp("#9c5430"), shoeD = ramp("#4a2418"), shoeL = ramp("#c47a44");
  const skirt = [ramp("#1c2a6e"), ramp("#2a47a8"), ramp("#3c72d8")], stripe = ramp("#eef4fc"), gold = ramp("#ffcb3d");
  function build(t, S) {
    const slip = t < 8 ? 0 : t < 28 ? (t - 8) / 20 : t < 34 ? 1 : t < 40 ? 1 - (t - 34) / 6 : 0;
    const d = slip * 5;
    const g = 68 * Math.PI / 180, f = [Math.cos(g), Math.sin(g)], s = [Math.sin(g), -Math.cos(g)];
    const leg = (side, phase) => {
      const x = s[0] * side * 12 + f[0] * (side > 0 ? -1 : 3), y = s[1] * side * 12 + f[1] * (side > 0 ? -1 : 3);
      const P = (a, c) => [x + f[0] * a, y + f[1] * a, c];
      S.ell(P(4, 5)[0], P(4, 5)[1], 5, 8.4, 9, 5, shoe, (a, b, c) => (c > 7.5 ? shoeL : shoe));
      S.ball(P(10, 5), 6, shoe, (a, b, c) => (c > 7 ? shoeL : shoe));
      S.ell(P(4, 1.5)[0], P(4, 1.5)[1], 1.5, 9.4, 10, 1.7, shoeD);
      S.ball(P(10, 1.5), 4.4, shoeD);
      S.cyl(x, y, 8, 50, 5.4, 6.4, skin);
      const top = 35 - d * phase;
      S.cyl(x, y, 9, top, 7.2, 7.4, sock);
      for (let k = 0; k < 4; k++) {
        const gap = (top - 13) / 4;
        const z = 12.5 + k * gap - slip * (k > 1 ? 0 : 1);
        const tilt = (k % 2 ? 1 : -1) * side * 0.9;
        const r = 10.2 - k * 0.45 + slip;
        S.ell(x + tilt, y - tilt, z, r, r, 3.5, sock, (a, b, c) => (c < z - 1.4 ? sockD : sock));
      }
      S.cyl(x, y, top - 1, top + 2.5, 8, 8, sock, (a, b, c, nx, ny, nz) => (nz < 0.5 && mod(Math.atan2(b - y, a - x) * 9, 3) < 1 ? sockD : sock));
      S.ball(P(9.5, 10.5), 1.3, gold);
    };
    leg(1, 0.8);
    leg(-1, 1);
    S.lathe(0, 0, [[43, 22], [50, 17], [57, 10]], skirt[1], (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x) * 14 / TAU, m = mod(a, 1);
      if (z < 43 + Math.abs(m - 0.5) * 7) return null;
      if (nz > 0.9 && z > 56) return skirt[0];
      if (z > 48 && z < 49.6) return stripe;
      return m < 0.34 ? skirt[0] : m < 0.67 ? skirt[1] : skirt[2];
    });
    S.cyl(0, 0, 56, 59, 10.4, 10.4, stripe);
    S.cyl(0, 0, 59, 59.6, 8, 8, skirt[0]);
    if (t >= 40 && t < 47) {
      for (let i = 0; i < 4; i++) {
        S.dot([-20, 20, 30 + 0], "#62a4f4", -i, i >> 1); S.dot([-20, 20, 20], "#62a4f4", -i, 0);
        S.dot([20, -20, 30], "#62a4f4", i, i >> 1); S.dot([20, -20, 20], "#62a4f4", i, 0);
      }
    }
    if (t % 24 < 10) S.spark([10, 10, 30], t % 24 < 5 ? 2 : 3);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return loose_socks_iso;
},
function(){
const takin_iso = (() => {
  // ターキン　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 43, OY = 50, K = 0.719;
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

  const fur = ramp("#e8ac2c"), furL = ramp("#ffd45c"), furD = ramp("#cf8d1e"), furDD = ramp("#8a5412"), face = ramp("#733828"), nose = ramp("#3a2a44"), hornC = ramp("#6c6e86"), hornL = ramp("#9396aa");
  const hoof = ramp("#4a2418"), turf = ramp("#38953f"), turfL = ramp("#68bf48"), breath = ramp("#eef4fc", 0.3);
  function build(t, S) {
    const ph = t * TAU / N;
    const graze = t < 6 ? 0 : t < 14 ? (t - 6) / 8 : t < 30 ? 1 : t < 38 ? 1 - (t - 30) / 8 : 0;
    const chew = t >= 14 && t < 30 && t % 6 < 3 ? 1 : 0;
    const hy = graze * 13;
    S.box(0, 4, 1, 17, 30, 1, turf, (x, y, z, nx, ny, nz) => (nz > 0.5 && mod(Math.floor(x / 3) * 3 + Math.floor(y / 3) * 5, 7) < 2 ? turfL : turf));
    const coat = (x, y, z) => (mod(Math.floor(x / 2) * 5 + Math.floor((z + y * 0.3) / 2) * 3, 11) < 2 ? furD : z > 37 ? furL : fur);
    for (const [x, y] of [[-8, -15], [8, -15], [-8, 7], [8, 7]]) {
      S.rod([x, y, 5], [x, y, 22], 4, 5.2, x < 0 ? furDD : furD);
      S.cyl(x, y, 2, 6, 4.6, 4.2, hoof);
    }
    S.chain([[0, -24, 27], [Math.sin(ph * 3) * 2, -28, 17]], 2.4, 1.8, furD);
    S.ell(0, -10, 26, 12.5, 15, 12, fur, coat);
    S.ell(0, 3, 30, 12.5, 13, 13.5, fur, coat);
    // 首と頭（草を食むとき下がる）
    const hc = [0, 20, 33 - hy];
    S.chain([[0, 8, 31], [0, hc[1] - 3, hc[2]]], 10, 8, fur, coat, 2);
    S.chain([[0, 14, 23 - hy * 0.5], [0, 20, 24 - hy * 0.9]], 4.5, 3, furD);
    S.ball(hc, 9, fur, (x, y, z) => (y > hc[1] + 3 && z < hc[2] + 5 ? face : fur));
    S.ell(0, hc[1] + 7, hc[2] - 4, 6.6, 6.5, 6, face);
    S.ell(0, hc[1] + 11.5, hc[2] - 4.5, 5.4, 4, 4.6, nose);
    for (const sg of [-1, 1]) {
      S.ball([sg * 2.6, hc[1] + 15, hc[2] - 3.6], 1.3, flat("#1a0c18"));
      S.ball([sg * 6, hc[1] + 7.6, hc[2] + 1], 1.9, flat("#251728"));
      S.dot([sg * 6, hc[1] + 9.5, hc[2] + 2], "#ffffff");
      S.blade([sg * 7, hc[1] - 3, hc[2] + 2], [sg * 16, hc[1] - 5, hc[2] - 1], 3, 1.6, furD);
      // ねじれた角
      const pts = [[sg * 2.5, hc[1], hc[2] + 8], [sg * 9, hc[1] + 1, hc[2] + 9], [sg * 14, hc[1] - 1, hc[2] + 14], [sg * 12, hc[1] - 7, hc[2] + 19]];
      S.chain(pts.slice(0, 2), 3.2, 2.8, hornC, null, 0.8);
      S.chain(pts.slice(1, 3), 2.8, 2.1, hornL, null, 0.8);
      S.chain(pts.slice(2), 2.1, 0.9, hornC, null, 0.8);
    }
    S.ell(0, hc[1] + 1, hc[2] + 8, 6, 4, 3, hornL);
    S.chain([[-3, hc[1] + 12, hc[2] - 8 - chew], [3, hc[1] + 12, hc[2] - 8 - chew]], 0.8, 0.8, flat("#1a0c18"));
    for (const [x, y] of [[-13, 30], [11, 31], [-3, 33], [13, 18], [-14, 12], [14, -8], [-13, -22], [10, -23]]) {
      const sw = Math.sin(ph * 2 + x) * 1.2;
      S.rod([x, y, 2], [x + sw, y - sw, 8], 1.8, 0.3, turfL);
      S.rod([x + 2, y, 2], [x + 3 + sw, y, 6], 1.4, 0.3, turf);
    }
    if (graze > 0.8) {
      S.rod([0, hc[1] + 12, hc[2] - 8 - chew], [-7, hc[1] + 14, hc[2] - 6], 1, 0.5, turfL);
      S.rod([0, hc[1] + 12, hc[2] - 8 - chew], [6, hc[1] + 15, hc[2] - 8], 1, 0.5, turfL);
    }
    if (graze < 0.3) {
      const u = t >= 36 ? t - 36 : t + 12;
      if (u < 14) {
        const r = 1.6 + u * 0.18, y = 37 + u * 0.5, z = 25 - u * 0.1;
        S.ball([0, y, z], r, breath);
        S.ball([2, y + 3, z + 1], r * 0.6, breath);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return takin_iso;
},
function(){
const lamington_iso = (() => {
  // ラミントン　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 49, K = 0.767;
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

  const plate = ramp("#e0e4ec", 0.42), plateI = ramp("#eef4fc", 0.3), choc = ramp("#733828"), chocD = ramp("#4a2418"), chocL = ramp("#9c5430");
  const coco = ramp("#fffaf2", 0.25), sponge = ramp("#ffd45c", 0.4), spongeD = ramp("#ffb340", 0.4), jam = ramp("#d02432"), jamL = ramp("#ff6a58");
  function build(t, S) {
    const ph = t * TAU / N;
    const gap = 8 + 8 * Math.cos(ph);
    const hop = gap > 13 && t % 6 < 3 ? 1.5 : 0;
    S.cyl(0, 0, 0, 2, 22, 30, plate);
    S.cyl(0, 0, 2, 3.5, 31, 31, plate, (x, y, z, nx, ny, nz) => (nz > 0.7 && Math.hypot(x, y) < 27 ? plateI : plate));
    const flake = (x, y, z) => { const k = mod(Math.floor(x) * 7 + Math.floor(y) * 11 + Math.floor(z) * 5 + Math.floor(x * 0.5) * 3, 13); return k === 0 || k === 5; };
    const skinMat = (x, y, z, nx, ny, nz) => {
      if (flake(x, y, z)) return coco;
      return nz > 0.5 ? chocL : mod(Math.floor(x) * 3 + Math.floor(z) * 5 + Math.floor(y), 11) === 0 ? chocD : choc;
    };
    const half = (cx, dz, cutDir) => {
      S.box(cx, 0, 14 + dz, 9, 14, 10.5, choc, (x, y, z, nx, ny, nz) => {
        if (nx * cutDir > 0.5) {
          const v = z - dz;
          if (Math.abs(y) > 11.6 || v > 22.2 || v < 5.8) return chocD;
          if (v > 11.5 && v < 16) return v > 14.6 ? jamL : jam;
          return mod(Math.floor(y) * 5 + Math.floor(v) * 7, 13) === 0 ? spongeD : sponge;
        }
        return skinMat(x, y - 0, z - dz, nx, ny, nz);
      });
    };
    half(-9 - gap / 2, 0, 1);
    half(9 + gap / 2, hop, -1);
    for (const [x, y] of [[20, 14], [-2, 24], [-16, 18], [22, -12], [6, 22]]) { S.ball([x, y, 4], 1.2, coco); }
    if (gap > 10) S.spark([-gap / 2 + 1, 10, 28], t % 8 < 4 ? 3 : 2);
    if (gap >= 14) S.spark([14, -20, 32], 2);
    S.spark([-24, 14, 34], [1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 1][t % 12]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lamington_iso;
},
function(){
const pelmeni_iso = (() => {
  // ペリメニ　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 34, OY = 56, K = 0.651;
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

  const dish = ramp("#eef4fc", 0.38), dishS = ramp("#c9d4e6", 0.42), blue = ramp("#2a47a8"), blueL = ramp("#3c72d8");
  const dough = ramp("#ffe2b8", 0.4), doughD = ramp("#eac08c", 0.45), cream = ramp("#fffdf6", 0.25), herb = ramp("#38953f"), herbL = ramp("#68bf48"), metal = ramp("#bcc0ce");
  function build(t, S) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 0, 3, 16, 17, blue);
    S.cyl(0, 0, 3, 17, 18, 29, dish, (x, y, z) => {
      const a = Math.atan2(y, x), w = 10 + Math.sin(a * 10) * 2.4;
      if (Math.abs(z - w) < 1.1) return blueL;
      if (Math.abs(z - 14.5) < 0.8) return blue;
      if (Math.abs(z - 5) < 0.8) return blue;
      if (z > 11 && z < 13.6 && mod(a * 10, TAU) < 1.4) return blue;
      return dish;
    });
    S.cyl(0, 0, 17, 19, 30.5, 30.5, dish, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      return nz > 0.7 ? (r < 25 ? dishS : r > 28.5 ? blueL : dish) : dish;
    });
    const dumpling = (x, y, z, turn) => {
      S.ell(x, y, z, 7.6, 7.6, 2.8, doughD);
      S.ell(x, y, z + 2.4, 6, 6, 4.8, dough);
      S.ball([x + Math.cos(turn) * 1.5, y + Math.sin(turn) * 1.5, z + 6.4], 2.2, dough);
    };
    dumpling(-13, -10, 20, 0.5);
    dumpling(3, -16, 20, 2);
    dumpling(-16, 6, 20, 1);
    dumpling(15, -5, 20, 3);
    dumpling(-4, -2, 25, 4);
    dumpling(-3, 15, 20, 5);
    dumpling(12, 11, 21, 1.5);
    S.ell(-4, -4, 34, 8, 8, 3.6, cream);
    S.ell(-4, -4, 37, 5.4, 5.4, 3, cream);
    S.ball([-4, -4, 40], 2.4, cream);
    S.ball([-3, -3, 42.4], 1.1, cream);
    for (const [x, y, z] of [[-4, 4, 36], [3, -5, 36], [-9, -2, 36.5], [-1, 0, 40], [-12, -10, 28], [16, -3, 28], [-15, 8, 28], [13, 13, 29], [-2, 17, 28]]) {
      S.ball([x, y, z], 1.4, herb);
      S.ball([x + 1.2, y - 0.6, z + 0.8], 0.9, herbL);
    }
    // 匙
    S.rod([18, -12, 24], [27, -30, 41], 1.6, 2.2, metal);
    S.ell(16, -8, 24, 4.6, 6, 2.2, metal);
    S.ell(16, -8, 25.6, 3.4, 4.6, 0.9, ramp("#9396aa"));
    for (let k = 0; k < 3; k++) {
      const u = mod(t + k * 16, 48) / 48;
      const p = [[-18, 2, 26], [-6, -20, 28], [8, 4, 32]][k];
      const n = u > 0.7 ? 3 : 6;
      for (let j = 0; j < n; j++) {
        const q = [p[0], p[1], p[2] + u * 18 + j];
        const w = Math.round(Math.sin(j * 0.9 + u * 9) * 1.8);
        S.dot(q, "#c9d4e6", w, 0); S.dot(q, "#9396aa", w + 1, 0);
      }
    }
    const s = t % 24;
    if (s < 12) S.spark([27, -30, 42], s < 3 || s > 8 ? 2 : 4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pelmeni_iso;
}
]);
