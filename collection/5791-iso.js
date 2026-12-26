window.pixelBatch("5791-iso",[
function(){
const trunk_table_iso = (() => {
  // 旅行鞄のローテーブル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40.447, OY = 59.684, K = 0.895;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const hide = ramp("#a86030"), hideD = ramp("#71391f"), hideL = ramp("#c88048"), strap = ramp("#6e1a24"), gold = ramp("#ffc12e", 0.5), goldD = ramp("#cf8d1e");
  const glow = flat("#ffcb3d"), glowHi = flat("#fff09a"), leg = ramp("#8f5230"), blue = flat("#2f86d6"), white = flat("#fffaf0"), red = flat("#d02432"), green = flat("#6cc652"), sky = flat("#5cc0f0"), pink = flat("#f57fa8"), key = flat("#251728");

  function build(f, S) {
    const ph = f * TAU / N;
    const gap = 3.2 + Math.sin(ph) * 1.6;
    const HX = 23, HY = 14;
    for (const [x, y] of [[-19, -10], [19, -10], [-19, 10], [19, 10]]) {
      S.cyl(x, y, 0, 3, 2.6, 2.6, gold);
      S.cyl(x, y, 3, 12, 1.8, 3, leg);
    }
    const strapAt = x => Math.abs(Math.abs(x) - 13) < 2.6;
    const corner = (x, y, z, z0, z1) => (Math.abs(x) > HX - 4.5 ? 1 : 0) + (Math.abs(y) > HY - 4.5 ? 1 : 0) + (z < z0 + 4 || z > z1 - 4 ? 1 : 0) >= 3;
    S.box(0, 0, 20, HX, HY, 8, hide, (x, y, z, nx, ny, nz) => {
      if (corner(x, y, z, 12, 28)) return gold;
      if (nz > 0.5) return glow;
      if (strapAt(x) && ny > 0.5) return Math.abs(z - 21) < 2.5 && Math.abs(Math.abs(x) - 13) < 2 ? gold : strap;
      if (ny > 0.5) {
        if (Math.abs(x) < 3 && z > 22) return Math.abs(x) < 0.8 && z < 26 ? key : gold;
        // 旅のステッカー
        if (Math.hypot(x + 6, z - 18) < 4.2) return z - 18 > Math.abs(x + 6) * 1.4 - 2 ? white : blue;
        if (Math.abs(x - 6) < 4.5 && Math.abs(z - 18) < 3.4) return Math.hypot(x - 6, z - 18) < 1.5 ? glow : Math.abs(z - 16.5) < 0.6 ? white : red;
      }
      if (nx > 0.5 && Math.abs(y) < 6 && Math.abs(z - 20) < 2) return Math.abs(y) < 4 && Math.abs(z - 20) < 1 ? key : goldD;
      return (Math.abs(z - 16) < 0.6 || Math.abs(z - 24) < 0.6) ? hideD : hide;
    });
    S.box(0, 0, 28 + gap / 2, HX - 3, HY - 3, gap / 2, glow, (x, y, z) => (z > 28 + gap - 1.2 ? glowHi : glow));
    const z0 = 28 + gap, z1 = z0 + 9;
    S.box(0, 0, z0 + 4.5, HX, HY, 4.5, hide, (x, y, z, nx, ny, nz) => {
      if (corner(x, y, z, z0, z1)) return gold;
      if (strapAt(x) && (nz > 0.5 || ny > 0.5)) return strap;
      if (ny > 0.5 && Math.abs(x) < 4 && z < z0 + 4) return gold;
      if (nz > 0.5) {
        if (Math.abs(x) > HX - 2 || Math.abs(y) > HY - 2) return hideD;
        return ((Math.floor(x + 40) * 3 + Math.floor(y + 40) * 5) % 13) < 2 ? hide : hideL;
      }
      return z < z0 + 1.4 ? hideD : hide;
    });
    // こぼれる旅の星
    const cols = [glow, glowHi, sky, pink, green];
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 48 / 5) % N) / N;
      const s = k % 2 ? 1 : -1;
      const d = s * (5 + u * (13 + k * 2));
      const p = [d * 0.7 + 8, -d * 0.7 + 8, z1 + 1 + Math.sin(u * Math.PI * 0.75) * 15 - (k % 3) * 2];
      S.spark(p, u < 0.15 || u > 0.8 ? 2 : 3, cols[k]);
    }
    S.spark([-HX, HY, z0 + 1], f % 16 < 8 ? 2 : 1, glowHi);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return trunk_table_iso;
},
function(){
const basil_seed_drink_iso = (() => {
  // つぶつぶバジルシード飲料　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39.59, OY = 64.988, K = 0.819;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const glass = ramp("#dce8f4", 0.36), juice = ramp("#ffbe28", 0.38), juiceHi = ramp("#ffe27a", 0.3), juiceD = ramp("#ee9a1e", 0.42);
  const cap = ramp("#3a9a48"), capD = ramp("#236b3c"), label = ramp("#fdf6e6", 0.34), leaf = ramp("#4caa4a"), vein = flat("#b5e86c");
  const seed = flat("#1d1430"), seedHi = flat("#574766"), coat = flat("#fff6d0"), coatD = flat("#f0c860"), white = flat("#ffffff"), gold = flat("#ffcb3d"), pale = flat("#fff09a");

  function build(f, S) {
    const ph = f * TAU / N;
    const R = 16;
    const seeds = [];
    for (let k = 0; k < 24; k++) {
      const h = 28, z = 14 + ((((k * 23) % h) + f * h / N * (k % 4 === 0 ? 2 : 1)) % h);
      const a = -0.55 + ((k * 7) % 24) / 24 * 2.75 + Math.sin(ph * 2 + k) * 0.07;
      seeds.push([a * R, z]);
    }
    const liquid = (x, y, z) => {
      const a = Math.atan2(y, x), u = a * R;
      const top = 42 + Math.sin(a * 5 + ph * 2) * 0.8;
      if (a > 1.85 && a < 2.05 && z > 6) return white;
      if (z > top) return a > 1.55 && a < 1.85 ? white : glass;
      if (z > top - 1.8) return juiceHi;
      for (const s of seeds) {
        const du = u - s[0], dz = z - s[1], d = Math.abs(du) + Math.abs(dz) * 0.9;
        if (d < 1.4) return du < 0 && dz > 0 ? seedHi : seed;
        if (d < 2.6) return dz > 0 ? coat : coatD;
      }
      return z < 12 || a < 0.1 ? juiceD : juice;
    };
    S.cyl(0, 0, 0, 3, R - 1, R, glass);
    S.cyl(0, 0, 3, 45, R, R, glass, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (z > 7 && z < 19) {
        // ラベルとバジルの葉
        const u = (a - Math.PI / 4) * R, w = z - 13;
        if (Math.abs(w) > 4.8) return leaf;
        for (const [cu, cw, ru, rw] of [[-5, -1, 5, 2.6], [5, -1, 5, 2.6], [0, 1, 2.8, 3.8]]) {
          if (((u - cu) / ru) ** 2 + ((w - cw) / rw) ** 2 < 1) return Math.abs(cu ? w - cw : u) < 0.6 ? vein : leaf;
        }
        return label;
      }
      return liquid(x, y, z);
    });
    S.cyl(0, 0, 45, 53, R, 7, glass);
    S.cyl(0, 0, 53, 58, 6.5, 6.5, glass);
    S.cyl(0, 0, 54, 57, 7.6, 7.6, capD);
    S.cyl(0, 0, 58, 66, 8.5, 8.5, cap, (x, y, z) => (((Math.atan2(y, x) * 8 + 40) % 2.4) < 0.7 && z < 65 ? capD : cap));
    if (f % 24 < 12) S.spark([18, -4, 30], f % 24 < 6 ? 2 : 3, pale);
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      S.spark([k ? 16 : -16, k ? -16 : 16, 46 + u * 16], u < 0.5 ? 2 : 1, gold);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return basil_seed_drink_iso;
},
function(){
const finger_trap_iso = (() => {
  // 指が抜けない編み筒　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39.306, OY = 50.755, K = 0.694;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d02c36", 0.5), yellow = ramp("#ffc12e", 0.46), seam = ramp("#6e0f1e", 0.45), seamY = ramp("#a86a14", 0.45);
  const skin = ramp("#eea880", 0.36), nail = ramp("#ffd8c8", 0.3), crease = flat("#c2705a");
  const blue = ramp("#2f7ad8"), blueC = ramp("#8fd8f8", 0.4), green = ramp("#3a9a48"), greenC = ramp("#b5e86c", 0.4);
  const arrow = flat("#ff922e"), arrowD = flat("#e2661f"), gold = flat("#ffcb3d"), rim = ramp("#e8a020", 0.5);

  function build(f, S) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const half = 10 + pull * 5;
    const rad = 11 - pull * 4.2;
    const CZ = 15;
    // 斜め編みの筒
    S.xpr(-half, half, circle(0, CZ, rad, rad, 22), red, (x, y, z) => {
      const a = Math.atan2(z - CZ, y);
      const wrap = a * 9 * (1.1 - pull * 0.35);
      const stretch = 0.85 + pull * 0.4;
      const p = x / stretch + wrap + 100, q = x / stretch - wrap + 100;
      const redTop = ((Math.floor(p / 5.5) + Math.floor(q / 5.5)) % 2 + 2) % 2 === 0;
      const across = redTop ? q % 5.5 : p % 5.5;
      if (across < 1.1) return redTop ? seam : seamY;
      return redTop ? red : yellow;
    });
    for (const s of [-1, 1]) {
      S.xpr(s * half - 1, s * half + 1, circle(0, CZ, rad + 0.6, rad + 0.6, 22), rim);
      const end = s * (half - 1), fist = s * (half + 15);
      const fr = Math.min(4, rad - 1.6);
      // 人差し指・こぶし・そで
      S.chain([[end, 0, CZ], [s * (half + 8), 0, CZ], [fist, 0, CZ - 0.5]], fr, 4, skin, undefined, 1);
      S.dot([s * (half + 6), fr - 0.5, CZ + fr * 0.6], crease, 2);
      S.ell(fist + s * 2, -1, CZ - 3, 6.5, 6.5, 7.5, skin);
      for (let k = 0; k < 3; k++) S.chain([[fist + s * 3, 3, CZ - 2 - k * 3.8], [fist - s * 4, 5, CZ - 2 - k * 3.8]], 2.3, 2.1, skin, undefined, 1.2);
      S.chain([[fist + s * 3, -2, CZ + 2.5], [fist - s * 3, 1, CZ + 4]], 2.4, 2, skin, undefined, 1.2);
      const x0 = fist + s * 6, x1 = fist + s * 12;
      S.xpr(Math.min(x0, x1), Math.max(x0, x1), circle(-1, CZ - 4, 7, 7.5, 18), s < 0 ? blue : green);
      S.xpr(x0 - 1.4, x0 + 1.4, circle(-1, CZ - 4, 7.8, 8.3, 18), s < 0 ? blueC : greenC);
    }
    // 引く・押すの矢印
    const pulling = Math.sin(ph * 2) > 0;
    for (const s of [-1, 1]) {
      const cx = s * 14, d = pulling ? s : -s, z = CZ + 24;
      S.line([cx - d * 5, 0, z], [cx + d * 3, 0, z], arrow, 2);
      S.line([cx + d * 5, 0, z], [cx + d, 5, z], arrowD, 2);
      S.line([cx + d * 5, 0, z], [cx + d, -5, z], arrowD, 2);
    }
    if (pull > 0.85) S.spark([0, 0, CZ + 20], 3, gold);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return finger_trap_iso;
},
function(){
const hurling_stick_iso = (() => {
  // ハーリングの打球　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 57.81, K = 0.81;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c88a48", 0.5), woodL = ramp("#e8b06a", 0.45), woodD = ramp("#9c5a2c"), band = ramp("#bcc5d8", 0.5);
  const tape = ramp("#46465e"), tapeL = flat("#8d97b0"), red = ramp("#d02432"), skin = ramp("#eaa078", 0.4), sleeve = ramp("#2453a8");
  const ball = ramp("#fdf6e6", 0.36), seam = flat("#d02432"), turf = ramp("#3a9a48"), turfD = ramp("#236b3c"), blade = flat("#6cc652");
  const star = flat("#ffcb3d"), white = flat("#ffffff"), sky = flat("#bdeeff"), pale = flat("#fff09a"), swoosh = flat("#8d97b0");

  function build(f, S) {
    const t = f % N;
    let ang = -0.3, bx, bz;
    // 位置は(画面右向き u, 下向き v)で指定する
    let by;
    const bounce = u => Math.abs(Math.sin(u * Math.PI));
    if (t < 24) { const h = bounce(t / 8); ang = -0.3 + (1 - h) * 0.07; bx = 49; by = 25 - h * 13; }
    else if (t < 32) { const u = (t - 24) / 8; ang = -0.3 - 0.75 * u; bx = 49; by = 25 - Math.sin(u * Math.PI / 2) * 15; }
    else if (t < 36) { const u = (t - 32) / 4; ang = -1.05 + u; bx = 49 + u * 2; by = 10 + u * 22; }
    else if (t < 42) { const u = (t - 36) / 6; ang = -0.05 - 0.55 * Math.sin(u * Math.PI / 2); bx = 51 + u * 6; by = 32 - u * 22; }
    else { const u = (t - 42) / 6; ang = -0.6 + 0.3 * u; bx = 49; by = 10 + u * u * 15; }
    const gx = -25, gz = 14;
    bx = gx + bx - 9; bz = gz + 50 - by;
    // 芝
    S.box(0, 0, 1.5, 29, 11, 1.5, turfD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? turf : turfD));
    for (let k = 0; k < 17; k++) {
      const x = -26 + k * 3.2, y = ((k * 7) % 17) - 8;
      S.line([x, y, 3], [x + Math.sin(f * TAU / N * 2 + k), y, 6 + (k % 3)], blade);
    }
    // 打棒
    S.xf(Ry(ang), [0, 0, 0], [gx, 0, gz]);
    const shaft = (x, y, z, nx, ny, nz) => (nz > 0.5 ? woodL : ny > 0.5 && ((Math.floor(z + 40)) % 4 === 0) && (x + 90) % 9 > 3 ? woodD : wood);
    S.ypr(-1.8, 1.8, [[0, -2.4], [29, -3.4], [29, 3.6], [0, 2.4]], wood, shaft);
    S.ypr(-2.2, 2.2, [[28, -3.4], [37, -6.4], [37, 8.4], [28, 3.6]], wood, shaft);
    S.ypr(-2.2, 2.2, [[37, -6.4], [46, -6.4], [49.5, -2], [49.5, 5], [45, 8.8], [37, 8.4]], wood, shaft);
    S.ypr(-2.8, 2.8, [[42, -6.6], [45, -6.6], [45, 9], [42, 9]], band);
    S.xpr(0, 13, circle(0, 0, 3, 3, 12), tape, (x, y, z) => (((x + z + 30) % 3.4) < 1 ? tapeL : tape));
    S.ell(-0.5, 0, 0, 3.8, 3.8, 3.8, red);
    // 手
    S.ell(8, 0, 0, 4, 4.4, 4.2, skin);
    for (let k = 0; k < 3; k++) S.ell(5.5 + k * 2.6, 3.6, -0.5, 1.6, 2, 3.4, skin);
    S.xf(null);
    const hand = [gx + Math.cos(ang) * 8, 0, gz - Math.sin(ang) * 8];
    S.chain([[hand[0] - 1, 1, hand[2] - 3], [hand[0] - 3, 3, hand[2] - 10]], 3, 3.8, sleeve);
    // 球
    const spin = t * 0.8;
    S.ell(bx, 0, bz, 5.2, 5.2, 5.2, ball, (x, y, z) => {
      const u = (x - bx) * Math.cos(spin) + (z - bz) * Math.sin(spin), w = -(x - bx) * Math.sin(spin) + (z - bz) * Math.cos(spin);
      return Math.abs(u - Math.sin(w * 0.7) * 1.6) < 0.8 ? seam : ball;
    });
    if (t >= 34 && t < 38) S.spark([gx + 50, 4, gz + 17], 4, star);
    if (t >= 36 && t < 42) for (let k = 1; k < 5; k++) S.dot([bx - k * 2, 0, bz - k * 4 - 2], k < 3 ? white : sky);
    if (t >= 32 && t < 38) for (let a = -1.2; a < -0.1; a += 0.07) S.dot([gx + Math.cos(a) * 47, 0, gz - Math.sin(a) * 47], swoosh);
    if (t < 24 && t % 8 < 2) for (const [x, z] of [[-9, 4], [-11, 6], [6, 8], [8, 10]]) S.dot([gx + 40 + x, 0, gz + 26 + z], pale);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hurling_stick_iso;
},
function(){
const tortilla_espanola_iso = (() => {
  // 芋たっぷりスペインオムレツ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 37.682, OY = 48.5, K = 0.773;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const plate = ramp("#e9eef8", 0.4), plateIn = ramp("#fdfaf0", 0.3), rimB = flat("#2f86d6");
  const egg = ramp("#ffc830", 0.46), eggL = ramp("#ffdc5a", 0.42), crust = ramp("#c87a18", 0.5), brown = ramp("#e09a22", 0.48);
  const potato = ramp("#fffbe4", 0.24), potatoD = ramp("#e8d8a0", 0.34), green = ramp("#4caa4a"), steam = flat("#ffffff"), steam2 = flat("#8d97b0"), metal = ramp("#bcc5d8", 0.55);

  function build(f, S) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph)) / 2;
    const R = 22, H = 13, z0 = 3, a0 = 0.17, a1 = 1.4, am = (a0 + a1) / 2;
    S.cyl(0, 0, 0, 2, 27, 29, plate);
    S.cyl(0, 0, 2, 3, 29, 29, plate, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return plate;
      const r = Math.hypot(x, y);
      if (Math.abs(r - 27) < 0.8 && ((Math.atan2(y, x) * 12 + 100) % 2) < 1) return rimB;
      return r < 25 ? plateIn : plate;
    });
    const sector = (ox, oy, lift, from, to) => {
      const n = Math.max(1, Math.ceil((to - from) / 1.3));
      for (let s = 0; s < n; s++) {
        const b0 = from + (to - from) * s / n, b1 = from + (to - from) * (s + 1) / n;
        const pts = [[ox, oy]];
        for (let k = 0; k <= 6; k++) { const a = b0 + (b1 - b0) * k / 6; pts.push([ox + Math.cos(a) * R, oy + Math.sin(a) * R]); }
        S.zpr(z0 + lift, z0 + lift + H, pts, egg, (x, y, z, nx, ny, nz) => {
          const dx = x - ox, dy = y - oy, r = Math.hypot(dx, dy), h = z - z0 - lift;
          if (nz > 0.5) {
            if (r > R - 2) return brown;
            const spot = Math.sin(dx * 0.55 + dy * 0.3) + Math.sin(dx * 0.21 - dy * 0.8);
            return spot > 1.5 ? crust : spot > 1.1 ? brown : dx + dy < -6 ? eggL : egg;
          }
          if (r < R - 1.2) {
            // 切り口：芋の層
            if (h < 1.6 || h > H - 1.6) return crust;
            const layer = (h > 3 && h < 5.6) || (h > 7.6 && h < 10.4);
            if (layer && (r + Math.floor(h / 4) * 3 + 40) % 7 < 5.2) return h % 4.6 < 1.2 ? potatoD : potato;
            return egg;
          }
          return h < 1.6 ? crust : h > H - 1.6 ? egg : brown;
        });
      }
    };
    sector(0, 0, 0, a1, a0 + TAU);
    const d = 3 + pull * 5;
    const ox = Math.cos(am) * d, oy = Math.sin(am) * d;
    sector(ox, oy, 3 + pull * 18, a0, a1);
    // パセリ
    for (const [x, y] of [[-9, -6], [2, -12], [-12, 6]]) {
      S.ell(x, y, z0 + H + 0.6, 2.4, 2, 1.2, green);
      S.ell(x + 2, y - 1, z0 + H + 0.6, 1.4, 1.4, 1, green);
    }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      const bx = -13 + k * 8, by = 2 - k * 8, zz = z0 + H + 4 + u * 12;
      const len = u < 0.2 ? u * 40 : u > 0.75 ? (1 - u) * 32 : 8;
      for (let j = 0; j < len; j++) {
        const w = Math.sin((j + f) * 0.5 + k) * 1.2;
        S.dot([bx + w, by - w, zz + j], steam2, 2);
        S.dot([bx + w, by - w, zz + j], steam);
      }
    }
    // フォーク
    S.chain([[27, -8, 4], [18, -26, 6]], 1.4, 2, metal);
    for (let k = -1; k <= 1; k++) S.chain([[27 + k * 1.6, -8 - k * 0.8, 4], [31 + k * 2, -1 - k * 0.6, 3.6]], 0.9, 0.7, metal, undefined, 0.7);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tortilla_espanola_iso;
},
function(){
const andon_light_iso = (() => {
  // 三色の積層表示灯　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 61.949, K = 0.861;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const base = ramp("#574766"), metal = ramp("#8d97b0"), dark = ramp("#463c5c"), bolt = flat("#bcc5d8"), white = flat("#ffffff");
  const lamps = [
    { z: 45, on: ramp("#f0403c", 0.36), off: ramp("#7e1426", 0.5), hi: flat("#ff9c80"), c: flat("#ff5a48") },
    { z: 33, on: ramp("#ffc82e", 0.36), off: ramp("#8a5412", 0.5), hi: flat("#fff09a"), c: flat("#ffb020") },
    { z: 21, on: ramp("#56d048", 0.36), off: ramp("#1e5c34", 0.5), hi: flat("#d8ff9c"), c: flat("#3cc038") }
  ];

  function build(f, S) {
    const stage = Math.floor(f / 16);
    const t = f % 16;
    const on = [stage === 2 && t % 8 < 5, stage === 1, stage === 0 && t % 8 < 5];
    S.box(0, 0, 2.5, 14, 14, 2.5, base);
    for (const [x, y] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) S.cyl(x, y, 5, 6, 1.8, 1.8, metal);
    S.cyl(0, 0, 5, 9, 8, 7, metal);
    S.cyl(0, 0, 9, 17, 3.6, 3.6, metal);
    S.cyl(0, 0, 17, 21, 10.5, 10.5, dark);
    lamps.forEach((L, k) => {
      const m = on[k] ? L.on : L.off;
      const spin = t * TAU / 16;
      S.cyl(0, 0, L.z, L.z + 10, 10, 10, m, (x, y, z) => {
        const a = Math.atan2(y, x);
        if (a > 1.7 && a < 2.05) return on[k] ? white : L.on;
        if (k === 1 && on[1] && Math.cos(a - spin) > 0.86) return white;
        return (((a * 9 + 60) % 2.6) < 0.8) ? (on[k] ? L.hi : L.off) : m;
      });
      S.cyl(0, 0, L.z + 10, L.z + 12, 11, 11, dark);
    });
    S.cyl(0, 0, 57, 60, 9, 6, metal);
    S.ell(0, 0, 60, 4, 4, 2.4, metal);
    // 光の筋
    lamps.forEach((L, k) => {
      if (!on[k]) return;
      const z = L.z + 5;
      const at = (r, dz) => [r * 0.707, -r * 0.707, z + dz];
      if (k === 1) {
        const a = t * TAU / 16;
        const reach = Math.abs(Math.cos(a)) * 8 + 5;
        const s = Math.cos(a) >= 0 ? 1 : -1;
        for (let j = 2; j < reach; j++) {
          const w = 1 + Math.floor(j / 4);
          S.fx(at(s * (14 + j), 0), at(s * (14 + j), 0), L.hi);
          S.fx(at(s * (14 + j), w), at(s * (14 + j), w), L.c);
          S.fx(at(s * (14 + j), -w), at(s * (14 + j), -w), L.c);
        }
        for (let j = 2; j < 6; j++) S.fx(at(-s * (14 + j), 0), at(-s * (14 + j), 0), L.c);
      } else {
        const e = 16 + (t % 4 < 2 ? 1 : 0);
        for (const s of [-1, 1]) {
          S.fx(at(s * e, 0), at(s * (e + 7), 0), L.c);
          S.fx(at(s * e, 4), at(s * (e + 5), 7), L.c);
          S.fx(at(s * e, -4), at(s * (e + 5), -7), L.c);
        }
      }
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return andon_light_iso;
},
function(){
const night_funfair_iso = (() => {
  // 夜の移動遊園地　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 53.542, K = 0.576;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const skyA = ramp("#263478", 0.34), skyB = ramp("#4a2c78", 0.34), skyC = ramp("#6a3a96", 0.34), ground = ramp("#463458"), path = ramp("#6a5480");
  const redT = ramp("#e0303a", 0.42), whiteT = ramp("#f8ecd8", 0.32), steel = flat("#bcc5d8"), steelD = flat("#8d97b0"), flag = flat("#ffcb3d");
  const white = flat("#ffffff"), pale = flat("#fff09a"), gold = flat("#ffcb3d"), pink = flat("#f57fa8"), sky = flat("#5cc0f0"), dim = flat("#8a5412"), star = flat("#d8e4ff");
  const gondola = [ramp("#d02432"), ramp("#2f86d6"), ramp("#ffc12e"), ramp("#3a9a48")], balloon = ramp("#e8303c", 0.45), string = flat("#e9eef8"), dark = flat("#251728"), rail = ramp("#a8907e");

  function build(f, S) {
    const ph = f * TAU / N;
    S.box(0, 0, -2, 28, 28, 2, ground, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x - y) < 4 && x + y > 14 ? path : ground));
    // 夜空の壁（左奥と右奥）
    const night = (u, z) => (z > 30 ? skyA : z > 17 ? skyB : skyC);
    S.box(-29.5, -1.5, 22, 1.5, 29.5, 26, skyA, (x, y, z) => night(y, z));
    S.box(0, -29.5, 22, 28, 1.5, 26, skyA, (x, y, z) => night(x, z));
    [[-28, 20, 44], [-28, 2, 40], [-28, -12, 45], [-28, 24, 30], [-20, -28, 43], [-6, -28, 36], [20, -28, 40], [24, -28, 24]].forEach((p, k) => {
      const v = (Math.floor(f / 4) + k * 5) % 6;
      S.dot(p, v < 2 ? white : steelD);
      if (v === 0) S.spark(p, 1, star);
    });
    // 三日月（右奥の壁）
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx + dz * dz <= 23 && (dx + 2.4) * (dx + 2.4) + (dz - 2) * (dz - 2) > 16) S.dot([8 + dx, -27.6, 37 + dz], pale);
      }
    }
    // 観覧車
    const WX = -19, WY = 7, WZ = 25, wr = 16;
    S.line([WX - 1, WY, WZ], [WX - 1, WY - 10, 0], steelD, 2);
    S.line([WX - 1, WY, WZ], [WX - 1, WY + 10, 0], steelD, 2);
    const at = a => [WX, WY + Math.cos(a) * wr, WZ + Math.sin(a) * wr];
    for (let k = 0; k < 32; k++) S.line(at(k * TAU / 32), at((k + 1) * TAU / 32), steel);
    for (let k = 0; k < 8; k++) {
      const a = ph / 4 + k * TAU / 8;
      const p = at(a);
      S.line([WX, WY, WZ], p, steelD);
      S.box(p[0] + 1.5, p[1], p[2] - 1.5, 2, 2.6, 2.2, gondola[k % 4]);
      S.dot([p[0] + 4, p[1], p[2] - 1], (k + Math.floor(f / 4)) % 2 === 0 ? pale : dim);
    }
    S.ell(WX + 1, WY, WZ, 2.4, 2.4, 2.4, ramp("#ffc12e", 0.45));
    // 天幕
    const TX = 7, TY = -7;
    const stripe = (x, y) => (Math.floor((Math.atan2(y - TY, x - TX) + Math.PI) / TAU * 16) % 2 ? whiteT : redT);
    S.cyl(TX, TY, 0, 13, 14, 14, redT, (x, y, z) => {
      const a = Math.atan2(y - TY, x - TX) - Math.PI / 4;
      if (Math.abs(a) * 14 < 5.5 - Math.max(0, z - 6) * 0.9) return Math.abs(a) * 14 < 2.6 && z < 8 ? gold : dark;
      return stripe(x, y);
    });
    S.cyl(TX, TY, 13, 30, 17, 1, redT, stripe);
    S.line([TX, TY, 29], [TX, TY, 39], steel);
    const w = Math.sin(ph * 4);
    for (let k = 0; k < 8; k++) {
      for (let j = 0; j < 5 - Math.floor(k / 2); j++) S.dot([TX + k * 0.7 + 0.5, TY - k * 0.7, 38 - j - k * 0.4 + w * k / 7], flag);
    }
    // 順に灯る色電球
    const colors = [pale, gold, pink, sky];
    const bulb = (p, k) => {
      const on = (Math.floor(p[2] / 3) + Math.floor(f / 3)) % 4;
      S.dot(p, on === 0 ? white : on === 1 ? colors[k % 4] : dim, on === 0 ? 2 : 1);
    };
    for (let k = 0; k < 14; k++) {
      const a = Math.PI / 4 - 1.95 + k * 0.3;
      bulb([TX + Math.cos(a) * 17.4, TY + Math.sin(a) * 17.4, 13], k);
    }
    for (let k = 1; k <= 6; k++) {
      for (const a of [-0.45, Math.PI / 4, 2.0]) {
        const r = 17 - k * 2.3;
        bulb([TX + Math.cos(a) * (r + 0.6), TY + Math.sin(a) * (r + 0.6), 13 + k * 2.4], k);
      }
    }
    // 柵
    for (let k = 0; k < 6; k++) {
      const y = 4 + k * 4.4;
      S.box(25, y, 3, 0.9, 0.9, 3, rail);
    }
    S.line([25, 4, 5], [25, 26, 5], rail);
    // 昇っていく赤い風船
    const u = f / N;
    const bx = 9 + Math.sin(ph * 2) * 2, by = 20 - Math.sin(ph * 2) * 2, bz = 8 + u * 34;
    for (let j = 0; j < 9; j++) S.dot([bx + Math.sin(j * 0.9 + ph * 4) * 0.8, by, bz - 5 - j], string);
    S.ell(bx, by, bz, 4, 4, 5, balloon);
    S.dot([bx - 0.5, by + 3, bz + 2.4], white, 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return night_funfair_iso;
},
function(){
const swing_axe_hall_iso = (() => {
  // 振り子斧の罠通路　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38.959, OY = 61.51, K = 0.694;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("#7a84a0"), stoneL = ramp("#9aa4be", 0.5), stoneD = ramp("#4a5070"), joint = ramp("#3a3f55"), shadow = ramp("#3a3f55", 0.4);
  const wood = ramp("#9c5a2c"), band = flat("#bcc5d8"), steel = ramp("#8d97b0", 0.6), steelD = ramp("#5d6580", 0.6), edge = ramp("#e9eef8", 0.35), gold = ramp("#ffc12e", 0.5);
  const fire = ramp("#ff7a22", 0.3), flame = ramp("#ffcb3d", 0.2), core = flat("#fff09a"), ice = flat("#bdeeff"), swoosh = flat("#8d97b0"), white = flat("#ffffff"), crack = flat("#2c2c42");

  function build(f, S) {
    const ph = f * TAU / N;
    const th = 0.6 * Math.sin(ph + 0.5);
    const OZ = 49;
    // 狭い石の足場
    S.box(0, 0, 4, 27, 10, 4, stone, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.hypot((x - Math.sin(th) * 20) / (10 - Math.abs(th) * 4), y / 6) < 1) return shadow;
        if ((x + 54) % 11 < 1 || Math.abs(y - (x > 0 ? 3 : -3)) < 0.5) return stoneD;
        if (Math.abs(y + x * 0.4 - 3) < 0.6 && x > -4 && x < 4) return crack;
        return stoneL;
      }
      const u = ny > 0.5 ? x : y;
      return Math.abs(z - 4) < 0.6 || (u + (z > 4 ? 0 : 6) + 60) % 12 < 1 ? joint : stone;
    });
    // 両端の石柱と梁
    for (const s of [-1, 1]) {
      S.box(s * 24, -5, 31, 4, 4, 23, stone, (x, y, z, nx, ny) => ((z + 40) % 8 < 1 || (nx + ny > 0.5 && Math.abs((ny > 0.5 ? x - s * 24 : y + 5) - (Math.floor(z / 8) % 2 ? 1.5 : -1.5)) < 0.5) ? joint : stone));
      // たいまつ
      S.box(s * 24, 1, 30, 1.6, 2, 3.5, wood);
      const h = 4.5 + ((Math.floor(f / 3) + (s > 0 ? 1 : 0)) % 3);
      S.cyl(s * 24, 2.4, 33.5, 33.5 + h * 1.3, 3, 0.5, fire);
      S.ell(s * 24, 2.8, 35.5, 2.2, 2.2, 2.6, flame);
      S.dot([s * 24 + 1, 5, 36], core, 2);
    }
    S.box(0, -5, 56.5, 30, 4.5, 3.5, stoneL, (x, y, z, nx, ny, nz) => (nz < 0.5 && (x + 60) % 10 < 1 ? joint : stoneL));
    S.ypr(-2, 1, circle(0, OZ + 1, 4.5, 4.5, 14), steel);
    // 振り子斧
    S.xf(Ry(-th), [0, 0, 0], [0, 3, OZ]);
    S.box(0, 0, -13, 1.6, 1.6, 13, wood, (x, y, z) => (((z + 60) % 7) < 1 ? gold : wood));
    for (let k = 0; k < 16; k++) {
      const a = -1 + k / 8, b = -1 + (k + 1) / 8;
      const outer = s => 27 + 11 * Math.sqrt(Math.max(0, 1 - s * s * 0.85));
      const inner = s => 23 + 4 * s * s;
      const quad = [[a * 15, -outer(a)], [b * 15, -outer(b)], [b * 15, -inner(b)], [a * 15, -inner(a)]];
      S.ypr(-1.8, 1.8, quad, steel, (x, y, z) => {
        const s = x / 15, gap = outer(s) + z;
        return gap < 2.4 ? edge : gap < 4.6 ? steel : steelD;
      });
    }
    S.ell(0, 1, -26, 3.6, 3, 3.6, gold);
    const g = ((f % 16) / 16) * 1.8 - 0.9;
    const tip = [g * 15, 2.5, -(26 + 11 * Math.sqrt(1 - g * g * 0.85))];
    if (f % 16 < 11) S.spark(tip, f % 16 > 3 && f % 16 < 8 ? 3 : 1, ice);
    S.xf(null);
    S.ell(0, 5, OZ, 2.2, 2.2, 2.2, gold);
    const v = Math.cos(ph + 0.5);
    if (Math.abs(v) > 0.6) {
      const dir = v > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const r = 30 + k * 4;
        for (let j = 0.3; j < 0.62; j += 0.025) {
          const q = th + dir * j;
          S.dot([Math.sin(q) * r, 3, OZ - Math.cos(q) * r], k === 1 ? white : swoosh);
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return swing_axe_hall_iso;
},
function(){
const tabletop_fountain_iso = (() => {
  // 卓上の石の噴水　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 52.278, K = 0.63;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#9c5a2c"), stone = ramp("#8d97b0"), stoneD = ramp("#5d6580"), stoneL = ramp("#bcc5d8", 0.55), sand = ramp("#d6c0a8", 0.45);
  const water = ramp("#2f9be0", 0.36), waterHi = flat("#8fd8f8"), white = flat("#ffffff"), foam = flat("#dff6ff"), pale = flat("#fff09a");
  const moss = ramp("#3a9a48"), mossL = flat("#b5e86c"), glow = flat("#ffcb3d"), glowD = flat("#cf8d1e"), roof = ramp("#5d6580"), bar = flat("#3b2a47");

  function build(f, S) {
    const ph = f * TAU / N;
    const bowl = (cx, cy, z, r, h) => {
      S.cyl(cx, cy, z - h, z, r * 0.72, r, stone, (x, y, zz) => (((Math.floor((x - y) / 4) + Math.floor(zz / 3)) % 3 + 3) % 3 === 0 ? stoneD : stone));
      S.cyl(cx, cy, z, z + 1.6, r + 0.6, r + 0.6, stoneL, (x, y, zz, nx, ny, nz) => {
        const d = Math.hypot(x - cx, y - cy);
        if (nz < 0.5 || d > r - 2.4) return stoneL;
        for (let k = 0; k < 2; k++) {
          const u = ((f + k * 12) % 24) / 24;
          if (Math.abs(d - (2 + u * (r - 4))) < 0.7) return waterHi;
        }
        return water;
      });
    };
    const fall = (x, y, z0, z1) => {
      for (let z = z0; z <= z1; z += 0.8) {
        for (let k = -1; k <= 1; k++) {
          const s = ((z + f * 2 + k * 5) % 8 + 8) % 8;
          S.dot([x + k, y - k, z], s < 3 ? white : s < 5 ? foam : waterHi, 2);
        }
      }
      for (let k = 0; k < 4; k++) {
        const u = ((f + k * 4) % 12) / 12, d = (k - 1.5) * (1 + u * 4);
        S.dot([x + d + 1, y - d + 1, z0 + Math.sin(u * Math.PI) * 3], white);
      }
    };
    S.box(0, 0, 1.5, 27, 27, 1.5, wood);
    // 下・中・上の鉢（奥へ段々に積む）
    bowl(3, 3, 9, 22, 6);
    S.cyl(-6, -6, 10, 20, 6, 5, stoneD);
    bowl(-6, -6, 23, 15, 4);
    fall(5, 4, 11, 23);
    S.cyl(-13, -13, 24, 33, 4.5, 4, stoneD);
    bowl(-12, -12, 36, 11, 3.5);
    fall(-3, -5, 25, 36);
    // 頂の小石と湧き水
    S.ell(-15, -15, 40, 5, 5, 3.6, stoneL);
    const jet = Math.sin(ph * 4);
    S.cyl(-15, -15, 42, 47 + jet, 1.6, 1.2, water);
    S.ell(-15, -15, 47.5 + jet, 2.6, 2.6, 1.6, ramp("#8fd8f8", 0.3));
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 6) % 24) / 24, s = k % 2 ? 1 : -1;
      S.dot([-15 + s * u * 6, -15 - s * u * 6, 47 + Math.sin(u * Math.PI) * 4 - u * 5], u < 0.5 ? white : foam);
    }
    // 苔と小石
    const tuft = (x, y, z, r) => {
      S.ell(x, y, z, r, r, r * 0.55, moss);
      for (let k = 0; k < 4; k++) S.dot([x + (k - 1.5) * r * 0.45, y + ((k % 2) - 0.3) * r * 0.5, z + r * 0.6], mossL);
    };
    tuft(-18, 20, 4.5, 6);
    tuft(21, -18, 4.5, 4.5);
    tuft(-19, -1, 24, 3.5);
    tuft(-4, -21, 37, 3);
    S.ell(20, 21, 4.5, 4, 3.6, 2.6, sand);
    S.ell(12, 24, 4, 3, 3, 2, stoneL);
    S.ell(24, 13, 4.5, 2.8, 3, 2.4, stone);
    // 小さな灯り
    S.box(19, -6, 12, 2, 2, 7, stoneD);
    S.box(19, -6, 22.5, 4, 4, 3.5, bar, (x, y, z, nx, ny, nz) => {
      const u = ny > 0.5 ? x - 19 : y + 6;
      if (nz > 0.5 || Math.abs(u) > 2.6 || Math.abs(z - 22.5) > 2.4) return bar;
      return Math.abs(u) < 0.5 ? bar : Math.abs(u) < 1.8 && f % 16 < 10 ? pale : f % 16 < 10 ? glow : glowD;
    });
    S.cyl(19, -6, 26, 31, 7, 0.8, roof);
    if (f % 16 < 10) for (const s of [-1, 1]) {
      S.fx([19 + s * 7, -6 - s * 7, 22], [19 + s * 8.5, -6 - s * 8.5, 22], glow);
      S.fx([19 + s * 6.5, -6 - s * 6.5, 18], [19 + s * 7.5, -6 - s * 7.5, 17], glowD);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tabletop_fountain_iso;
},
function(){
const lap_steel_iso = (() => {
  // 膝置きのスチールギター　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41.121, OY = 54.198, K = 0.747;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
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
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#ff922e", 0.45), bodyD = ramp("#c2401c"), edgeR = ramp("#8e1a30"), wood = ramp("#9c5a2c"), woodL = ramp("#c88a48", 0.5), side = ramp("#71391f");
  const fret = ramp("#463c5c"), fretL = flat("#8d97b0"), mark = flat("#fffaf0"), chrome = ramp("#bcc5d8", 0.55), gold = ramp("#ffc12e", 0.5);
  const string = flat("#e9eef8"), stringD = flat("#8d97b0"), white = flat("#ffffff"), skin = ramp("#eea880", 0.36);
  const wave = flat("#ff922e"), waveL = flat("#ffcb3d"), wave2 = flat("#2f86d6"), wave2L = flat("#5cc0f0"), noteP = ramp("#a060d8"), noteG = ramp("#6cc652");

  function build(f, S) {
    const ph = f * TAU / N;
    const bar = Math.sin(ph) * 9;
    const Z = 16;
    const top = (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > Z - 1.5 ? mark : side;
      const d = Math.hypot((x - 16) / 14, y / 12);
      return d < 0.5 ? body : d < 0.78 ? body : d < 1 ? bodyD : edgeR;
    };
    // 胴
    S.zpr(9, Z, [[1, -8], [8, -10], [8, 10], [1, 8]], edgeR, top);
    S.zpr(9, Z, [[8, -10], [17, -14], [26, -11], [30, -2], [30, 2], [26, 11], [17, 14], [8, 10]], edgeR, top);
    // 細い棹と指板
    S.zpr(9, Z, [[-19, -7], [1, -8], [1, 8], [-19, 7]], side, (x, y, z, nx, ny, nz) => (nz > 0.5 ? woodL : side));
    S.box(-6, 0, Z + 0.5, 14, 5.6, 0.5, fret, (x, y, z) => {
      if ((x + 40) % 4.5 < 1) return fretL;
      return Math.hypot((x + 4.2) % 9, y) < 1.3 && x > -8 ? mark : fret;
    });
    // 糸巻き側の頭
    S.zpr(9, Z, [[-30, -9], [-25, -10], [-19, -7], [-19, 7], [-25, 10], [-30, 9]], side, (x, y, z, nx, ny, nz) => (nz > 0.5 ? wood : side));
    for (const x of [-27.5, -22.5]) {
      for (const y of [-12, 12]) {
        S.box(x, y * 0.86, Z - 3, 0.9, 2, 0.9, chrome);
        S.ell(x, y, Z - 3, 2.2, 1.8, 2.2, chrome);
      }
    }
    // ピックアップと駒、つまみ
    S.box(13, 0, Z + 1, 2.8, 8.5, 1, chrome, (x) => (x < 12.5 ? mark : chrome));
    S.box(21, 0, Z + 1.2, 1.6, 7.5, 1.2, gold);
    S.cyl(19, 10, Z, Z + 3, 2.4, 2, gold);
    S.cyl(25, 6, Z, Z + 3, 2.2, 1.8, gold);
    // 震える弦
    for (let s = 0; s < 4; s++) {
      const y = -4.5 + s * 3;
      const P = [];
      for (let x = -25; x <= 21; x += 2) {
        const amp = x > bar + 2 && x < 20 ? Math.sin((x - bar - 2) / (18 - bar) * Math.PI) : 0;
        P.push([x, y + amp * Math.sin(f * Math.PI / 2 + s * 1.7) * 1.3, Z + 2]);
      }
      for (let k = 0; k + 1 < P.length; k++) S.fx(P[k], P[k + 1], s % 2 ? stringD : string);
    }
    // すべる銀の棒と指
    S.ypr(-8, 8, circle(bar, Z + 4.6, 2.4, 2.4, 14), chrome);
    S.dot([bar - 0.5, 7, Z + 7.6], white, 2);
    S.chain([[bar, -3, Z + 8], [bar + 1, -7, Z + 12], [bar + 3, -12, Z + 14]], 2.2, 2.8, skin, undefined, 1);
    S.chain([[bar + 3, 4, Z + 7], [bar + 4, -2, Z + 12], [bar + 4, -10, Z + 14]], 2, 2.6, skin, undefined, 1);
    S.ell(bar + 4, -13, Z + 14, 5.5, 5, 3.6, skin);
    // 揺れる音の帯
    for (let k = 0; k < 2; k++) {
      for (let x = -28; x <= 28; x++) {
        if (!k && Math.abs(x - bar - 4) < 10) continue;
        const env = Math.sin((x + 28) / 56 * Math.PI);
        const z = (k ? 1 : 30) + Math.sin(x * 0.45 - ph * 4 * (k ? -1 : 1)) * 3.5 * env;
        const y = k ? 20 : -15;
        S.fx([x, y, z], [x + 1, y, z], k ? wave2L : waveL);
        S.fx([x, y, z - 1.2], [x + 1, y, z - 1.2], k ? wave2 : wave);
      }
    }
    // 音符
    const note = (x, y, z, m) => {
      S.ell(x, y, z, 2.4, 2, 1.8, m);
      S.line([x + 1.6, y, z], [x + 1.6, y, z + 8], m);
      S.line([x + 1.6, y, z + 8], [x + 4, y - 1, z + 6], m);
      S.line([x + 4, y - 1, z + 6], [x + 4, y - 1, z + 4], m);
    };
    note(-26, -15, 32 + Math.sin(ph * 2) * 2, noteP);
    note(24, 20, 6 - Math.sin(ph * 2) * 1.2, noteG);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lap_steel_iso;
}
]);
