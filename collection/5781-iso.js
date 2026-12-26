window.pixelBatch("5781-iso",[
function(){
const bunyip_iso = (() => {
  // 沼の主バニップ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41.2, OY = 52.4, K = 0.8;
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

  const fur = ramp("#8f5a2e"), furD = ramp("#6a3c20"), furL = ramp("#b07c44"), muzzle = ramp("#c8955c");
  const pond = ramp("#2e8a48", 0.45), pondD = ramp("#1f6a3c", 0.45), pondHi = flat("#8fdc6c"), mouth = ramp("#8e1a30"), tongue = flat("#ec4a52");
  const tusk = ramp("#fffaf0", 0.34), eye = ramp("#ffcb3d", 0.4), dark = flat("#251728"), white = flat("#ffffff"), pink = ramp("#f57fa8");
  const reed = ramp("#4caa4a"), cat = ramp("#9c5a2c"), wave = flat("#bdeeff");

  function build(f, S) {
    const ph = f * TAU / N;
    const roar = Math.max(0, Math.sin(ph * 2 - 0.5));
    const bob = Math.sin(ph * 2) * 1.6;
    S.zpr(0, 4, circle(0, 0, 29, 29, 24), pondD, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return pondD;
      const d = Math.hypot(x, y), u = (f % 24) / 24;
      return Math.abs(d - (19 + u * 9)) < 0.9 || Math.abs(d - (19 + ((u + 0.5) % 1) * 9)) < 0.9 ? pondHi : d < 18 ? pondD : pond;
    });
    for (const [x, y, h] of [[-23, 5, 17], [-24, -2, 12], [6, -24, 22]]) {
      const sw = Math.sin(ph * 2 + x) * 1.5;
      S.line([x, y, 4], [x + sw, y, 4 + h], reed, 2);
      S.cyl(x + sw, y, 4 + h - 2, 4 + h + 6, 1.8, 1.8, cat);
    }
    const b = bob;
    const pat = (x, y, z) => {
      const h = ((Math.floor(x * 0.9 + 40) * 7 + Math.floor((z - b) * 0.6) * 13 + Math.floor(y * 0.8 + 40) * 5) % 11 + 11) % 11;
      return h === 0 ? furL : h === 1 ? furD : fur;
    };
    S.ell(0, -1, 14 + b, 16.5, 14, 15, fur, pat);
    S.ell(0, 1, 26 + b, 14, 12.5, 12.5, fur, pat);
    // 毛の房
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * (0.1 + k / 10);
      S.ell(Math.cos(a) * 13.5, -1 + (k % 2), 26 + b + Math.sin(a) * 12, 2.6, 2.6, 2.6, k % 2 ? fur : furD);
    }
    for (const s of [-1, 1]) {
      S.chain([[s * 10, 2, 33 + b], [s * 15, 2, 41 + b]], 3.6, 1.2, fur, undefined, 1.4);
      S.ell(s * 11.5, 5, 35.5 + b, 1.6, 1.2, 2.2, pink);
      // 目と眉
      S.ell(s * 5.6, 11.6, 31 + b, 3.4, 2.4, 3.4, eye);
      S.box(s * 5.6, 14.2, 31 + b, 0.9, 0.6, 2, dark);
      S.dot([s * 5.6 - 0.8, 15.4, 32.5 + b], white);
      S.chain([[s * 10, 11.5, 36.5 + b], [s * 2.5, 14, 33.8 + b - roar]], 1.5, 1.2, furD, undefined, 1);
    }
    // 鼻づらと口
    const open = 1.5 + roar * 6;
    S.ell(0, 11.5, 24 + b, 9, 6, 4.6, muzzle);
    S.ell(0, 17.2, 26.6 + b, 3.2, 2, 2, dark);
    S.ell(0, 12, 18.5 + b - open * 0.4, 7.5, 5, 1 + open * 0.75, mouth);
    if (open > 4) S.ell(0, 15.5, 18 + b - open * 0.7, 4, 2.6, 1.4, tongue);
    S.ell(0, 11, 16 + b - open, 8, 5.5, 2.6, muzzle);
    for (const s of [-1, 1]) {
      S.chain([[s * 5.6, 16, 21.5 + b], [s * 5, 17.5, 15.5 + b]], 1.7, 0.6, tusk, undefined, 0.8);
      S.box(s * 1.8, 16.8, 20.5 + b, 0.9, 0.7, 1.4, tusk);
    }
    // ひれ足
    const lift = roar * 5;
    for (const s of [-1, 1]) {
      S.chain([[s * 13, 6, 17 + b], [s * 19, 10, 9 + lift]], 3.8, 3.4, furD);
      S.ell(s * 20.5, 12, 7 + lift, 6, 5.5, 2.4, fur);
      for (let k = -1; k <= 1; k++) S.line([s * 21 + k * 3, 14, 9 + lift], [s * 22 + k * 3.6, 18, 7.5 + lift], furD);
    }
    // 吠え声
    if (roar > 0.5) {
      const o = S.proj(0, 14, 24);
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        for (let d = -4; d <= 4; d++) S.px(o[0] + s * (27 + k * 4) * K - s * Math.round(d * d / 5), o[1] - 4 + d, k ? wave : white);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bunyip_iso;
},
function(){
const portrait_artist_iso = (() => {
  // 街角の似顔絵描き　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41.478, OY = 61.188, K = 0.986;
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

  const wood = ramp("#c4813f"), woodD = ramp("#8f5230"), paper = ramp("#fffaf0", 0.22), metal = ramp("#8d97b0");
  const red = ramp("#d02432"), shirt = ramp("#3a9a48"), pants = ramp("#2453a8"), skin = ramp("#eaa078", 0.4), hair = ramp("#71391f"), shoe = ramp("#6a3a22");
  const ink = flat("#2f2a3e"), hairI = flat("#9c5a2c"), lip = flat("#d02432"), blue = flat("#2453a8"), blush = flat("#f57fa8");
  const gold = flat("#ffcb3d"), white = flat("#ffffff");

  const strokes = [];
  const arc = (cx, cz, rx, rz, a0, a1, c) => {
    for (let a = a0; a <= a1; a += 0.09) strokes.push([cx + Math.cos(a) * rx, cz - Math.sin(a) * rz, c]);
  };
  arc(0, 27, 8, 9, 0, TAU, ink);
  arc(0, 29, 9, 9, Math.PI, TAU, hairI);
  arc(0, 30, 7, 6, Math.PI, TAU, hairI);
  arc(-3.5, 28, 1.6, 1.4, Math.PI, TAU, ink);
  arc(3.5, 28, 1.6, 1.4, Math.PI, TAU, ink);
  arc(0, 25, 4.5, 4, 0.25, Math.PI - 0.25, lip);
  arc(0, 25, 4.5, 1, 0.3, Math.PI - 0.3, lip);
  arc(0, 13, 10, 4, Math.PI * 1.1, Math.PI * 1.9, blue);

  function build(f, S) {
    const ph = f * TAU / N;
    const BX = 11, BY = -6;
    // 画架と画板
    S.line([BX - 10, BY - 1, 26], [BX - 12, BY + 3, 0], woodD, 2);
    S.line([BX + 10, BY - 1, 26], [BX + 12, BY + 3, 0], woodD, 2);
    S.line([BX, BY - 2, 34], [BX, BY - 13, 0], woodD, 2);
    S.box(BX, BY, 27, 14, 1.5, 17, wood);
    S.box(BX, BY + 1.8, 27.5, 12, 0.5, 15, paper);
    S.box(BX, BY + 2.4, 43.5, 3, 1, 2, metal);
    S.box(BX, BY + 2.5, 10.5, 15, 2.5, 1, woodD);
    const t = (f + 36) % N;
    const count = Math.min(strokes.length, Math.floor(strokes.length * t / 30));
    for (let k = 0; k < count; k++) S.dot([BX + strokes[k][0], BY + 2.6, strokes[k][1]], strokes[k][2]);
    if (t >= 30) {
      for (const x of [-6, -5, 5, 6]) S.dot([BX + x, BY + 2.6, 24], blush);
      S.spark([BX + 13, BY + 2, 42], t % 6 < 3 ? 3 : 2, gold);
      S.spark([BX - 11, BY + 4, 16], t % 6 < 3 ? 1 : 2, gold);
    }
    // 折り椅子と描き手
    const AX = -14, AY = 7;
    for (const y of [AY - 4, AY + 4]) {
      S.line([AX - 7, y, 0], [AX + 4, y, 12], metal, 2);
      S.line([AX + 4, y, 0], [AX - 7, y, 12], metal, 2);
    }
    S.box(AX - 2, AY, 13, 7, 6, 1.5, red);
    for (const s of [-1, 1]) {
      const y = AY + s * 3.4;
      S.chain([[AX - 2, y, 16], [AX + 8, y, 16]], 3, 2.8, pants);
      S.chain([[AX + 8, y, 16], [AX + 9, y, 4]], 2.8, 2.3, pants);
      S.ell(AX + 10.5, y, 2, 4, 2.6, 2, shoe);
    }
    S.ell(AX - 2, AY, 23, 5.5, 6.2, 9, shirt);
    const nod = f % 16 < 8 ? 0 : 1;
    const hz = 38 - nod;
    S.ell(AX - 1, AY, hz, 7, 7, 7, skin);
    S.ell(AX - 3.2, AY - 0.8, hz + 0.8, 6.8, 7, 7, hair);
    S.ell(AX - 1.5, AY, hz + 6.2, 8.6, 8.6, 3, red);
    S.box(AX - 1.5, AY, hz + 9.8, 0.8, 0.8, 1, red);
    for (const y of [AY - 1.5, AY + 3.5]) S.dot([AX + 6.4, y, hz + 0.5], ink, 2);
    S.dot([AX + 6.4, AY + 1.5, hz - 3.5], lip, 2);
    S.ell(AX + 2, AY, 30, 3.2, 3.2, 1.8, red);
    // 描く腕
    const hx = t < 30 ? BX - 9 + Math.sin(f * 1.9) * 2.5 : -7;
    const hh = t < 30 ? 28 + Math.cos(f * 1.3) * 4 : 21;
    const hy = BY + 7;
    S.chain([[AX, AY - 5, 28], [AX + 7, AY - 6, 22], [hx - 1, hy, hh - 1]], 2.6, 2, shirt);
    S.ell(hx, hy, hh, 2.4, 2.4, 2.4, skin);
    S.line([hx + 1, hy - 1, hh], [hx + 5, hy - 5, hh + 3], [ink[0], gold[2], gold[2]], 2);
    // 手前の腕は膝の上
    S.chain([[AX, AY + 6, 28], [AX + 1, AY + 7.5, 22], [AX + 7, AY + 5, 19]], 2.6, 2, shirt);
    S.ell(AX + 8, AY + 4.5, 19, 2.4, 2.4, 2.2, skin);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return portrait_artist_iso;
},
function(){
const natural_sponge_iso = (() => {
  // 天然の海綿　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39.642, OY = 55.389, K = 0.716;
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

  const body = ramp("#ffc12e", 0.46), bodyHi = ramp("#ffd860", 0.42), bodyD = ramp("#e09a1e", 0.5);
  const rim = ramp("#ffe27a", 0.4), hole = ramp("#a8621a", 0.5), deep = flat("#5a2a16");
  const water = ramp("#3aa8ee", 0.4), drop = flat("#5cc0f0"), dropD = flat("#2f86d6"), white = flat("#ffffff"), hi = flat("#bdeeff"), arrow = flat("#8d97b0");

  const lumps = [[0, 0, 0, 17, 16, 14], [-12, 5, -2, 9, 9, 8], [12, -4, 2, 10, 9, 9], [-6, -9, 7, 9, 9, 8], [6, -8, 9, 8, 8, 7], [10, 9, -5, 10, 9, 8], [-8, 9, -5, 10, 9, 7], [1, 7, 8, 9, 9, 7], [-2, 8, -8, 10, 9, 6], [14, 4, -2, 7, 7, 7]];
  const holes = [];
  // 表面に沿って穴を散らす
  for (let k = 0; k < 30; k++) {
    const a = k * 2.39996, v = 0.95 - (k % 15) / 11;
    const h = Math.sqrt(Math.max(0, 1 - v * v));
    holes.push([Math.cos(a) * h * 17 + 2, Math.sin(a) * h * 16 + 2, v * 14 + (k % 3), k % 5 === 0 ? 4 : k % 3 === 0 ? 2.8 : 2]);
  }
  const inLump = (x, y, z) => lumps.some(l => ((x - l[0]) / l[3]) ** 2 + ((y - l[1]) / l[4]) ** 2 + ((z - l[2]) / l[5]) ** 2 < 0.8);
  for (const h of holes) {
    // 視線方向に押し出して表面に乗せる
    for (let i = 0; i < 40 && inLump(h[0], h[1], h[2]); i++) { h[0] += 0.4; h[1] += 0.4; h[2] += 0.4; }
  }

  function build(f, S) {
    const t = f % N;
    let sx = 1, sz = 1, sq = 0;
    if (t < 22) { const u = t / 22; sx = sz = 0.9 + 0.12 * u; }
    else if (t < 28) sx = sz = 1.02;
    else if (t < 40) { sq = Math.sin((t - 28) / 12 * Math.PI); sx = 1.02 - 0.2 * sq - 0.12 * (t - 28) / 12; sz = 1.02 + 0.04 * sq - 0.12 * (t - 28) / 12; }
    else sx = sz = 0.9;
    const CZ = 27;
    const pat = (x, y, z) => {
      const u = x / sx, v = y / sx, w = (z - CZ) / sz;
      for (const h of holes) {
        const d = Math.hypot(u - h[0], v - h[1], w - h[2]);
        if (d < h[3] * 0.6) return d < h[3] * 0.35 ? deep : hole;
        if (d < h[3]) return w - h[2] > 0 ? hole : rim;
      }
      const n = ((Math.floor(u * 0.9 + 40) * 73 + Math.floor(w * 0.9 + 40) * 151 + Math.floor(v * 0.9 + 40) * 13) % 17 + 17) % 17;
      return n === 0 ? bodyD : n === 1 ? bodyHi : body;
    };
    for (const l of lumps) S.ell(l[0] * sx, l[1] * sx, CZ + l[2] * sz, l[3] * sx, l[4] * sx, l[5] * sz, body, pat);
    const wet = t >= 36 ? Math.min(1, (t - 36) / 6) : t < 14 ? 1 - t / 14 : 0.05;
    S.zpr(0, 1.5, circle(3, 3, 7 + wet * 17, 7 + wet * 17, 20), water);
    const bead = (x, y, z, big) => {
      S.ell(x, y, z, big ? 2.2 : 1.6, big ? 2.2 : 1.6, big ? 2.4 : 1.8, water);
      S.dot([x, y, z + (big ? 3.6 : 2.6)], drop);
      S.dot([x - 0.6, y + 1.6, z + 0.6], white);
    };
    if (t < 20) {
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 7) % 20) / 20;
        bead(-13 + k * 11, -4 + k * 3, 52 - u * 8, false);
      }
    }
    if (t >= 30) {
      const list = [[-12, 14, 0, true], [4, 17, 3, true], [17, 6, 1, true], [-4, 18, 6, false], [13, 12, 7, false]];
      for (const d of list) {
        const u = t - 30 - d[2];
        if (u >= 0 && u < 9) bead(d[0], d[1], Math.max(2.5, 16 - u * u * 0.18 - u * 0.3), d[3]);
      }
    }
    if (sq > 0.5) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) S.fx([s * 21, -s * 21, 18 + k * 9], [s * 24, -s * 24, 19 + k * 9], arrow);
    if (t >= 16 && t < 30) { S.spark([-20, 8, 40], t % 4 < 2 ? 3 : 2, hi, drop); S.spark([12, -20, 44], 1, hi); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return natural_sponge_iso;
},
function(){
const tunnel_borer_iso = (() => {
  // トンネル掘進シールド機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 44.25, OY = 52.75, K = 0.708;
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

  const hull = ramp("#ff922e"), hullD = ramp("#c2551c"), metal = ramp("#8d97b0"), steel = ramp("#bcc5d8"), dark = ramp("#463c5c");
  const tooth = ramp("#ffcb3d", 0.45), black = flat("#251728"), glass = flat("#2f86d6"), glassHi = flat("#bdeeff"), red = ramp("#d02432");
  const rock = ramp("#9c5a2c"), grey = ramp("#8d97b0"), lampOn = flat("#fff09a"), lampOff = ramp("#8a5412"), hz = flat("#ffcb3d"), lite = flat("#ffffff");

  function build(f, S) {
    const ph = f * TAU / N;
    const sh = f % 4 < 2 ? 0 : 0.8;
    // 履帯
    for (const s of [-1, 1]) {
      S.box(s * 10, -7, 4.5, 4, 19, 4.5, dark, (x, y, z, nx, ny, nz) => {
        if (nx > 0.5) {
          const q = ((y + 26 - f * 0.5) % 7.6 + 7.6) % 7.6;
          return Math.hypot(q - 3.8, z - 4.5) < 2.6 ? metal : dark;
        }
        return ((y + 26 + (f % 3)) % 3) < 1 ? metal : dark;
      });
    }
    const CZ = 22 + sh;
    S.ypr(-25, 10, circle(0, CZ, 16, 16, 22), hull, (x, y, z, nx, ny, nz) => {
      if (Math.abs(y + 15) < 0.8 || Math.abs(y + 2) < 0.8) return hullD;
      if (nx > 0.3) {
        if (y > -12 && y < -4 && z > CZ - 2 && z < CZ + 7) return y > -11 && y < -5 && z > CZ - 1 && z < CZ + 6 ? (y + z > CZ - 3 ? glassHi : glass) : metal;
        if (z > CZ - 9 && z < CZ - 5) return ((Math.floor((y + z + 60) / 3)) % 2) ? hz : black;
      }
      return hull;
    });
    S.ypr(-29, -25, circle(0, CZ, 13, 13, 18), metal);
    // 灯
    for (const [x, y, k] of [[0, -19, 0], [0, -5, 1]]) {
      const on = Math.floor(f / 6) % 2 === k;
      S.cyl(x, y, CZ + 14, CZ + 18, 3.5, 3.5, metal);
      S.ell(x, y, CZ + 19.5, 3, 3, 3, on ? lampOn : lampOff);
      if (on) S.spark([x, y, CZ + 25], 2, lampOn, hz);
    }
    // 回転するカッター円盤
    S.ypr(10, 13, circle(0, CZ, 17, 17, 22), dark);
    S.ypr(13, 17, circle(0, CZ, 20, 20, 24), metal, (x, y, z, nx, ny) => {
      if (ny < 0.5) return metal;
      const dz = z - CZ, r = Math.hypot(x, dz);
      if (r > 17.5) return metal;
      const a = ((Math.atan2(dz, x) - ph * 2) % (TAU / 6) + TAU / 6) % (TAU / 6);
      if (Math.abs(a - TAU / 12) * r < 2.6 && r > 7) return black;
      return steel;
    });
    for (let k = 0; k < 6; k++) {
      const a = ph * 2 + k * TAU / 6;
      for (const r of [8, 13]) S.box(Math.cos(a) * r, 18, CZ + Math.sin(a) * r, 1.6, 1.4, 1.6, tooth);
    }
    for (let k = 0; k < 12; k++) {
      const a = ph + k * TAU / 12;
      S.ell(Math.cos(a) * 19, 17.5, CZ + Math.sin(a) * 19, 1.4, 1.4, 1.4, steel);
    }
    S.ypr(17, 20, circle(0, CZ, 5, 5, 14), metal);
    S.ell(0, 20.5, CZ, 2.6, 2, 2.6, red);
    // 飛び散る岩片と瓦礫
    for (let k = 0; k < 9; k++) {
      const u = ((f + k * 5) % 16) / 16;
      const x = -16 + (k * 13) % 34 + (k % 3 - 1) * u * 6, y = 21 + u * 9;
      const z = 8 + (k * 11) % 24 + Math.sin(u * Math.PI) * 7 - u * 10;
      if (u > 0.05 && z > 1) {
        const r = k % 3 === 0 ? 1.8 : 1.2;
        S.box(x, y, z, r, r, r, k % 2 ? rock : grey);
      }
    }
    for (let k = 0; k < 7; k++) S.ell(-18 + k * 6, 23 + (k % 2) * 3, 1.8, 3.4, 3, 2.2, k % 2 ? rock : grey);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tunnel_borer_iso;
},
function(){
const beach_huts_iso = (() => {
  // 色とりどりの浜小屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 50.271, K = 0.708;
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

  const sand = ramp("#e8cfa0", 0.4), sandD = flat("#c8a878"), white = ramp("#fffaf0", 0.3), cream = ramp("#e4d4b8", 0.36);
  const walls = [ramp("#d02432"), ramp("#ffbe28", 0.45), ramp("#2453a8")], roofs = [ramp("#ec3d3c"), ramp("#ffd23c", 0.45), ramp("#2f86d6")], roofD = [ramp("#a3162a"), ramp("#cf8d1e"), ramp("#1b3a8a")];
  const door = ramp("#c4813f"), doorD = ramp("#71391f"), inside = flat("#3a1c2c"), glass = flat("#bdeeff"), pole = ramp("#bcc5d8"), knob = flat("#ffcb3d");
  const shell = ramp("#f57fa8"), star = ramp("#ff922e"), towel = flat("#f57fa8");

  function build(f, S) {
    const ph = f * TAU / N;
    S.box(0, 0, 1.5, 33, 15, 1.5, sand, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.floor(x * 2 + 80) * 7 + Math.floor(y * 2 + 80) * 3) % 23) === 0 ? sandD : sand));
    for (let idx = 0; idx < 3; idx++) {
      const cx = -20 + idx * 20, H = idx === 1 ? 24 : 21, y1 = 6;
      // 縞の壁
      S.box(cx, -2, 3 + H / 2, 8.5, 8, H / 2, walls[idx], (x, y, z, nx, ny) => {
        const u = ny > 0.5 ? x - cx + 8.5 : y + 10;
        return Math.floor(u / 3.4) % 2 ? (nx > 0.5 ? cream : white) : walls[idx];
      });
      const top = 3 + H;
      // 三角屋根
      S.ypr(-12, 8.5, [[cx - 10.5, top], [cx + 10.5, top], [cx, top + 10]], roofs[idx], (x, y, z, nx, ny) => {
        if (ny > 0.5) {
          if (z < top + 1.8 || Math.abs(x - cx) > (top + 10 - z) * 1.05 - 1.8) return white;
          return Math.hypot(x - cx, z - top - 4) < 2 ? white : roofs[idx];
        }
        return ((z + 40) % 3.2) < 1 ? roofD[idx] : roofs[idx];
      });
      // 旗
      S.line([cx, 6, top + 9], [cx, 6, top + 22], pole);
      for (let k = 0; k < 10; k++) {
        const w = Math.sin(ph * 4 - k * 0.7 + idx) * (k / 6);
        const h = 6 - Math.floor(k / 2.4);
        for (let j = 0; j < h; j++) S.dot([cx + k + 0.5, 6, top + 21 - j - k * 0.25 + w], k % 4 < 2 ? roofs[idx][2] : roofD[idx][2]);
      }
      // 開閉する扉
      const t = (f + 48 - idx * 12) % N;
      const open = t > 6 && t < 30 ? Math.min(1, (t - 6) / 5, (30 - t) / 5) : 0;
      S.box(cx, y1 + 0.2, 3 + 7.5, 5, 0.4, 7.5, inside, (x, y, z) => (open > 0.5 && z < 9 && Math.abs(x - cx) < 2.5 ? towel : inside));
      const a = open * 1.9;
      S.xf(Rz(a), [-4.6, 0, 0], [cx - 4.6, y1 + 1.2, 0]);
      S.box(0, 0, 3 + 7.2, 4.6, 0.8, 7.2, door, (x, y, z) => {
        if (Math.abs(x) < 2.6 && z > 11 && z < 15.5) return glass;
        if (Math.abs(x - 3) < 1 && Math.abs(z - 9) < 1) return knob;
        return Math.abs(x) > 3.6 ? doorD : door;
      });
      S.xf(null);
      S.box(cx, y1 + 2, 3.5, 7, 2, 1, door);
    }
    S.ell(-11, 12.5, 4.5, 3, 2.4, 2, shell);
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5;
      S.chain([[12, 12, 4], [12 + Math.cos(a) * 3.6, 12 + Math.sin(a) * 3.6, 3.6]], 1.6, 0.8, star, undefined, 0.8);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return beach_huts_iso;
},
function(){
const leech_jar_iso = (() => {
  // 医療用ヒルの白磁壺　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 35.526, OY = 65.053, K = 0.895;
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

  const china = ramp("#e6e9f6", 0.4), blue = ramp("#2453a8"), blueL = ramp("#2f86d6"), goldC = flat("#ffcb3d");
  const mouthC = flat("#251728"), leech = ramp("#2c7040", 0.6), leechD = ramp("#17402f", 0.5), belly = flat("#cf8d1e"), lip = ramp("#f57fa8");
  const red = flat("#6e0f1e"), white = flat("#ffffff"), hi = flat("#bdeeff"), hole = flat("#3a3f55"), knobC = ramp("#2f86d6");

  function build(f, S) {
    const ph = f * TAU / N;
    const lift = 2 + Math.sin(ph) * 1.2;
    S.cyl(0, 0, 0, 4, 14, 13, china, (x, y, z) => (z < 1.5 ? blue : china));
    S.ell(0, 0, 18, 21, 21, 16, china, (x, y, z) => {
      if (Math.abs(z - 27) < 0.9 || Math.abs(z - 8) < 0.9) return blue;
      if (Math.abs(z - 24.6) < 0.6) return blueL;
      // 正面の花紋（画面手前の面に貼る）
      const u = (x - y) * 0.7071, w = z - 17;
      if ((x + y) > 6) {
        const r = Math.hypot(u, w), a = Math.atan2(w, u);
        if (r < 2) return goldC;
        if (r < 6.8 && Math.cos(a * 6) > 0.1) return blueL;
        if (Math.abs(w - Math.sin((Math.abs(u) - 7) * 0.7) * 2) < 0.9 && Math.abs(u) > 8 && Math.abs(u) < 15) return blue;
        if (Math.hypot(Math.abs(u) - 13, w - 4) < 1.6) return blue;
      }
      return china;
    });
    S.cyl(0, 0, 31, 37, 13, 14, china, (x, y, z) => (Math.abs(z - 34) < 0.7 ? blueL : china));
    S.cyl(0, 0, 37, 39, 15.5, 15.5, china, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const r = Math.hypot(x, y); return r < 12 ? mouthC : china; }
      return china;
    });
    // 浮いたふた（右上がりに傾く）
    S.xf(Ry(-0.3), [-13, 0, 0], [-17, -5, 40 + lift]);
    S.cyl(0, 0, 0, 3, 14.5, 14, china, (x, y, z) => (z < 1.5 ? blue : china));
    S.ell(0, 0, 3, 11, 11, 6, china, (x, y, z) => {
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + 0.5;
        if (Math.hypot(x - Math.cos(a) * 6.2, y - Math.sin(a) * 6.2) < 1.6 && z > 3) return hole;
      }
      return china;
    });
    S.ell(0, 0, 10, 3.2, 3.2, 2.8, knobC);
    S.xf(null);
    // 首を伸ばすヒル
    const reach = (Math.sin(ph - 1) + 1) / 2;
    const tip = [13 + reach * 6, -10 - reach * 5, 53 + Math.sin(ph * 2) * 3 - reach * 1.5];
    const pts = [];
    for (let k = 0; k <= 20; k++) {
      const u = k / 20, v = 1 - u, w = Math.sin(u * 6 - ph * 3) * u * 1.3;
      pts.push([v * v * 4 + 2 * v * u * 14 + u * u * tip[0] + w, v * v * 2 + 2 * v * u * 2 + u * u * tip[1] + w, v * v * 36 + 2 * v * u * 50 + u * u * tip[2]]);
    }
    pts.forEach((p, k) => {
      S.ell(p[0], p[1], p[2], 4.2 - k * 0.04, 4.2 - k * 0.04, 4.2 - k * 0.04, k % 3 === 0 ? leechD : leech);
      if (k % 2 === 0) S.dot([p[0] + 2.6, p[1] + 2.6, p[2] - 1.6], belly);
    });
    const e = pts[20];
    S.ell(e[0], e[1], e[2], 4.6, 4.6, 4.2, leech);
    S.ell(e[0] + 2.6, e[1] + 2.6, e[2], 2.3, 2.3, 2.3, lip);
    S.dot([e[0] + 4.2, e[1] + 4.2, e[2]], red, 2);
    S.dot([e[0], e[1] + 3.2, e[2] + 3.6], white);
    if (f % 24 < 12) S.spark([-7, 19, 26], f % 24 < 6 ? 2 : 3, hi);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return leech_jar_iso;
},
function(){
const pity_counter_iso = (() => {
  // 召喚の天井しるし　12fps・60コマ（アイソメトリック立体）
  const size = 80, N = 60, OX = 39.57, OY = 60.228, K = 0.861;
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

  const gold = ramp("#ffbe28", 0.5), goldD = ramp("#cf8d1e"), dim = ramp("#7a84a0"), gem = ramp("#2f86d6");
  const hues = [ramp("#ec3d3c", 0.4), ramp("#ff922e", 0.4), ramp("#ffcb3d", 0.4), ramp("#6cc652", 0.4), ramp("#2fa8e8", 0.4), ramp("#a060d8", 0.4)];
  const white = flat("#ffffff"), pale = flat("#fff09a"), ice = flat("#bdeeff");

  function build(f, S) {
    const t = (f + 33) % N;
    const lit = Math.min(10, Math.floor(t / 4));
    const burst = t >= 42 ? t - 42 : -1;
    // 台座
    S.box(0, 0, 3, 16, 16, 3, goldD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? gold : Math.abs(z - 3) < 0.8 ? gold : goldD));
    S.box(0, 0, 8, 12, 12, 2, gold, (x, y, z, nx, ny) => {
      const u = ny > 0.5 ? x : y;
      return (nx > 0.5 || ny > 0.5) && Math.abs(u) < 2.5 && Math.abs(z - 8) < 1.6 ? gem : gold;
    });
    S.cyl(0, 0, 10, 15, 10, 7, gold);
    // 虹の宝珠
    const grow = burst >= 0 && burst < 9 ? Math.sin(burst / 9 * Math.PI) * 2.5 : 0;
    const r = 13 + grow, cz = 27;
    S.ell(0, 0, cz, r, r, r, gem, (x, y, z) => {
      const u = (x - y) * 0.7071, w = z - cz;
      const d = Math.hypot(u, w);
      if (Math.hypot(u + 5, w - 6) < 2.6) return white;
      const a = Math.atan2(-w, u) + d * 0.28 - f * TAU / 60 * 2;
      return hues[((Math.floor(a / TAU * 6) % 6) + 6) % 6];
    });
    S.cyl(0, 0, 14, 17, 7.5, 9, goldD);
    // 弧に並ぶ十個の星
    for (let k = 0; k < 10; k++) {
      const a = Math.PI * (0.89 + k * 1.22 / 9);
      const x = Math.cos(a) * 26, z = cz - Math.sin(a) * 26;
      const on = k < lit;
      const fresh = on && t - (k + 1) * 4 < 3;
      const R = fresh ? 6.2 : 5.2, m = on ? gold : dim;
      const p = [];
      for (let j = 0; j < 10; j++) {
        const b = Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? R * 0.5 : R;
        p.push([x + Math.cos(b) * q, z + Math.sin(b) * q]);
      }
      const inner = p.filter((v, j) => j % 2);
      const y = -1;
      S.ypr(y - 1.4, y + 1.4, inner, m);
      for (let j = 0; j < 10; j += 2) S.ypr(y - 1.4, y + 1.4, [p[(j + 9) % 10], p[j], p[(j + 1) % 10]], m);
      S.dot([x, y + 2, z], on ? white : dim[3], on ? 2 : 1);
    }
    if (burst >= 0) {
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12 + 0.13, d = 16 + burst * 0.65;
        const c = hues[k % 6];
        const at = q => [Math.cos(a) * q, 6, cz + Math.sin(a) * q * 0.9];
        if (burst < 8) S.fx(at(d - 3), at(d), c[3]);
        else if (cz + Math.sin(a) * d * 0.9 > 4) S.spark(at(d), burst < 13 ? 2 : 1, c[2], c[3]);
      }
    } else {
      S.spark([17, -12, 10], f % 20 < 10 ? 2 : 1, pale);
      S.spark([-12, 17, 10], f % 20 < 10 ? 1 : 2, ice);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pity_counter_iso;
},
function(){
const leather_holster_iso = (() => {
  // 刻印革のホルスター　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 36.71, OY = 69.613, K = 1.097;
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

  const leather = ramp("#a8622c"), leatherD = ramp("#71391f"), leatherL = ramp("#d09048"), belt = ramp("#6a3a22");
  const gold = ramp("#ffc12e", 0.5), silver = ramp("#bcc5d8", 0.55), steel = ramp("#8d97b0"), ivory = ramp("#e9eef8", 0.45);
  const stitch = flat("#fff09a"), stamp = flat("#4a2418"), petal = flat("#e8b06a"), hole = flat("#251728"), ice = flat("#bdeeff");

  function build(f, S) {
    const t = f % N;
    const open = t < 10 ? 0 : t < 16 ? (t - 10) / 6 : t < 38 ? 1 : t < 44 ? 1 - (t - 38) / 6 : 0;
    // 腰帯
    S.box(0, -3, 33, 27, 2.4, 6.5, belt, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if ((Math.abs(z - 38) < 0.6 || Math.abs(z - 28) < 0.6) && (x + 60) % 4 < 2) return stitch;
        if (x < -14 && Math.abs(z - 33) < 1.2 && (x + 60) % 5 < 2.2) return hole;
      }
      return nz > 0.5 ? leather : belt;
    });
    // バックル
    S.box(20, 0.6, 33, 6, 1.4, 9, gold, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x - 20) < 3 && Math.abs(z - 33) < 6 ? (Math.abs(z - 33) < 1 ? silver : leatherD) : gold));
    // 銀の握り
    S.ypr(-0.5, 5, [[-8, 31], [2, 31], [-6, 46], [-14, 43]], silver, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        const d = (x + 9) * 0.86 + (z - 40) * 0.5;
        if (Math.abs(d) < 2) return ((Math.floor(z) + Math.floor(x + 40)) % 3) ? ivory : steel;
      }
      return silver;
    });
    S.ypr(0, 4.5, [[-14, 43], [-6, 46], [-11, 50], [-18, 49]], steel);
    S.ell(-11.5, 5.5, 42, 2.2, 1.4, 2.2, gold);
    S.ypr(0.5, 3.5, [[2, 31], [7, 32], [9, 38], [5, 39]], steel);
    // 鞘（花模様の打ち出し）
    const flower = (x, z, cx, cz, r) => {
      const u = x - cx, w = z - cz, d = Math.hypot(u, w);
      if (d < 1.5) return gold;
      const lobe = r * (1.35 + 0.35 * Math.cos(Math.atan2(w, u) * 5 - Math.PI / 2 * 5));
      return d < lobe ? petal : d < lobe + 1.2 ? stamp : null;
    };
    const front = (x, y, z, nx, ny, nz) => {
      if (ny < 0.5) return nz > 0.5 ? leatherL : nx > 0.5 ? leatherD : leather;
      const left = -9 - Math.max(0, z - 6) * 0.2, right = 5 + Math.max(0, z - 4) * 0.25;
      if (x < left + 1.6) return leatherL;
      if (Math.abs(x - left - 3.5) < 0.6 || Math.abs(x - right + 2) < 0.6) return (z + 40) % 3 < 1.8 ? stitch : leather;
      return flower(x, z, -1, 20, 4) || flower(x, z, -2.5, 7, 2.3) || (Math.abs(x + 2 - Math.sin(z * 0.6) * 2.5) < 0.7 && z > 9 && z < 15 ? stamp : leather);
    };
    S.ypr(0, 8, [[-8, 0], [1, 0], [6, 6], [-11, 14]], leather, front);
    S.ypr(0, 8, [[-11, 14], [6, 6], [8, 18], [11, 31], [-14, 31], [-11.5, 22]], leather, front);
    S.ypr(0, 9, [[-15, 29], [12, 29], [12, 34], [-15, 34]], leatherD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? leatherL : leather));
    // 留め具の革帯
    const sx = 8 + open * 12, sz = 25 - open * 9;
    S.chain([[-9, -1, 49 + open * 2], [1 + open * 8, 3, 48 - open * 4], [6 + open * 12, 10, 40 - open * 12], [sx, 10, sz]], 2, 2.2, leatherD, undefined, 1.4);
    S.ell(sx, 11.5, sz, 2.8, 2, 2.8, gold);
    if (open > 0.5) S.ell(9, 10, 26, 1.8, 1.4, 1.8, silver);
    if (t >= 16 && t < 34) {
      const u = (t - 16) / 18;
      S.spark([-16 + u * 10, 8, 49 - u * 9], t % 6 < 3 ? 3 : 2, ice);
    }
    if (t >= 14 && t < 18) S.spark([sx + 6, 12, sz + 4], 2, stitch);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return leather_holster_iso;
},
function(){
const uvula_iso = (() => {
  // のどの奥ののどちんこ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 36.551, OY = 65.623, K = 0.986;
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

  const skin = ramp("#d8605a"), lipC = ramp("#e8403e", 0.5), inner = ramp("#8e1a30", 0.5), throat = flat("#3c1024"), black = flat("#1d0a18");
  const tongue = ramp("#ee5866"), tongueD = ramp("#c82848"), uv = ramp("#f46a8a", 0.45), arch = ramp("#c02840");
  const tooth = ramp("#fdf8ea", 0.34), wave = flat("#ffffff"), wave2 = flat("#5cc0f0"), pink = flat("#f57fa8"), dotC = flat("#ffb8cc");

  function build(f, S) {
    const ph = f * TAU / N;
    const t = f % N;
    const voice = t >= 16 && t < 40;
    const sw = voice ? Math.sin(t * Math.PI / 2) * 2.2 : Math.sin(ph * 2) * 1.4;
    const CZ = 25;
    // 口の奥（筒状の内側）
    S.ypr(-12, -6, circle(0, CZ, 26, 23, 28), skin, (x, y, z, nx, ny) => {
      if (ny < 0.5) return skin;
      const d = Math.hypot(x / 24, (z - CZ) / 21);
      if (Math.hypot(x / 10, (z - CZ - 3) / 10) < 1) return black;
      return d < 0.72 ? throat : inner;
    });
    // のどの両脇の弓
    for (const s of [-1, 1]) S.chain([[s * 2, -5, CZ + 15], [s * 12, -5, CZ + 11], [s * 16, -5, CZ - 6]], 2.4, 2.8, arch);
    // 舌
    const wob = voice ? (f % 4 < 2 ? 1 : 0) : 0;
    S.ell(0, -2, CZ - 15 - wob, 15, 8, 6, tongue, (x, y, z) => {
      if (Math.abs(x) < 0.8) return tongueD;
      return ((Math.floor(x + 40) * 5 + Math.floor(y + 40) * 7) % 17) === 0 ? dotC : tongue;
    });
    // のどちんこ
    const tip = CZ - 1 - (voice && f % 4 < 2 ? 1 : 0);
    S.chain([[0, -2, CZ + 17], [sw * 0.4, -1, CZ + 8], [sw, 0, tip + 2]], 3.2, 2.2, uv);
    S.ell(sw, 0.5, tip, 4.4, 4, 5, uv);
    S.dot([sw - 2, 5, tip + 1.5], dotC, 2);
    // 歯
    for (const [x, z, h] of [[-17, 36, 6], [-10.5, 41, 7], [-3.6, 43.5, 7], [3.6, 43.5, 7], [10.5, 41, 7], [17, 36, 6]]) {
      S.box(x, 0, z - h / 2, 3, 2.4, h / 2, tooth);
    }
    for (const [x, z, h] of [[-13, 12, 5], [-6.5, 9.5, 5], [0, 8.8, 5], [6.5, 9.5, 5], [13, 12, 5]]) {
      S.box(x, 2.6, z + h / 2 - 1 - wob, 2.6, 2, h / 2, tooth);
    }
    // くちびる
    const ring = [];
    for (let k = 0; k < 39; k++) {
      const a = k * TAU / 39;
      ring.push([Math.cos(a) * 24.5, 0, CZ + Math.sin(a) * 22]);
    }
    ring.forEach((p, k) => {
      if (k % 3 === 0) S.ell(p[0], -5, p[2], 4.8, 4.8, 4.8, skin);
      S.ell(p[0], 0, p[2], 4.6, 4.6, 4.6, lipC);
    });
    for (const [x, z] of [[-15, CZ + 21], [-21, CZ + 15]]) S.dot([x, 5, z], pink, 2);
    // 声の波
    if (voice) {
      for (let k = 0; k < 2; k++) {
        const u = ((t - 16 + k * 6) % 12) / 12;
        const r = 7 + u * 10;
        for (const s of [-1, 1]) {
          for (let a = -0.6; a <= 0.6; a += 0.08) {
            S.fx([s * Math.cos(a) * r, 9, CZ - 1 + Math.sin(a) * r], [s * Math.cos(a) * r, 9, CZ - 1 + Math.sin(a) * r], wave);
            S.dot([s * Math.cos(a) * (r + 1.2), 9, CZ - 1 + Math.sin(a) * (r + 1.2)], wave2);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return uvula_iso;
},
function(){
const water_balloon_fight_iso = (() => {
  // 水風船合戦　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 53.304, K = 0.739;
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

  const red = ramp("#e0303a", 0.5), blue = ramp("#2f7ad8", 0.5), yellow = ramp("#ffc12e", 0.45);
  const redS = ramp("#ff6a62", 0.4), redL = ramp("#ffb0a0", 0.3), blueS = ramp("#4ab0ee", 0.4), blueL = ramp("#bdeeff", 0.3);
  const puddle = ramp("#2f86d6", 0.4), puddleHi = flat("#7ad0f6"), white = flat("#ffffff"), ground = ramp("#d8c8a8", 0.4);

  function build(f, S) {
    const at = (u, d, z) => [u + d, -u + d, z];
    const balloon = (p, rx, rz, m) => {
      S.ell(p[0], p[1], p[2], rx, rx, rz, m);
      S.dot([p[0] - rx * 0.1, p[1] + rx * 0.7, p[2] + rz * 0.6], white, 2);
    };
    S.box(0, 0, 1, 19, 19, 1, ground);
    S.zpr(2, 2.6, circle(1, 1, 15, 15, 22), puddle, (x, y, z) => (Math.abs(Math.hypot(x - 1, y - 1) - 8 - (f % 24) / 2.4) < 0.8 ? puddleHi : puddle));
    for (const [u, d, m, rx, rz] of [[-11, 5, red, 7, 6.5], [11, 5, blue, 6.5, 7], [0, 9, yellow, 6.5, 6]]) {
      const p = at(u, d, 2 + rz);
      balloon(p, rx, rz, m);
      S.cyl(p[0], p[1], p[2] + rz - 1, p[2] + rz + 3, 1, 2.2, m);
    }
    const throwOne = (offset, dir, m, mid, light) => {
      const t = (f + offset) % N;
      const u0 = -dir * 13, u1 = dir * 7;
      if (t < 30) {
        const q = t / 30;
        const u = u0 + (u1 - u0) * q;
        const z = 24 + Math.sin(q * Math.PI) * 18 - q * 5;
        const w = Math.sin(t * 1.3) * 1.3;
        balloon(at(u, -5, z), 8.5 + w, 8.5 - w, m);
        S.ell(...at(u - dir * 8, -5, z - 2), 2.4, 2.4, 2.4, m);
        for (let k = 1; k < 4; k++) if (Math.abs(u - dir * (8 + k * 3)) < 18) S.dot(at(u - dir * (8 + k * 3), -5, z - k - (k % 2)), mid[2], 2);
      } else {
        const q = (t - 30) / 18;
        const r = 6 + q * 9;
        const c = at(u1, -5, 14);
        if (q < 0.75) {
          for (let k = 0; k < 8; k++) {
            const a = k * TAU / 8 + 0.2, L = r * (k % 2 ? 0.75 : 1);
            const e = at(u1 + Math.cos(a) * L, -5 + Math.sin(a) * L * 0.3, 14 + Math.sin(a) * L);
            S.chain([c, e], 2.4 - q * 1.4, 0.9, mid, undefined, 1.4);
            S.ell(e[0], e[1], e[2], 2.4 - q * 1.6, 2.4 - q * 1.6, 2.4 - q * 1.6, mid);
          }
          S.ell(c[0], c[1], c[2], r * 0.5, r * 0.5, r * 0.5, mid);
          S.ell(c[0] + 2, c[1] + 2, c[2] + 2, r * 0.32 * (1 - q * 0.5), r * 0.32 * (1 - q * 0.5), r * 0.32 * (1 - q * 0.5), light);
        }
        for (let k = 0; k < 10; k++) {
          const a = k * TAU / 10, d = 8 + q * 8;
          const e = at(u1 + Math.cos(a) * d, -5, Math.max(3, 14 + Math.sin(a) * d - q * q * 7));
          const s = q > 0.7 ? 0.9 : 1.5;
          S.ell(e[0], e[1], e[2], s, s, s, mid);
        }
      }
    };
    throwOne(12, 1, red, redS, redL);
    throwOne(36, -1, blue, blueS, blueL);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return water_balloon_fight_iso;
}
]);
