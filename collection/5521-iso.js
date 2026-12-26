window.pixelBatch("5521-iso",[
function(){
const charumera_iso = (() => {
  // 屋台のチャルメラ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 34.5, OY = 70.5, K = 0.821; // 原点の画面位置と拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 5;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const brs = ramp("#dc9c24"), brsH = ramp("#ffd04c", 0.45), brsD = ramp("#a86414"), wd = ramp("#843a1e"), wdH = ramp("#ac582a"), rd = ramp("#ea3038"),
    hole = flat("#1c0a0a"), dk = ramp("#6a3808"), notes = ["#2c80d0", "#d02c70", "#2c9a50"].map((h) => ramp(h, 0.4));
  function build(t, S) {
    const bob = t % 12 < 6 ? 0 : 1;
    const O = [-24, 8, 8 + bob], D = [0.77, -0.3, 0.56];
    const P = (d) => [O[0] + D[0] * d, O[1] + D[1] * d, O[2] + D[2] * d];
    S.rod(P(0), P(10), 1.6, 2, brs);
    S.ell(...P(4), 3.4, 3.4, 3.4, brs);
    S.rod(P(9), P(38), 3.4, 5, wd, (lx, ly, lz) => (lx > 2.2 ? wdH : wd));
    for (const d of [10, 34]) S.rod(P(d), P(d + 3), 5.6, 5.8, brsH);
    for (let d = 16; d <= 30; d += 4.5) S.ell(P(d)[0], P(d)[1] + 0.3, P(d)[2] + 3.8, 1.3, 1.3, 1.2, hole);
    // 朝顔形の先
    S.rod(P(37), P(46), 5, 7.5, brs, (lx) => (lx > 3.5 ? brsH : brs));
    S.rod(P(46), P(52), 7.5, 12, brs, (lx) => (lx > 4 ? brsH : brs));
    S.rod(P(52), P(55), 12, 15, brs, (lx, ly, lz) => {
      if (lz < 2.9) return lz > 1.6 ? brsH : brs;
      const r = Math.hypot(lx, ly);
      return r > 12.6 ? brsH : r > 9 ? brsD : r > 4 ? dk : hole;
    });
    // 赤い房
    const h = [P(21)[0] + 2, P(21)[1] + 4, P(21)[2] - 2], sw = 3.5 * Math.sin(t * TAU / 24);
    const knot = [h[0] + sw * 0.6, h[1] - sw * 0.6, h[2] - 7];
    S.line(h, knot, C("#b4142c"));
    S.ell(knot[0], knot[1], knot[2], 3, 3, 3, rd);
    S.cyl(knot[0] + sw * 0.4, knot[1] - sw * 0.4, knot[2] - 11, knot[2] - 2, 4.8, 2, rd, (x, y) => (Math.floor(Math.atan2(y - knot[1], x - knot[0]) * 4 + 20) % 2 ? rd : wdH));
    S.cyl(knot[0], knot[1], knot[2] - 3.4, knot[2] - 1.8, 2.8, 2.8, brsH);
    // 音符
    const start = [[14, -20, 46], [28, -6, 30], [4, -18, 44]];
    [0, 1, 2].forEach((i) => {
      const k = ((t + i * 16) % 48) / 48, s = start[i];
      const x = s[0] - k * [6, 4, 14][i], y = s[1] - k * [2, 8, 4][i], z = s[2] + k * [10, 16, 8][i] + Math.sin(k * TAU * 2) * 2;
      const m = notes[i];
      S.ell(x, y, z, 2.8, 2.8, 2.3, m);
      S.box(x + 1.8, y - 1.8, z + 5, 0.9, 0.9, 5, m);
      S.fpr(y - 2.6, y - 0.8, [[x + 2, z + 10], [x + 6.5, z + 6], [x + 6.5, z + 4], [x + 2, z + 7]], m);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return charumera_iso;
},
function(){
const cork_bark_iso = (() => {
  // はがしたコルク樹皮　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 37, OY = 50, K = 0.784; // 原点の画面位置と拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 5;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bk = ["#32222a", "#4e3836", "#6c5248", "#8c7260", "#ac967c", "#ccb89c"].map((h) => ramp(h, 0.45));
  const inn = ramp("#dcae6c", 0.45), innH = ramp("#f0cc8c", 0.4), innD = ramp("#c08a4c"), dark = ramp("#6c3c24"), moss = ramp("#8cac48"), mossD = ramp("#5c8038"),
    PW = [C("#c08a4c"), C("#dcae6c"), C("#f0cc8c")];
  const hash = (x, y) => Math.abs((x * 374761 + y * 668265) ^ (x * y * 2147)) >>> 3;
  function build(t, S) {
    const peel = (1 - Math.cos(t * TAU / 48)) / 2;
    const rough = (lx, ly, lz) => {
      const q = Math.atan2(ly, lx), u = Math.floor(q * 9 + 40), v = Math.floor(lz / 2.6 + (u % 3) * 0.4);
      if (((q * 5 + Math.sin(lz * 0.5) * 0.5 + 40) % 2.2) < 0.22) return bk[0];
      const h = hash(u, v) % 7;
      return bk[h === 0 ? 1 : h === 1 ? 4 : h === 2 ? 2 : 3];
    };
    // 丸まった厚い外皮の筒（左手前の切り口に厚みと内側）
    S.rod([0, -22, 17], [0, 22, 17], 17, 17, bk[3], (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5 && lz > 43) {
        const r = Math.hypot(lx, ly - 0);
        if (r > 14.5) return rough(lx, ly, 3);
        if (r > 10.5) return hash(Math.floor(lx), Math.floor(ly)) % 6 === 0 ? inn : innH;
        if (r > 8) return innD;
        return Math.hypot(lx + 2.5, ly + 2) < 7 ? dark : inn;
      }
      return rough(lx, ly, lz);
    });
    // めくれる端（奥の上側から外へ）
    const lift = peel * 7;
    const prof = [[2, 33], [12, 36 + lift * 0.3], [20, 39 + lift], [25, 37 + lift * 1.6]];
    for (let i = 0; i < 3; i++) {
      const a = prof[i], b = prof[i + 1];
      S.fpr(-22, 2 - i * 3, [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] - 3], [a[0], a[1] - 4]], inn, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (hash(Math.floor(x / 2), Math.floor(y / 2)) % 5 === 0 ? inn : innH) : ny > 0.5 ? innD : bk[3]));
    }
    // 苔
    for (const [x, y, z] of [[2, 12, 34], [4, 9, 33.5], [0, 14, 34], [14, -6, 27]]) S.ell(x, y, z, 2.4, 2.4, 1.6, (x + y) % 2 ? mossD : moss);
    // こぼれる粉と小片
    for (const [x, y, r] of [[18, 20, 3.4], [21, 14, 2.2], [13, 27, 2], [22, 5, 2.6]]) S.ell(x, y, 1.2, r, r, 1.6, inn);
    for (let i = 0; i < 12; i++) {
      const k = ((t * 2 + i * 8) % 48) / 48;
      const p = [13 + (i * 7) % 12 + Math.sin(i + k * 5), 21 - (i * 5) % 17, 13 - k * 12];
      S.dot(p, PW[i % 3], 4);
      if (i % 3 === 0) S.dot(p, PW[0], 4, 1, 0);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cork_bark_iso;
},
function(){
const war_chariot_iso = (() => {
  // 古代の二頭立て戦車　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 37.5, OY = 46.5, K = 0.605; // 原点の画面位置と拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 4;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bay = ramp("#944620"), bayD = ramp("#662c18"), crm = ramp("#e8d4b4", 0.45), crmD = ramp("#c0a488"), mb = ramp("#2c1418"), mc = ramp("#a87840"),
    gld = ramp("#eaac2c"), gldH = ramp("#ffd85a", 0.45), rd = ramp("#c42430"), tire = ramp("#4a2414"), hoof = ramp("#2c1c24"), dust = ramp("#f4e0b4", 0.35), ink = flat("#251728");
  function build(t, S) {
    const w = t * TAU / 12, bob = Math.sin(w);
    const horse = (ox, y, coat, far, mane, ph, z0) => {
      const at = (x, yy, z) => [x + ox, yy, z];
      const leg = (x, yy, p, front, c) => {
        const sw = Math.sin(w + p), lift = Math.max(0, Math.cos(w + p));
        const k = [x + sw * 4 + (front ? 1.5 : -1.5), yy, z0 + 10 + lift * 3], f = [k[0] + sw * 2.5 - lift * (front ? 3 : 1), yy, 2 + lift * 5];
        S.chain([at(x, yy, z0 + 18), at(...k)], 2.7, 1.7, c);
        S.chain([at(...k), at(...f)], 1.6, 1.4, c);
        S.cyl(f[0] + ox, yy, f[2] - 2, f[2] + 0.6, 2.3, 1.8, hoof);
      };
      leg(4, y - 3, ph + 1.3, false, far); leg(20, y - 3, ph + 4.2, true, far);
      const tj = Math.sin(w + ph) * 2;
      S.chain([at(1, y, z0 + 23), at(-6, y, z0 + 22 + tj), at(-9, y, z0 + 13 + tj)], 2.4, 1.6, mane);
      S.ell(12 + ox, y, z0 + 20, 12, 6, 7.2, coat);
      S.chain([at(19, y, z0 + 22), at(25, y, z0 + 34)], 5, 3.4, coat);
      leg(5, y + 3, ph + 0.4, false, coat); leg(20, y + 3, ph + 3.3, true, coat);
      S.ell(26 + ox, y, z0 + 36, 4.6, 4, 4.4, coat);
      S.chain([at(27, y, z0 + 35), at(33, y, z0 + 30)], 3.6, 2.4, coat);
      for (const s of [-1, 1]) S.rod(at(25, y + s * 2.4, z0 + 39), at(24, y + s * 3.2, z0 + 45), 1.6, 0.3, coat);
      S.ell(28.5 + ox, y + 3.6, z0 + 36.6, 1.2, 1, 1.3, ink);
      S.dot(at(29, y + 4.6, z0 + 37.4), WHITE, 3);
      for (let i = 0; i < 5; i++) {
        const x = 23.5 - i * 1.8, z = z0 + 39 - i * 3.6, j = Math.sin(w + i + ph) * 1.6;
        S.chain([at(x, y, z), at(x - 4.5, y, z - 0.5 + j)], 1.8, 0.9, mane);
      }
      S.chain([at(21, y + 5, z0 + 25), at(25, y + 4, z0 + 31)], 1.1, 1.1, rd);
      S.line(at(30, y + 4, z0 + 33), [-12, y > 0 ? 6 : -6, 27], C("#ffd85a"), 3);
    };
    // 車輪
    const wheel = (y) => {
      const rot = t * TAU / 48;
      S.rod([-18, y - 1.6, 13], [-18, y + 1.6, 13], 13, 13, tire, (lx, ly) => {
        const d = Math.hypot(lx, ly);
        if (d > 11.3) return tire;
        if (d > 9) return lx - ly > 0 ? gldH : gld;
        if (d < 3.6) return d < 1.4 ? rd : gldH;
        const q = Math.atan2(lx, ly) + rot;
        return Math.abs(Math.sin(q * 4)) * d < 2.2 ? gld : null;
      });
    };
    wheel(-13);
    horse(13, -11, bay, bayD, mb, 2, bob);
    S.rod([-14, 0, 15], [31, 0, 21 + bob], 1.3, 1.3, gld);
    horse(6, 9, crm, crmD, mc, 0, -bob);
    // 車体（前が高い曲線の囲い）
    S.box(-18, 0, 17, 9, 11, 1.6, gld);
    const side = (y0, y1) => S.fpr(y0, y1, [[-27, 18], [-9, 18], [-6, 30], [-9, 36], [-13, 34], [-27, 26]], rd, (x, y, z) => {
      if (z > 35.2 - Math.max(0, -13 - x) * 0.57 - 1.8 || z < 20.4) return gld;
      return Math.hypot(x + 14, z - 26) < 3.4 ? gldH : rd;
    });
    side(-12, -10);
    S.fpr(-10, 10, [[-10, 18], [-8, 18], [-5, 31], [-7, 32]], rd, (x, y, z) => (z > 30 ? gldH : rd));
    side(10, 12);
    wheel(14.5);
    // 砂煙
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 8) % 24) / 24, r = 2.5 + Math.sin(k * Math.PI) * 2.6;
      S.ell(-31 - k * 6, 10 - i * 7, 3 + k * 8, r, r, r * 0.85, dust);
    }
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 4) % 24;
      S.dot([26 - k * 2.2, 17 - (i % 3) * 2, 0.5], C("#d8bc8c"), 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return war_chariot_iso;
},
function(){
const ziggurat_iso = (() => {
  // 階段状の聖塔ジッグラト　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 48.5, K = 0.566; // 原点の画面位置と拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 5;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const br = ramp("#d08c48"), brM = ramp("#ac6834"), brH = ramp("#e8b068", 0.45), brT = ramp("#f0c884", 0.45), blu = ramp("#3070dc"), bluH = ramp("#58a4f8"),
    gld = ramp("#ffd048"), door = flat("#1c1030"), wood = ramp("#5a2c18"), fire = [flat("#ff7a18"), flat("#ffc028"), flat("#fff0a0")];
  function build(t, S) {
    const brick = (z0, z1) => (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? brT : brH;
      const h = z - z0, row = Math.floor(h / 3), u = (Math.abs(nx) > 0.5 ? y : x) + row * 4 + 100;
      if (z1 - z < 2.2) return brH;
      if (h % 3 < 0.8 || u % 8 < 0.9) return brM;
      return br;
    };
    const tier = (hw, z0, z1) => {
      S.box(0, 0, (z0 + z1) / 2, hw, hw, (z1 - z0) / 2, br, brick(z0, z1));
      // 壁の付け柱
      for (let k = -hw + 5; k < hw - 2; k += 8) {
        S.box(hw, k, (z0 + z1) / 2 - 1.5, 1.2, 1.6, (z1 - z0) / 2 - 1.5, brH);
        if (Math.abs(k) > 9) S.box(k, hw, (z0 + z1) / 2 - 1.5, 1.6, 1.2, (z1 - z0) / 2 - 1.5, brH);
      }
    };
    tier(30, 0, 13);
    tier(21, 13, 24);
    tier(13, 24, 34);
    // 中央の長い階段
    const lit = Math.floor((t % 24) / 24 * 17);
    for (let i = 0; i < 17; i++) {
      const z = 2 * (i + 1), y = 44 - i * 1.95;
      const m = i === lit ? gld : i % 2 ? brT : brH;
      S.box(0, (y + 8) / 2, z / 2, 6, (y - 8) / 2, z / 2, br, (x, yy, zz, nx, ny, nz) => (nz > 0.5 ? m : ny > 0.5 ? (i === lit ? gld : brM) : br));
    }
    // 青い社
    S.box(0, -1, 40.5, 8, 8, 6.5, blu, (x, y, z, nx, ny) => {
      if (ny > 0.5 && Math.abs(x) < 2.8 && z < 42.5) return z < 37 && Math.abs(x) < 1.4 ? fire[1] : door;
      const u = (Math.abs(nx) > 0.5 ? y : x) + 40;
      return u % 4 < 1 && z % 3 < 1.2 ? bluH : blu;
    });
    S.box(0, -1, 47.8, 9.4, 9.4, 0.8, gld);
    S.box(0, -1, 49.8, 8.6, 8.6, 1.4, blu);
    S.ell(0, -1, 53.5, 3, 3, 3, gld);
    // 松明
    for (const [x, y, ph] of [[-12, 11, 0], [11, -12, 2]]) {
      S.cyl(x, y, 34, 41, 1.1, 1.1, wood);
      S.cyl(x, y, 41, 42.5, 1.8, 2.4, gld);
      const f = (Math.floor(t / 3) + ph) % 4, h = [8, 10.5, 7, 9.5][f], lean = [0, 1, 0, -1][f];
      S.ell(x, y, 45, 3, 3, 3, fire[0]);
      S.rod([x, y, 45], [x + lean, y - lean, 45 + h], 3, 0.2, fire[0]);
      S.ell(x + 0.7, y + 0.7, 45, 2, 2, 2.8, fire[1]);
      S.ell(x + 1.4, y + 1.4, 44.5, 1, 1, 1.6, fire[2]);
      S.dot([x + ((t + ph * 3) % 7) - 3, y, 58 - (t % 6)], C("#ffc028"));
    }
    S.spark([0, 44 - lit * 1.95 - 2, 2 * (lit + 1) + 2], 1, C("#ffe070"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ziggurat_iso;
},
function(){
const suction_hook_iso = (() => {
  // 貼りつく吸盤フック　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 39, OY = 71.5, K = 0.758; // 原点の画面位置と拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 5;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const gls = ramp("#9cd0ec", 0.45), glsH = ramp("#c4ecfc", 0.3), glsR = ramp("#eefcff", 0.35), glsD = ramp("#74acd8"), sil = ramp("#b0bcd4"), silH = ramp("#e0e8f4", 0.45),
    rd = ramp("#c81c30"), rdD = ramp("#92102a"), gld = ramp("#ffc43a"), R1 = C("#5ca8e8"), R2 = C("#a8dcff"), ST = C("#ffe878");
  function build(t, S) {
    const press = t < 4 ? t / 4 : t < 10 ? 1 : t < 14 ? (14 - t) / 4 : 0;
    const sw = t < 8 ? 0 : Math.sin((t - 8) * TAU / 20) * 0.22 * (1 - (t - 8) / 40);
    const R = 18 + press * 2.4, cz = 54, back = -press * 1.6;
    // 透明な丸い吸盤（壁に押し付ける皿と中央の盛り上がり）
    S.rod([0, back - 6, cz], [0, back - 2, cz], R, R - 1.5, gls, (lx, ly, lz) => {
      if (lz < 3.9) return lz < 1.6 ? glsD : glsR;
      const r = Math.hypot(lx, ly) / (R - 1.5), a = Math.atan2(lx, ly);
      if (r > 0.86) return glsR;
      if (r > 0.74) return glsD;
      if (r > 0.56 && r < 0.68 && a > 1.5 && a < 2.7) return flat("#ffffff");
      return lx - ly > 4 ? glsH : gls;
    });
    S.ell(0, back - 1, cz, 9, 4, 9, glsH);
    S.ell(0, back + 2.5, cz, 3.8, 3, 3.8, silH);
    // かぎ
    const Y = back + 3;
    S.chain([[0, Y + 1, cz - 1], [0, Y + 3, cz - 13], [0, Y + 6, cz - 18], [0, Y + 11, cz - 18], [0, Y + 13, cz - 13], [0, Y + 12, cz - 9]], 2.1, 1.7, sil);
    // 赤い巾着
    const hx = 0, hy = Y + 8, hz = cz - 19;
    const P = (dx, dz) => [hx + dx * Math.cos(sw) + dz * Math.sin(sw), hy, hz + dx * Math.sin(sw) - dz * Math.cos(sw)];
    S.line(P(0, 0), P(-5, 9), C("#cf8d1e"));
    S.line(P(0, 0), P(5, 9), C("#cf8d1e"));
    const body = P(0, 19);
    S.ell(body[0], body[1], body[2], 11, 10, 9.5, rd, (x, y, z) => (Math.abs(Math.sin((x - body[0]) * 0.55)) > 0.92 && z > body[2] + 2 ? rdD : rd));
    const neck = P(0, 10);
    for (const d of [-4.5, 0, 4.5]) S.ell(neck[0] + d, neck[1] - d * 0.3, neck[2] + 1.5, 3, 3, 2.6, rd);
    S.cyl(neck[0], neck[1], neck[2] - 2.6, neck[2] - 0.2, 6.2, 6.2, gld);
    S.ell(neck[0] + 2, neck[1] + 6.4, neck[2] - 1.4, 2, 2, 2, gld);
    S.line([neck[0] + 2, neck[1] + 7, neck[2] - 2], [neck[0] - 0.5, neck[1] + 8, neck[2] - 8], C("#ffc43a"), 3);
    S.line([neck[0] + 2, neck[1] + 7, neck[2] - 2], [neck[0] + 5, neck[1] + 7, neck[2] - 7], C("#cf8d1e"), 3);
    const m = [body[0], body[1] + 10, body[2]];
    for (let k = -2; k <= 2; k++) { S.dot(m, ST, 6, k, 0); S.dot(m, ST, 6, 0, k); }
    S.dot(m, ST, 6, 1, 1); S.dot(m, ST, 6, -1, -1); S.dot(m, ST, 6, 1, -1); S.dot(m, ST, 6, -1, 1);
    // 波紋
    if (t >= 4 && t < 20) {
      const k = (t - 4) / 16, r = R + 3 + k * 7;
      for (let i = 0; i < 90; i++) {
        const a = i * TAU / 90;
        if (Math.abs(Math.sin(a * 4)) < 0.35) continue;
        S.dot([Math.cos(a) * r, -4, cz + Math.sin(a) * r], k < 0.5 ? R1 : R2, 0);
      }
    }
    if (t >= 24) {
      S.spark([-24, -4, cz + 12], t % 12 < 6 ? 2 : 1, C("#9cd4ff"));
      S.spark([23, -4, cz - 8], t % 12 < 6 ? 1 : 2, C("#9cd4ff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return suction_hook_iso;
},
function(){
const angel_halo_iso = (() => {
  // 降りそそぐ天使の輪　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.89, FX = 6, FY = 2.762, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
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
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 42;
  const gold = ramp("#f4b52e", 0.5), goldHi = ramp("#ffe066", 0.3), goldLo = ramp("#c9841c", 0.55);
  const feather = ramp("#f4f8ff", 0.3), shaft = C("#8d9ac4");
  function halo(S, z, R, r, tx, ty, glow) {
    S.xf(mul(Rx(tx), Ry(ty)), [0, 0, z]);
    const n = Math.round(R * TAU / 1.25);
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n, h = Math.cos(a - glow);
      S.ell(R * Math.cos(a), R * Math.sin(a), z, r, r, r * 0.85, h > 0.93 ? flat("#fff8c4") : h > 0.7 ? goldHi : h < -0.6 ? goldLo : gold);
    }
    S.xf();
  }
  function build(t, S) {
    const ph = t * TAU / N;
    halo(S, 23 + Math.round(Math.sin(ph + 2) * 2), 8, 2, 0.2 * Math.sin(ph), 0.22 * Math.cos(ph), -ph * 2);
    halo(S, Math.sin(ph) * 3, 19, 3.3, 0.24 * Math.sin(ph), 0.2 * Math.cos(ph), ph * 2);
    halo(S, -22 - Math.sin(ph + 1) * 2, 11, 2.3, 0.2 * Math.sin(ph + 1.5), -0.2 * Math.cos(ph + 1.5), ph * 2 + 2);
    for (const [x0, off, a0] of [[13, 0, 0.3], [63, 24, 2.6], [61, 38, 0.9]]) {
      const k = ((t + off) % N) / N;
      const x = x0 + Math.sin(k * TAU * 2) * 3, y = 14 + k * 46, a = a0 + Math.sin(k * TAU * 2) * 0.6;
      const X = (x - OX) / 2, Y = -(x - OX) / 2, Z = OY - y;
      S.xf(Rz(a - 0.6), [X, Y, Z]);
      S.ell(X, Y, Z, 6, 2.6, 1.1, feather);
      S.line([X - 7, Y, Z + 1.2], [X + 3, Y, Z + 1.4], shaft, 3);
      S.xf();
    }
    for (const [x, y, off] of [[10, 33, 0], [68, 21, 9], [22, 11, 18], [67, 52, 27], [13, 55, 36], [57, 9, 42], [40, 41, 5], [29, 68, 30]]) {
      const k = (t + off) % 16, py = y + Math.floor(k / 4);
      if (k < 4) S.spark(x, py, 1, C("#ffe066"));
      else if (k < 8) S.spark(x, py, 2, C("#fff8c4"), C("#f4b52e"));
      else if (k < 11) S.dot(x, py, C("#ffe066"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return angel_halo_iso;
},
function(){
const earthstar_iso = (() => {
  // 星形に開くツチグリ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.89, FX = 4.381, FY = 5.19, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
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
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 53;
  const skin = ramp("#cf9556", 0.55), skinIn = ramp("#e9bd7e", 0.5), skinDk = ramp("#a86a3a", 0.55);
  const sac = ramp("#d8bfa0", 0.5), sacDot = ramp("#b4957a", 0.5), neck = ramp("#b4957a", 0.55), hole = flat("#4a2a24");
  const spore = ramp("#a0692f", 0.45), grass = C("#65974a"), grass2 = C("#3f6b34");
  function build(t, S) {
    const k = (t + 13) % 24;
    const sq = k >= 18 ? (k - 17) / 6 : k < 4 ? -(4 - k) / 4 : 0;
    const lift = sq > 0 ? sq : 0;
    for (let a = 0; a < 6; a++) {
      const an = a * TAU / 6 + 0.25, c = Math.cos(an), s = Math.sin(an);
      for (let i = 0; i <= 11; i++) {
        const u = i / 11, d = 7 + u * 18;
        const z = 3 + Math.sin(u * Math.PI) * (3.5 + lift) + (u > 0.66 ? (u - 0.66) * (24 + lift * 8) : 0);
        const w = 7.4 * (1 - u * u) + 0.9;
        S.ell(c * d, s * d, z, w, w, Math.max(1.3, w * 0.45), u > 0.78 ? skinDk : (x, y) => {
          const off = -x * s + y * c;
          return Math.abs(off) < w * 0.34 ? skinIn : skin;
        });
      }
    }
    const rxy = 13.5 + sq * 1.2, rz = 12.5 - sq * 1.4, cz = 6 + rz;
    const spots = [[0.2, 0.1], [1.3, 0.35], [2.0, -0.2], [0.8, -0.35], [-0.5, 0.0], [1.7, 0.65], [-0.1, 0.6]].map(([an, h]) => {
      const q = Math.sqrt(1 - h * h);
      return [Math.cos(an) * q * rxy, Math.sin(an) * q * rxy, cz + h * rz];
    });
    S.ell(0, 0, cz, rxy, rxy, rz, (x, y, z) => {
      for (const p of spots) { const u = x - p[0], v = y - p[1], w = z - p[2]; if (u * u + v * v + w * w < 4) return sacDot; }
      return sac;
    });
    const tz = cz + rz;
    S.cyl(0, 0, tz - 2, tz + 2.6, 5.4, 3.6, neck);
    S.cyl(0, 0, tz + 2.6, tz + 3.2, 2.6, 2.6, hole);
    for (const [gx, gy] of [[20, -14], [-12, 21], [23, 8]]) {
      for (let i = -1; i <= 1; i++) S.line([gx, gy, 0], [gx + i * 2, gy - i * 2, 6 - Math.abs(i) * 2], i ? grass2 : grass);
    }
    const q = k / 24;
    [[-1, 0], [-0.6, -0.6], [0, -1], [0.55, -0.7], [1, -0.1], [-0.25, -0.45], [0.3, -0.35]].forEach(([dx, dy], i) => {
      const r = 3 + q * 17;
      const x = dx * r + Math.sin(q * 7 + i) * 1.5, z = tz + 4 - dy * r * 0.8 - q * q * 9;
      const rad = q < 0.45 ? 3.4 - q * 3 + (i % 2) : q < 0.85 || i % 2 ? 1.2 : 0;
      if (rad) S.ell(x / 2, -x / 2, z, rad, rad, rad, spore);
    });
    if (k >= 20) { const p = S.proj(0, 0, tz + 8); S.spark(p[0], p[1], 1, C("#c99a55")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return earthstar_iso;
},
function(){
const dialog_choices_iso = (() => {
  // 会話の分かれ道選択肢　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.813, FX = 10.435, FY = 13.391, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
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
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 42; OY = 54;
  const white = ramp("#f6f8ff", 0.35), navy = ramp("#4a5aa8", 0.5), gold = ramp("#ffc83c", 0.45), red = ramp("#e6495c", 0.45);
  const ink = flat("#2f3a78"), gray = flat("#8f98bc"), pale = flat("#b9c8f4"), dim = flat("#7d93d8"), brown = flat("#9a5a10");
  function slab(S, x0, x1, y0, y1, z0, z1, mat, pat) {
    S.ypr(y0, y1, [[x0 + 2, z0], [x1 - 2, z0], [x1, z0 + 2], [x1, z1 - 2], [x1 - 2, z1], [x0 + 2, z1], [x0, z1 - 2], [x0, z0 + 2]], mat, pat);
  }
  function build(t, S) {
    const sel = [0, 1, 2, 1][Math.floor(t / 12) % 4], k = t % 12;
    const inR = (x, z, a, b, c, d) => x >= a && x < b && z >= c && z < d;
    slab(S, -22, 22, -6, 0, 31, 50, white, (x, y, z, nx, ny) => {
      if (ny < 0.5) return white;
      if (inR(x, z, -18, -12, 43, 46)) return navy;
      if (inR(x, z, -10, 4, 43, 46) || inR(x, z, 6, 16, 43, 46) || inR(x, z, -18, -5, 36, 39) || inR(x, z, -3, 4, 36, 39)) return gray;
      for (let i = 0; i < 3; i++) {
        const up = (Math.floor(t / 4) % 4) === i ? 1 : 0;
        if (inR(x, z, 7 + i * 5, 10 + i * 5, 35 + up, 38 + up)) return up ? red : ink;
      }
      return white;
    });
    S.ypr(-5, -1, [[-16, 31.5], [-6, 31.5], [-17, 25]], white);
    for (let i = 0; i < 3; i++) {
      const on = i === sel, z0 = 16 - i * 11, y1 = on ? 9 : 5;
      const x0 = -17, x1 = 24;
      slab(S, x0, x1, y1 - 6, y1, z0, z0 + 9, on ? gold : navy, (x, y, z, nx, ny) => {
        const base = on ? gold : navy;
        if (ny < 0.5) return base;
        if (z > z0 + 7.5 || z < z0 + 1.4 || x < x0 + 1.4 || x > x1 - 1.4) return on ? flat("#fff8c8") : flat("#1d2350");
        const gx = x0 + 3 + k * 4.4;
        if (on && x + (z - z0) * -0.7 > gx - 6 && x + (z - z0) * -0.7 < gx - 2) return flat("#fff8c8");
        const ic = on ? brown : pale;
        if (inR(x, z, x0 + 4, x0 + 8, z0 + 3, z0 + 7)) return ic;
        const w1 = [13, 17, 9][i], w2 = [7, 5, 10][i];
        if (inR(x, z, x0 + 11, x0 + 11 + w1, z0 + 3, z0 + 6) || inR(x, z, x0 + 13 + w1, x0 + 13 + w1 + w2, z0 + 3, z0 + 6)) return on ? brown : dim;
        return on ? gold : navy;
      });
    }
    const z = 16 - sel * 11 + 4.5, bx = [0, 1, 2, 2, 1, 0][Math.floor(t / 2) % 6];
    S.ypr(6, 10, [[-30 + bx, z + 6], [-20 + bx, z], [-30 + bx, z - 6]], gold);
    if (k < 6) { const p = S.proj(27, 9, z + 3); S.spark(p[0], p[1], k < 3 ? 1 : 2, C("#ffe878")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dialog_choices_iso;
},
function(){
const khopesh_iso = (() => {
  // 鎌形の古代剣ケペシュ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 1.133, FX = -5.333, FY = -2.242, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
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
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 40;
  const blade = ramp("#e0a943", 0.55), edge = ramp("#f6d477", 0.45), groove = ramp("#a86a22", 0.5), wrap = ramp("#8a4652", 0.55);
  const band = flat("#3a2030"), teal = ramp("#2f8a80", 0.45);
  // 刃の中心線（縦の面 x-z 上）と幅
  const path = [[-5, -5], [-9, 3], [-10, 11], [-7, 18], [-1, 24], [7, 27], [15, 25], [21, 20], [24, 13]];
  const wid = [2.6, 3.2, 4.2, 5, 5.6, 5.4, 4.6, 3, 0.7];
  function sides(w) {
    return path.map((p, i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
      const nx = -dz / l, nz = dx / l;
      return [[p[0] + nx * wid[i] * w, p[1] + nz * wid[i] * w], [p[0] - nx * wid[i] * w * 0.8, p[1] - nz * wid[i] * w * 0.8]];
    });
  }
  const outer = sides(1), inner = sides(0.42);
  function at(s) {
    const i = Math.min(path.length - 2, Math.floor(s)), k = s - i;
    const L = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    return L(outer[i][0], outer[i + 1][0]);
  }
  function build(t, S) {
    const bob = Math.round(Math.sin(t * TAU / N) * 1.2);
    S.xf(Rz(0), [0, 0, 0], [0, 0, bob]);
    for (let i = 0; i < path.length - 1; i++) {
      S.ypr(-2.5, 2.5, [outer[i][0], outer[i + 1][0], outer[i + 1][1], outer[i][1]], blade, (x, y, z, nx, ny) => ny > 0.5 ? blade : edge);
      S.ypr(2.2, 3.4, [inner[i][0], inner[i + 1][0], inner[i + 1][1], inner[i][1]], groove);
      S.line([outer[i][0][0], 2.8, outer[i][0][1]], [outer[i + 1][0][0], 2.8, outer[i + 1][0][1]], C("#fff3bc"), 2);
    }
    S.rod([-11, 0, -16], [-5, 0, -5], 2.9, 2.6, blade);
    S.rod([-19, 0, -29], [-11, 0, -16], 3.4, 3.4, wrap, (x, y, z) => ((z % 4.4) < 1.4 ? band : wrap));
    S.rod([-12.4, 0, -18.2], [-10.4, 0, -15], 4.6, 4.6, edge);
    S.ell(-20, 0, -31, 4.6, 4.6, 4, blade);
    S.ell(-11.4, 3.6, -16.8, 2.2, 1.6, 2.2, teal);
    const f = t % 24;
    if (f < 18) {
      const s = f / 17 * 7.8;
      for (let k = 0; k < 7; k++) {
        const sk = s - k * 0.22;
        if (sk < 0) continue;
        const p = at(sk), q = S.proj(p[0], 3.4, p[1]);
        const c = C(k < 2 ? "#ffffff" : k < 4 ? "#fff3bc" : "#ffcf3d");
        S.dot(q[0], q[1], c); if (k < 4) { S.dot(q[0] + 1, q[1], c); S.dot(q[0], q[1] + 1, c); }
      }
      const p = at(s), q = S.proj(p[0], 3.4, p[1]);
      S.spark(q[0], q[1], 2, C("#fff3bc"), C("#ffcf3d"));
    } else {
      const r = f - 17, q = S.proj(24, 3, 13);
      if (r < 4) S.spark(q[0], q[1], 1 + (r > 1 ? 2 : r), C("#ffcf3d"));
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.3;
        S.dot(q[0] + Math.round(Math.cos(a) * r * 1.2), q[1] + Math.round(Math.sin(a) * r * 1.2), C(i % 2 ? "#ffcf3d" : "#fff3bc"));
      }
    }
    if (t % 16 < 6) S.spark(62, 46, t % 16 < 3 ? 1 : 2, C("#fff3bc"), C("#ffcf3d"));
    S.xf();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return khopesh_iso;
},
function(){
const apple_peeler_iso = (() => {
  // 手回しりんご皮むき器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.89, FX = 7.619, FY = 6, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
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
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 52;
  const wood = ramp("#9c5c30", 0.5), woodDk = flat("#6b3b22"), iron = ramp("#6d778e", 0.55), steel = ramp("#cbd4e0", 0.45), dark = flat("#2e3346");
  const skin = ramp("#d8302c", 0.55), flesh = ramp("#f3d27e", 0.35), peelLine = ramp("#d9a84e", 0.35), peelIn = ramp("#ffc0a0", 0.4), stem = ramp("#6b3b22", 0.4);
  function build(t, S) {
    const ph = t * TAU / N;
    S.box(-26, 24, -10, 11, -5, 1, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(y - 6) < 0.7 || Math.abs(y + 5) < 0.7) && Math.abs(x + 3) < 17 ? woodDk : wood));
    S.ypr(-4, 4, [[-24, 1], [-6, 1], [-11, 9], [-19, 9]], iron);
    S.box(-18, -12, -3, 3, 8, 24, iron);
    S.box(-19, -2, -2.4, 2.4, 20, 25, iron);
    // 回る歯車とハンドル
    const a0 = ph * 2;
    S.rod([-20, 0, 22], [-15.6, 0, 22], 10.6, 10.6, iron, (x, y, z) => {
      const d = Math.hypot(x, y), an = Math.atan2(y, x) - a0;
      if (d > (Math.cos(an * 8) > 0 ? 10.6 : 8.6)) return null;
      if (z < 4) return iron;
      if (d < 2.4) return dark;
      return d > 4 && d < 6.8 && Math.cos(an * 4) > 0.2 ? dark : steel;
    });
    const hx = Math.cos(a0) * 10, hz = Math.sin(a0) * 10;
    S.rod([-22, 0, 22], [-22, hx, 22 + hz], 1.6, 1.6, steel);
    S.rod([-22, hx, 22 + hz], [-29, hx, 22 + hz], 2.4, 2.4, ramp("#c98945", 0.5));
    S.ell(-22, 0, 22, 2.4, 2.4, 2.4, steel);
    // りんご（回転しながらむける）
    S.rod([-3, 0, 22], [27, 0, 22], 1.2, 1.2, steel);
    const ax = 10, az = 22;
    S.ell(ax, 0, az, 13, 13, 12.4, (x, y, z) => {
      const an = Math.atan2(z - az, y) + ph * 4, u = x - ax;
      if (u < -1 + Math.sin(an * 3) * 1.8) {
        if (u < -5 && u > -9 && Math.cos(an) > 0.93) return ramp("#ff7a5c", 0.4);
        return skin;
      }
      return (((u + an * 12 / TAU) % 4) + 4) % 4 < 0.9 ? peelLine : flesh;
    });
    S.rod([ax - 1, 0, az + 12], [ax - 2, 0, az + 16], 1, 0.8, stem);
    // 刃と支えの腕
    S.chain([[-8, 6, 2], [4, 13, 6], [9, 14, 14]], 1.8, 1.6, iron);
    S.xf(Rx(0.35), [9, 14, 17]);
    S.box(6, 13, 12, 15.5, 15, 19, steel);
    S.xf();
    // らせんに垂れる皮
    for (let i = 0; i <= 64; i++) {
      const k = i / 64, a = k * TAU * 2.6 - ph * 4, amp = Math.min(1, k * 2.5);
      const x = 9 + k * 9 + Math.cos(a) * 4.5 * amp, y = 15 + k * 1 + Math.sin(a) * 4.5 * amp, z = 17 - k * 17 + 1;
      S.ell(x, y, z, 1.5, 1.5, 1.5, Math.cos(a - 0.78) > -0.15 ? skin : peelIn);
    }
    if (t % 12 < 5) { const q = S.proj(12, 14, 22); S.spark(q[0], q[1], t % 12 < 2 ? 1 : 2, C("#cbd4e0")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return apple_peeler_iso;
}
]);
