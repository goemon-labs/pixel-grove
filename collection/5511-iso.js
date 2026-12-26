window.pixelBatch("5511-iso",[
function(){
const dolma_iso = (() => {
  // ぶどう葉の包み煮ドルマ　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 49.5, K = 0.767; // 原点の画面位置と拡大率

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

  const pl = ramp("#dce4f0", 0.4), plD = ramp("#b8c0d8"), bl = ramp("#3c6cc0"), lf = ramp("#2f6a2e"), lfH = ramp("#4a8c38"), lfD = ramp("#1e4a26"),
    rice = ramp("#fff4d0", 0.35), herb = flat("#88b050"), bowl = ramp("#2c64a8"), sau = ramp("#fbf8f4", 0.3), lem = ramp("#ffe048", 0.4), pith = ramp("#fff8c8", 0.3), STEAM = C("#e8e4f8");
  function build(t, S) {
    S.cyl(0, 0, 0, 3, 24, 29, plD);
    S.cyl(0, 0, 3, 5, 31, 31, pl, (x, y, z) => {
      const r = Math.hypot(x, y);
      return z > 4.9 && r > 27 && r < 29.2 ? bl : z > 4.9 && r < 25 ? sau : pl;
    });
    const roll = (x, y, z, n) => {
      const a = [x - 7, y, z], b = [x + 7, y, z];
      const skin = (lx, ly, lz) => {
        const v = Math.atan2(ly, lx) * 2.2;
        if (Math.abs(v - lz * 0.28 + 1.6) < 0.22 || Math.abs(v + lz * 0.28 - 1.8) < 0.18) return lfH;
        return Math.abs(((lz + v * 2) % 6 + 6) % 6 - 3) < 0.6 ? lfD : lf;
      };
      S.ell(x - 7, y, z, 2.4, 4.6, 4.6, lfD);
      S.rod(a, b, 4.8, 4.8, lf, (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.5 && lz > 13.9) { const r = Math.hypot(lx, ly); return r < 3.2 ? (Math.hypot(lx + 1, ly - 1) < 0.8 ? herb : rice) : lfH; }
        return skin(lx, ly, lz);
      });
      const k = (t + n * 7) % 24;
      if (k < 8) { S.dot([x - 3 + k, y, z + 5], WHITE, 6); S.dot([x - 4 + k, y, z + 5], C("#d4f8a0"), 6); }
    };
    roll(-8, -17, 10, 0); roll(-12, -6, 10, 1); roll(-12, 5, 10, 2); roll(4, -9, 10, 3);
    roll(-10, -1, 17.5, 4); roll(4, 2, 10, 5);
    // ソース小鉢
    S.cyl(14, -9, 5, 12, 6, 9, bowl);
    S.cyl(14, -9, 12, 12.6, 7.6, 7.6, sau, (x, y) => (Math.hypot(x - 12, y + 10) < 1.1 || Math.hypot(x - 16, y + 7) < 0.9 ? herb : sau));
    // レモン輪
    for (const [cx, cy, z] of [[6, 17, 5], [17, 9, 5]]) {
      S.cyl(cx, cy, z, z + 3, 7.6, 7.6, lem, (x, y, lz) => {
        if (lz < z + 2.9) return lem;
        const r = Math.hypot(x - cx, y - cy), q = Math.atan2(y - cy, x - cx);
        if (r > 6) return lem;
        if (r > 4.9 || r < 1) return pith;
        return Math.abs(((q * 3 / Math.PI) % 1 + 1) % 1 - 0.5) > 0.4 ? pith : lem;
      });
    }
    const p = (1 - Math.cos(t * TAU / 48)) / 2;
    S.ell(12, 2, 19 - p * 9, 1.4, 1.4, 2, sau);
    S.chain([[13, -3, 13], [12, 2, 20]], 0.7, 0.9, sau);
    for (const [x, y, ph] of [[-10, -6, 0], [2, -10, 2]]) {
      for (let k = 0; k < 9; k++) {
        const w = Math.sin(k * 0.9 + ph + t * TAU / 24) * 1.6;
        S.dot([x + w, y - w, 24 + k * 1.6], STEAM);
      }
    }
    S.spark([-24, 14, 18], t % 24 < 12 ? 2 : 0, C("#ffe070"));
    S.spark([12, -24, 24], t % 24 < 12 ? 0 : 2, C("#ffe070"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dolma_iso;
},
function(){
const soymilk_maker_iso = (() => {
  // 家庭用の豆乳メーカー　12fps・48コマ（アイソメトリック立体）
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
  const OX = 46, OY = 64, K = 0.767; // 原点の画面位置と拡大率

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
        const d = dep[i] + 7;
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

  const wt = ramp("#dae0ee", 0.45), wtD = ramp("#b4bcd4"), dk = ramp("#444a68"), bean = ramp("#f0c864"), wat = ramp("#94ccec", 0.4), watH = ramp("#bce4f8", 0.3),
    watD = ramp("#6cacd8"), mlk = ramp("#f8f0da", 0.3), mlkD = ramp("#e4d8bc", 0.3), gls = ramp("#e0f0fc", 0.3), grn = flat("#60ff90"), grnD = flat("#30a860"),
    org = flat("#ffb040"), stm = ramp("#f4f6ff", 0.25);
  function build(t, S) {
    const a = t * TAU / 16;
    const milk = t < 28 ? t / 28 : t < 40 ? 1 : 1 - (t - 40) / 8;
    S.chain([[-12, 12, 46], [-19, 19, 43], [-19, 19, 25], [-12, 12, 20]], 2.8, 2.8, wt);
    S.cyl(0, 0, 0, 14, 19, 17.5, wt, (x, y, z) => {
      const q = Math.atan2(y, x) - 0.95;
      if (z < 2) return wtD;
      if (Math.abs(q) < 0.45 && z > 5 && z < 11) {
        if (Math.abs(q + 0.22) < 0.08 && z > 7 && z < 9.5) return t % 8 < 4 ? grn : grnD;
        if (Math.abs(q - 0.22) < 0.08 && z > 7 && z < 9.5) return org;
        return dk;
      }
      return wt;
    });
    const R = 16;
    S.cyl(0, 0, 14, 42, R, R, wat, (x, y, z) => {
      const q = Math.atan2(y, x);
      // 大豆の渦（乳化が進むと減る）
      const count = Math.round(14 * (1 - milk));
      for (let i = 0; i < count; i++) {
        let d = q - (((a * 1.5 + i * 2.4) % TAU) - Math.PI);
        d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.hypot(d * R, z - 19 - (i * 7) % 16 - Math.sin(a + i) * 1.5) < 2.1) return bean;
      }
      if (Math.abs(q - 1.9) < 0.09 && z > 18 && z < 39) return gls;
      if (z > 37 + Math.sin(q * 3 - a) * 1.5) return gls;
      const sp = Math.sin(q * 3 + z * 0.45 - a * 2);
      if (z < 14 + milk * 24 + Math.sin(q * 4 + a) * 1.6) return sp > 0.6 ? mlk : sp < -0.7 ? mlkD : mlk;
      return sp > 0.55 ? watH : sp < -0.55 ? watD : wat;
    });
    S.cyl(0, 0, 42, 50, 18, 17, wt, (x, y, z) => (z < 43.4 ? wtD : z > 45 && z < 46.5 ? ramp("#4ac890") : wt));
    S.cyl(0, 0, 50, 53, 9, 7, dk);
    S.cyl(8, 8, 50, 52, 2.6, 2.6, wtD);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 9; j++) {
        const k = ((t + i * 16 + j * 2) % 48) / 48;
        const x = (i - 1) * 6 + Math.sin(k * TAU * 1.5 + i) * 3;
        S.dot([x, -x, 56 + k * 20], j % 2 ? C("#b8c0e0") : C("#e8ecfc"));
        if (j < 5) S.dot([x, -x, 56 + k * 20], C("#d0d8f0"), undefined, 1, 0);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return soymilk_maker_iso;
},
function(){
const pencil_cap_iso = (() => {
  // 金属の鉛筆キャップ　12fps・48コマ（アイソメトリック立体）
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
  const OX = 39.5, OY = 57, K = 0.651; // 原点の画面位置と拡大率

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
        const d = dep[i] + 7;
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

  const sil = ramp("#b8c4da"), silH = ramp("#e8f0ff", 0.4), silD = ramp("#747e9c"), grn = ramp("#28884a"), grnH = ramp("#48b05c"), grnD = ramp("#18603c"),
    wood = ramp("#f4c488", 0.45), lead = ramp("#585070"), band = ramp("#ffd85a"), dark = flat("#251728"), YE = C("#ffc030");
  function build(t, S) {
    const ease = (k) => k * k * (3 - 2 * k);
    let off;
    if (t < 8) off = 22;
    else if (t < 16) off = 22 * (1 - ease((t - 8) / 8));
    else if (t < 36) off = 0;
    else off = 22 * ease((t - 36) / 12);
    const hex = [];
    for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + 0.25; hex.push([Math.cos(q) * 9.5, Math.sin(q) * 9.5]); }
    S.vpr(-20, -16, hex, grnD);
    S.vpr(-16, -13, hex, band);
    S.vpr(-13, 27, hex, grn, (x, y) => (Math.atan2(y, x) > 1.1 && Math.atan2(y, x) < 1.6 ? grnH : grn));
    S.cyl(0, 0, 27, 38, 8.6, 2.6, wood);
    S.cyl(0, 0, 38, 43, 2.6, 0.2, lead);
    // キャップ
    const flex = t >= 14 && t < 24 && t < 19 ? 0.8 : 0;
    const z0 = 24 + off, R = 10.6 + flex, slit = t >= 14 && t < 24 ? 1.7 : 0.9;
    S.cyl(0, 0, z0, z0 + 3, R + 1.2, R + 1.2, silH);
    S.cyl(0, 0, z0 + 3, z0 + 24, R, R, sil, (x, y, z) => {
      const q = Math.atan2(y, x), h = z - z0;
      if (Math.abs(q - 0.95) * R < slit && h < 14) return dark;
      if (h < 3.1 && h > 2) return silD;
      if (Math.abs(h - 17) < 0.8 || Math.abs(h - 20.5) < 0.8) return silD;
      // 走る光
      if (t >= 18 && t < 34 && Math.abs(q * R + h * 0.35 - (28 - (t - 18) * 2.2)) < 1.6) return flat("#ffffff");
      return q > 1.35 && q < 1.75 ? silH : sil;
    });
    S.ell(0, 0, z0 + 24, R, R, 4, sil);
    if (t >= 15 && t < 22) {
      const d = (t - 15) >> 1;
      for (const s of [-1, 1]) {
        const at = (r, z) => [s * r, -s * r, z];
        S.line(at(13 + d, 30), at(17 + d, 30), YE);
        S.line(at(12 + d, 36), at(15 + d, 40), YE);
        S.line(at(12 + d, 24), at(15 + d, 20), YE);
      }
    }
    S.spark([-19, 14, 46], t % 24 < 12 ? 2 : 1, C("#ffd85a"));
    S.spark([14, -20, 6], t % 24 < 12 ? 1 : 2, C("#ffd85a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pencil_cap_iso;
},
function(){
const bike_share_dock_iso = (() => {
  // 共有自転車の貸出ポート　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40.5, OY = 47, K = 0.585; // 原点の画面位置と拡大率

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

  const tl = ramp("#1cacb4"), pst = ramp("#8a94b4"), pstD = ramp("#5c6486"), tire = ramp("#3c3450"), rimC = ramp("#c8d0e0"), saddle = ramp("#3a2c48"),
    bask = ramp("#f4a030"), pad = ramp("#c0cade", 0.45), lineC = ramp("#f4f8ff", 0.3), G = flat("#48ff78"), R = flat("#ff4a48");
  function build(t, S) {
    const ease = (k) => k * k * (3 - 2 * k);
    let dx = 0;
    if (t >= 12 && t < 26) dx = 14 * ease((t - 12) / 14);
    else if (t >= 26 && t < 34) dx = 14;
    else if (t >= 34 && t < 46) dx = 14 * (1 - ease((t - 34) / 12));
    const open = t >= 8 && t < 46;
    S.box(-1, 0, 1, 24, 34, 1, pad, (x, y, z) => (z > 1.9 && (Math.abs(Math.abs(y) - 12) < 0.7) && x > -14 ? lineC : pad));
    const wheel = (x, y, rot) => S.rod([x, y - 1, 11], [x, y + 1, 11], 9, 9, tire, (lx, ly, lz) => {
      const d = Math.hypot(lx, ly);
      if (d > 6.8) return tire;
      if (d > 5.4) return rimC;
      if (d < 1.6) return rimC;
      const q = Math.atan2(lx, ly) - rot;
      return Math.abs(Math.sin(q * 2)) * d < 0.8 ? pst : null;
    });
    const bike = (x, y, rot) => {
      wheel(x - 9, y, rot); wheel(x + 12, y, rot);
      const bar = (a, b, r) => S.rod([x + a[0], y, a[1]], [x + b[0], y, b[1]], r * 1.25, r * 1.25, tl);
      bar([-9, 11], [-2, 20], 1.1); bar([-9, 11], [1, 11], 1.1); bar([1, 11], [-2, 20], 1.3);
      bar([1, 11], [9, 20], 1.6); bar([-2, 19], [8, 20], 1.3); bar([8, 23], [12, 11], 1.3);
      S.rod([x - 2, y, 20], [x - 3, y, 23], 0.9, 0.9, pst);
      S.box(x - 3.5, y, 23.6, 3, 1.6, 1, saddle);
      S.rod([x + 8, y, 22], [x + 7.5, y, 26], 0.9, 0.9, pst);
      S.rod([x + 7.5, y - 4, 26], [x + 7.5, y + 4, 26], 1, 1, saddle);
      S.box(x + 13, y, 22.5, 2.6, 2.8, 2.3, bask, (lx, ly, lz) => (lz > 24.6 ? ramp("#ffd070") : bask));
      S.ell(x + 1, y + 1.6, 11, 2.4, 1.2, 2.4, pst);
    };
    [-24, 0, 24].forEach((y, i) => {
      const lit = i === 2 && open;
      S.cyl(-17, y, 2, 24, 2.4, 2.4, pst);
      S.box(-17, y, 26, 3.4, 3.4, 2.6, pstD);
      S.box(-13.6, y, 26, 0.8, 1.6, 1.6, lit ? G : R);
      S.rod([-15, y, 14], [-11, y, 14], 1.3, 1.3, pstD);
      bike(i === 2 ? dx : 0, y, 0.4 + (i === 2 ? dx * 0.4 : 0));
    });
    if (t >= 8 && t < 16) S.spark([-13, 27, 30], t < 12 ? 3 : 2, C("#48ff78"));
    if (t >= 14 && t < 26) {
      for (let i = 0; i < 3; i++) S.line([dx - 20, 26, 8 + i * 6], [dx - 25, 26, 8 + i * 6], WHITE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bike_share_dock_iso;
},
function(){
const catoblepas_iso = (() => {
  // うつむく重頭獣カトブレパス　12fps・48コマ（アイソメトリック立体）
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
  const OX = 37.5, OY = 53, K = 0.908; // 原点の画面位置と拡大率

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
        const d = dep[i] + 6;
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

  const hide = ramp("#685078"), hideD = ramp("#4a3660"), mane = ramp("#3a2242"), maneH = ramp("#5a3a60"), horn = ramp("#ecdcb4", 0.45), muz = ramp("#a87c88"),
    hoof = ramp("#5a4440"), eye = flat("#ffd830"), pup = flat("#c83018"), ink = flat("#251728"), poi = ramp("#bc60f0", 0.45);
  function build(t, S) {
    const step = (a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
    const lift = step(6, 20) * (1 - step(36, 47));
    const br = Math.sin(t * TAU / 24), sw = 3 * Math.sin(t * TAU / 24);
    const hx = 22, hy = 3, hz = 12 + lift * 19;
    S.chain([[-20, 0, 27], [-27, sw * 0.5, 22], [-27, sw, 12]], 1.8, 1.3, hide);
    S.ell(-27, sw, 9, 2.6, 2.6, 4.5, mane);
    for (const s of [-1, 1]) {
      const c = s < 0 ? hideD : hide;
      for (const x of [-13, 6]) {
        S.chain([[x, s * 7.5, 18], [x + 1, s * 8, 3]], 4.4, 3, c);
        S.cyl(x + 1.5, s * 8, 0, 3.5, 3.8, 3.2, hoof);
      }
    }
    S.ell(-9, 0, 22 + br * 0.4, 14, 11, 11 + br * 0.4, hide);
    S.ell(3, 0, 24, 11.5, 11.5, 13, hide);
    for (let i = 0; i < 8; i++) {
      const x = -17 + i * 3.6, z = 32 + Math.sin(i / 7 * Math.PI) * 2 + (i > 4 ? 3 : 0) + br * 0.4;
      S.rod([x, 0, z - 2], [x - 2 + ((i + (t >> 3)) % 2), 0, z + 5], 2.8, 0.3, i % 3 ? mane : maneH);
    }
    // 首と頭
    S.chain([[7, 0, 25], [hx - 3, hy, hz + 3]], 8.5, 6.6, hide);
    for (const s of [-1, 1]) {
      S.chain([[hx - 2, hy + s * 5, hz + 6], [hx - 3, hy + s * 12, hz + 8], [hx - 1, hy + s * 12.5, hz + 15]], 2.6, 0.9, horn);
    }
    S.ell(hx, hy, hz, 8.8, 8.8, 8, hide);
    S.ell(hx + 7, hy + 1, hz - 4, 6.4, 6.6, 5, muz);
    for (const s of [-1, 1]) S.ell(hx + 12.8, hy + 1 + s * 2.6, hz - 3, 1, 1.2, 1.3, ink);
    S.ell(hx + 4.5, hy + 8, hz + 1, 2.4, 1.6, 1.8, eye);
    S.ell(hx + 5, hy + 9.4, hz + 0.8, 0.9, 0.8, 1.2, pup);
    S.ell(hx + 8.2, hy - 4, hz + 1.5, 1.6, 1.8, 1.8, eye);
    // ぼさぼさの前髪
    S.ell(hx + 1, hy, hz + 7, 7.5, 8, 4, mane);
    [[8, -6, 6], [9.5, -2.5, 8], [10, 1, 5], [9, 4.5, 8], [6.5, 7, 5], [3, 8.5, 7]].forEach(([x, y, l], i) => {
      const j = Math.sin(t * TAU / 16 + i);
      S.rod([hx + x * 0.6, hy + y * 0.8, hz + 8], [hx + x + j * 0.6, hy + y + j * 0.6, hz + 8 - l], 2, 0.3, i % 2 ? mane : maneH);
    });
    // 紫の息
    if (t >= 18 && t < 40) {
      for (let i = 0; i < 3; i++) {
        const k = (t - 18 - i * 4) / 14;
        if (k < 0 || k > 1) continue;
        const r = 2 + k * 2.6;
        S.ell(hx + 15 + k * 9 - i, hy + 3 + k * 6, hz - 5 - k * 8, r, r, r, poi);
      }
    }
    if (lift < 0.2 && t % 8 < 4) S.spark([hx - 2, hy + 16, hz + 14], 1, C("#8ad4ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return catoblepas_iso;
},
function(){
const water_seller_iso = (() => {
  // 鈴を鳴らす水売り　12fps・48コマ（アイソメトリック立体）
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
  const OX = 39, OY = 68, K = 0.958; // 原点の画面位置と拡大率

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

  const red = ramp("#c81c30"), redD = ramp("#92102a"), sk = ramp("#d4834c"), lth = ramp("#86461e"), lthD = ramp("#5c2c18"), brs = ramp("#eaac2c"),
    wtr = C("#54b4f0"), wtrH = C("#b4ecff"), beard = ramp("#f4f0ec", 0.4), hat = ramp("#dc6c24"), green = ramp("#2c9a68"), rope = ramp("#e0c088"), ink = flat("#251728"), FR = C("#f4c030");
  function build(t, S) {
    const shake = [0, 2, 0, -2][(t >> 1) % 4];
    const bob = t % 24 < 12 ? 0 : 0.8;
    // 足
    for (const s of [-1, 1]) {
      S.cyl(s * 5.5, 0, 2, 9, 2.8, 2.8, sk);
      S.ell(s * 5.5, 2, 2, 3.6, 5, 2.4, lthD);
    }
    // 背の革袋
    S.ell(-14, -3, 27 + bob, 8, 8.5, 11, lth, (x, y, z) => (Math.abs(x + 14 - (z - 27) * 0.25) < 0.8 ? lthD : lth));
    S.cyl(-14, -3, 37 + bob, 41 + bob, 2.6, 2, rope);
    // 衣
    S.cyl(0, 0, 7, 36, 13.5, 7.5, red, (x, y, z) => {
      if (z < 9.5) return Math.floor(Math.atan2(y, x) * 6 + 20) % 2 ? brs : red;
      if (z > 20 && z < 23.5) return brs;
      return Math.sin(Math.atan2(y, x) * 9) < -0.6 && z < 20 ? redD : red;
    });
    for (const q of [0.5, 1.1, 1.7, 2.3]) S.ell(Math.cos(q) * 11, Math.sin(q) * 11, 19, 1.8, 1.8, 2.4, brs);
    S.chain([[-10, -1, 30], [-4, 7, 27], [5, 8.5, 22]], 1.3, 1.3, lth);
    // 顔とひげ
    S.ell(0, 2, 43, 8.2, 8.2, 8.2, sk, (x, y, z) => {
      if (y > 6 && Math.abs(Math.abs(x - 0.6) - 3.2) < 1.1 && Math.abs(z - 44) < 1.5) return ink;
      if (y > 5 && Math.abs(z - 46.8) < 0.8 && Math.abs(Math.abs(x) - 3.2) < 2.2) return beard;
      return sk;
    });
    S.ell(0.6, 10.6, 42, 1.7, 1.7, 1.6, sk);
    S.ell(0, 7.6, 37.6, 6.6, 4, 4.8, beard, (x, y, z) => (Math.abs(z - 39) < 0.6 && Math.abs(x) < 2 ? red : beard));
    // 房つきの帽子
    S.cyl(0, 0, 52, 54, 13, 12, hat, (x, y, z) => (z > 53.9 && Math.abs(Math.hypot(x, y) - 10) < 0.8 ? green : hat));
    S.cyl(0, 0, 49, 59, 7.6, 5.4, red, (x, y, z) => (z > 54 && z < 55.8 ? brs : red));
    S.ell(0, 0, 60.5, 2.6, 2.6, 2.6, brs);
    for (let i = 0; i < 16; i++) {
      const q = i * TAU / 16, x = Math.cos(q) * 12.2, y = Math.sin(q) * 12.2, j = Math.sin(t * TAU / 24 + i) * 1.2;
      if (x + y < -6) continue;
      const end = [x + j, y - j, 48.5];
      S.line([x, y, 52], end, FR, 2);
      S.dot(end, i % 2 ? C("#e8343c") : C("#2c9a68"), 2); S.dot(end, i % 2 ? C("#e8343c") : C("#2c9a68"), 2, 0, 1);
    }
    // 注ぎ口・水・杯
    S.chain([[-13, 3, 30 + bob], [-10, 10, 28], [-4, 14, 27]], 1.8, 1.3, lth);
    S.ell(-3.5, 14, 27, 1.7, 1.7, 1.7, brs);
    for (let z = 25; z >= 19; z -= 0.8) {
      S.dot([-2.5, 14, z], Math.floor(z * 1.25 + t) % 3 === 0 ? wtrH : wtr, 5);
      S.dot([-2.5, 14, z], wtr, 5, 1, 0);
    }
    S.cyl(-2, 14, 11, 19, 2.6, 5.4, brs, (x, y, z) => (z > 18.9 && Math.hypot(x + 2, y - 14) < 4 ? flat("#54b4f0") : brs));
    S.cyl(-2, 14, 9, 11, 3.4, 2, brs);
    S.chain([[-9, 1, 31], [-10, 9, 21], [-4, 13, 14]], 3, 2.4, red);
    S.ell(-2, 14.5, 13.5, 2.6, 2.6, 2.6, sk);
    S.dot([-3 + (t % 4), 14, 21 - (t % 3)], wtrH, 8);
    // 鈴を持つ手
    S.chain([[8, 1, 32], [15, 4, 27], [17, 6, 36]], 3.2, 2.6, red);
    S.ell(17.5, 6.5, 38, 2.8, 2.8, 2.8, sk);
    const bx = 17.5 + shake, by = 6.5 - shake * 0.5;
    S.cyl(bx, by, 28, 35, 5.2, 2, brs, (x, y, z) => (z < 29.6 ? lth : brs));
    S.ell(bx - shake * 0.6, by, 26.5, 1.6, 1.6, 1.6, brs);
    if ((t >> 1) % 2 === 1) {
      const s = shake > 0 ? 1 : -1;
      S.line([17 + s * 8, 6 - s * 4, 34], [17 + s * 10, 6 - s * 5, 37], C("#ffc030"));
      S.line([17 + s * 8, 6 - s * 4, 28], [17 + s * 10, 6 - s * 5, 26], C("#ffc030"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return water_seller_iso;
},
function(){
const smart_ring_iso = (() => {
  // 健康を測るスマートリング　12fps・48コマ（アイソメトリック立体）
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
  const OX = 36.5, OY = 59.5, K = 0.775; // 原点の画面位置と拡大率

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
        const d = dep[i] + 7;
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

  const bk = ramp("#342c48", 0.5), bkH = ramp("#8a80ac", 0.45), bkM = ramp("#544a70"), on = ramp("#70ff90", 0.4), off = ramp("#0e6a3c"),
    pk = ramp("#ff4a70"), G = C("#20c060"), GH = C("#70ff90"), GD = C("#0e6a3c");
  function build(t, S) {
    const beat = t % 24;
    const big = beat < 3 ? 1 : beat >= 5 && beat < 8 ? 0.6 : 0;
    const R = 19;
    for (let i = 0; i < 60; i++) {
      const q = i * TAU / 60, x = Math.cos(q) * R, y = Math.sin(q) * R;
      for (const z of [6, 10]) {
        S.ell(x, y, z, 5, 5, 5, bk, (lx, ly, lz, nx, ny, nz) => {
          const d = Math.atan2(ly, lx) - 1.95;
          if (Math.hypot(lx, ly) > R + 3 && Math.abs(d) < 0.13) return bkH;
          if (nz > 0.9 && Math.abs(Math.hypot(lx, ly) - R - 0.5) < 1) return bkM;
          return bk;
        });
      }
    }
    // 内側の緑の光点
    [-2.95, -2.36, -1.77].forEach((q, i) => {
      const lit = (Math.floor(t / 6) + i) % 2 === 0;
      const x = Math.cos(q) * (R - 4.6), y = Math.sin(q) * (R - 4.6);
      S.ell(x, y, 9.5, 2.3, 2.3, 2.3, lit ? on : off);
      if (lit) { S.dot([x + 1.5, y + 1.5, 10], WHITE, 3); S.dot([x + 4, y + 4, 7], GH, 6); S.dot([x + 6, y + 6, 4], G, 6); }
    });
    // 心拍の波（斜めの面に沿って流れる）
    const wave = (i) => {
      const k = ((i - t) % 24 + 24) % 24;
      return [0, 0, 0, 0, 0, 1, 2, 1, 0, 0, -2, 9, -5, -1, 0, 0, 0, 2, 3, 2, 0, 0, 0, 0][k];
    };
    for (let i = 0; i < 40; i++) {
      const p = (j) => { const x = -22 + j * 1.1; return [x, -x - 4, 30 + wave(j) * 1.15]; };
      S.line(p(i), p(i + 1), i < 5 || i > 34 ? GD : G);
    }
    // ハート
    const s = 1 + big * 0.18, hz = 48;
    const half = [[0, -9], [9, 0], [9.5, 4], [7.5, 7], [4.5, 8], [1.5, 6.5], [0, 4.5]];
    for (const d of [-1, 1]) S.fpr(-6, -1, half.map(([x, z]) => [d * x * s, hz + z * s]), pk);
    S.dot([-5, -1, hz + 4], WHITE); S.dot([-5, -1, hz + 4], WHITE, undefined, 1, 0); S.dot([-5, -1, hz + 4], WHITE, undefined, 0, 1);
    if (big > 0) { S.spark([-15, 8, hz + 4], 2, pk[2]); S.spark([8, -17, hz + 4], 2, pk[2]); }
    else { S.dot([-15, 8, hz + 4], pk[3]); S.dot([8, -17, hz + 4], pk[3]); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return smart_ring_iso;
},
function(){
const attic_skylight_iso = (() => {
  // 天窓の屋根裏部屋　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 49, K = 0.575; // 原点の画面位置と拡大率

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

  const wallA = ramp("#584470"), wallAd = ramp("#3c2a48"), wallB = ramp("#66507c"), wallBd = ramp("#483458"), beam = ramp("#844628"), beamH = ramp("#ac6c38"),
    beamD = ramp("#5c2e1e"), flr = ramp("#8a5434"), flrD = ramp("#6a3e2c"), moon = flat("#fff4b8"), moonFloor = flat("#b08c90"),
    rugR = flat("#c43c48"), rugC = flat("#f0d8a8"), rugB = flat("#2c8a94"), rugY = flat("#f0a840"), bookG = ramp("#3c8c5c"), bookY = ramp("#d0a040"),
    sky = [flat("#1c2c70"), flat("#2c4494"), flat("#4464b4")], starD = flat("#7c9cd8"), starW = flat("#ffffff");
  function build(t, S) {
    const w = t * TAU / 48;
    // 床（月光と敷物）
    S.box(0, 0, -3, 28, 28, 3, flrD, (x, y, z) => {
      if (z < -0.1) return flrD;
      const r = Math.hypot(x - 3, y - 5);
      if (r < 15) return r > 12 ? rugR : r > 9 ? rugC : r > 6 ? rugB : r > 3 ? rugC : rugY;
      const u = x + (y + 28) * 0.15;
      if (y < 2 && u > -16 && u < 5 && Math.abs(u + 5.5) > 1 && Math.abs(y + 12) > 1) return moonFloor;
      return Math.abs(((y % 8) + 8) % 8 - 4) < 0.6 ? flrD : flr;
    });
    // 左奥の低い壁
    S.box(-29.5, 0, 13, 1.5, 28, 16, wallA, (x, y) => (Math.abs(((y % 9) + 9) % 9 - 4.5) < 0.6 ? wallAd : wallA));
    S.rod([-28, -28, 29], [-28, 28, 29], 2, 2, beam);
    // 右奥の切妻の壁と天窓
    const gable = [[-31, -3], [28, -3], [28, 29], [0, 49], [-31, 29]];
    S.fpr(-31, -28, gable, wallB, (x, y, z) => {
      if (y > -28.1) {
        const dx = x + 1, h = z - 24 - dx * 0.0;
        if (Math.abs(dx) < 11 && Math.abs(h) < 11) {
          if (Math.abs(dx) > 9 || Math.abs(h) > 9) return beamH;
          if (Math.abs(dx) < 0.8 || Math.abs(h) < 0.8) return beam;
          if (Math.hypot(dx + 4.5, h - 4.5) < 4 && Math.hypot(dx + 6.4, h - 5.6) > 3.4) return moon;
          const stars = [[4, 6], [6, -3], [-6, -5], [2.5, -6.5], [7, 3]];
          for (let i = 0; i < stars.length; i++) {
            const k = Math.sin(w * 2 + i * 2.1), d = Math.abs(dx - stars[i][0]) + Math.abs(h - stars[i][1]);
            if (d < 0.9 + (k > 0.7 ? 1 : 0)) return k > 0.2 ? starW : starD;
          }
          return sky[h > 3 ? 0 : h > -4 ? 1 : 2];
        }
      }
      return Math.abs(((x % 9) + 9) % 9 - 4.5) < 0.6 ? wallBd : wallB;
    });
    S.rod([-30, -27, 29], [0, -27, 49], 2.3, 2.3, beam);
    S.rod([0, -27, 49], [28, -27, 29], 2.3, 2.3, beam);
    S.rod([-28, -28, -2], [-28, -28, 30], 2.2, 2.2, beamD);
    S.rod([27, -28, -2], [27, -28, 30], 2.2, 2.2, beamD);
    S.rod([-28, 27, -2], [-28, 27, 30], 2.2, 2.2, beamD);
    // 木箱と本
    const crate = (x, y, z, h) => S.box(x, y, z + h, h, h, h, beam, (lx, ly, lz) => {
      const u = Math.abs(lx - x) > h - 0.2 ? ly - y : lx - x, v = lz - z - h, top = lz > z + 2 * h - 0.2;
      if (top) return Math.abs(lx - x) > h - 1.6 || Math.abs(ly - y) > h - 1.6 ? beamH : beam;
      if (Math.abs(u) > h - 1.6 || Math.abs(v) > h - 1.6) return beamH;
      return Math.abs(u - v) < 1.1 ? beamD : beam;
    });
    crate(-20, -20, 0, 6.5);
    crate(-19, -19, 13, 4.5);
    crate(-20, 14, 0, 5.5);
    S.box(-20, 14, 12.4, 4.4, 3.4, 1.4, bookG);
    S.box(-19.4, 14.4, 15, 3.8, 3, 1.2, bookY);
    crate(19, -21, 0, 5);
    // 舞う埃
    for (let i = 0; i < 9; i++) {
      const z = 3 + ((i * 7 + t * (i % 2 ? 0.5 : -0.5)) % 24 + 24) % 24;
      const x = -10 + (i * 7) % 23 + Math.sin(w * 2 + i) * 1.5;
      const y = -20 + (i * 11) % 29;
      S.dot([x, y, z], i % 3 === 0 ? C("#fff8d0") : C("#c8c0e0"), 2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return attic_skylight_iso;
},
function(){
const river_delta_iso = (() => {
  // 枝分かれする三角州　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 38.5, K = 0.531; // 原点の画面位置と拡大率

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
        const d = dep[i] + 7;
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

  const sea = ramp("#2c80d0"), seaD = ramp("#1c5cac"), seaL = ramp("#50a8e8"), sand = ramp("#f0d490", 0.4), sandD = ramp("#d4ac64"),
    land = ramp("#48a044"), landL = ramp("#74c04c"), landD = ramp("#2c7c3a"), tree = ramp("#2c7c3a"), treeL = ramp("#74c04c"), FL1 = C("#a8e0fc"), FL2 = C("#dcf6ff"), bird = ramp("#ffffff", 0.3);
  // 奥の角を上流にして手前へ広がる扇形
  const coast = [[-30, -30], [-10, -30], [0, -22], [12, -20], [24, -14], [30, -3], [22, 4], [27, 17], [15, 16], [18, 27], [6, 23], [-2, 30], [-11, 23], [-22, 27], [-20, 10], [-28, -2], [-30, -10]];
  const rivers = [
    [[-28, -28], [-19, -22], [-18, -17], [-13, -13]],
    [[-13, -13], [-13, 0], [-18, 9], [-15, 27]],
    [[-13, -13], [-6, -2], [-8, 9], [-3, 30]],
    [[-13, -13], [-2, -6], [4, 6], [13, 10], [23, 22]],
    [[-13, -13], [0, -13], [9, -5], [18, -4], [31, 4]],
    [[-2, -6], [3, -10], [15, -14], [26, -20]]
  ];
  const inside = (p, x, y) => {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  };
  const inner = coast.map(([x, y]) => [-30 + (x + 30) * 0.91, -30 + (y + 30) * 0.91]);
  const segs = [];
  rivers.forEach((r, i) => {
    let d = i === 0 ? 0 : i === 5 ? 36 : 24;
    for (let j = 1; j < r.length; j++) {
      const ax = r[j - 1][0], ay = r[j - 1][1], bx = r[j][0], by = r[j][1], l = Math.hypot(bx - ax, by - ay);
      segs.push([ax, ay, bx - ax, by - ay, l, d, i === 0 ? 3.2 : 2.4]);
      d += l;
    }
  });
  function build(t, S) {
    const w = t * TAU / 24;
    const river = (x, y) => {
      for (const [ax, ay, dx, dy, l, d, th] of segs) {
        const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (l * l)));
        const e = Math.hypot(x - ax - dx * k, y - ay - dy * k);
        if (e < th) {
          const f = (((d + k * l - t) % 12) + 12) % 12;
          return e < th * 0.55 && f < 4 ? flat("#a8e0fc") : seaD;
        }
      }
      return null;
    };
    S.box(0, 0, -3, 32, 32, 4, seaD, (x, y, z) => {
      if (z < 0.9) return z < -3 ? seaD : sea;
      const v = x + y + Math.sin((x - y) * 0.22) * 3;
      if (((v - t * 0.5) % 12 + 12) % 12 < 1.2 && v > 14) return seaL;
      return river(x, y) || (v > 30 ? seaD : sea);
    });
    S.box(0, 0, 2, 31, 31, 1, sandD, (x, y, z) => (z > 2.9 && inside(coast, x, y) ? river(x, y) || sand : null));
    S.box(0, 0, 3.6, 31, 31, 1, landD, (x, y, z) => {
      if (z < 4.5 || !inside(inner, x, y) || river(x, y)) return null;
      const n = Math.sin(x * 0.35 + y * 0.15) + Math.sin(y * 0.4 - x * 0.12);
      return n > 1 ? landL : n < -0.9 ? landD : land;
    });
    [[-25, -15], [-14, -27], [-22, -2], [3, -18], [10, 1], [-10, 18], [19, -10]].forEach(([x, y], i) => {
      S.ell(x, y, 6.8, 2.1, 2.1, 2.6, i % 3 ? tree : treeL);
    });
    // 寄せる波
    const off = Math.sin(w) * 1.8;
    for (const [x, y, n, ph] of [[2, 30, 8, 1], [14, 26, 7, -1], [27, 17, 8, 1], [28, 2, 6, -1], [-22, 29, 6, -1], [29, -14, 6, 1]]) {
      for (let k = 0; k < n; k++) {
        const lift = k > 0 && k < n - 1 ? 0.7 : 0;
        S.dot([x + (k - n / 2) * 0.9 + off * ph + lift, y - (k - n / 2) * 0.9 + off * ph + lift, 1.6], k === 0 || k === n - 1 ? FL1 : WHITE, 3);
      }
    }
    for (let i = 0; i < 2; i++) {
      const x = 6 + i * 16 + Math.sin(t * TAU / 48 + i * 2) * 3, y = -24 + i * 4, z = 16 + i * 3, f = (t >> 2) % 2;
      S.dot([x, y, z], WHITE);
      for (const d of [1, 2]) { S.dot([x, y, z], WHITE, undefined, -d, -f); S.dot([x, y, z], WHITE, undefined, d, -f); }
      S.dot([x, y, z], C("#f4a030"), undefined, 0, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return river_delta_iso;
},
function(){
const ojo_de_dios_iso = (() => {
  // 神の目の毛糸飾り　12fps・48コマ（アイソメトリック立体）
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
  const OX = 39, OY = 67, K = 0.767; // 原点の画面位置と拡大率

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

  const wood = ramp("#b87c40"), woodH = ramp("#e0ac68"), gld = ramp("#ffd85a", 0.45);
  const yarn = ["#ffd83c", "#e0343c", "#1cb0c4", "#f48420", "#7440d0", "#2cb050", "#ec3c9c"].map((h) => ramp(h, 0.45));
  const yarnH = ["#fff6a0", "#ff8a70", "#8cf0e8", "#ffc060", "#b890ff", "#98ec80", "#ff9cd0"].map((h) => ramp(h, 0.3));
  function build(t, S) {
    const th = t / 48 * Math.PI / 2, lit = Math.floor(t / 4) % 7;
    const P = (r, i) => [Math.cos(th + i * Math.PI / 2) * r, Math.sin(th + i * Math.PI / 2) * r];
    for (let i = 0; i < 4; i++) {
      const [x, z] = P(31, i);
      S.rod([0, -1, 40], [x, -1, 40 + z], 1.7, 1.7, wood);
    }
    // 中心ほど手前に盛り上がる毛糸の段
    for (let n = 6; n >= 0; n--) {
      const r = (n + 1) * 3.8, depth = 1.5 + (6 - n) * 1.15;
      S.fpr(-2, depth, [0, 1, 2, 3].map((i) => { const q = P(r, i); return [q[0], 40 + q[1]]; }), yarn[n], (x, y, z) => {
        const c = Math.cos(th), s = Math.sin(th), u = x * c + (z - 40) * s, v = -x * s + (z - 40) * c;
        const across = u * v >= 0 ? u - v : u + v;
        const stripe = ((across % 3.4) + 3.4) % 3.4 < 0.9;
        if (n === lit) return stripe ? yarn[n] : yarnH[n];
        return stripe && y > depth - 0.1 ? ramp2[n] : yarn[n];
      });
    }
    S.ell(0, 9.6, 40, 2.2, 1.4, 2.2, gld);
    for (let i = 0; i < 4; i++) {
      const [x, z] = P(31, i), sw = Math.sin(t * TAU / 24 + i * 1.6) * 1.4;
      S.ell(x, -1, 40 + z, 3, 3, 3, yarn[1]);
      S.cyl(x + sw, -1, 40 + z - 11, 40 + z - 1, 4.4, 1.2, yarn[2], (lx, ly, lz) => (Math.floor(Math.atan2(ly + 1, lx - x - sw) * 4 + 20) % 2 ? yarn[2] : yarnH[2]));
      S.cyl(x + sw * 0.3, -1, 40 + z - 4, 40 + z - 2, 2.4, 2, gld);
    }
    const k = Math.floor(t / 8) % 3;
    S.spark([[-22, 10, 64], [20, -12, 66], [22, -14, 18]][k], t % 8 < 4 ? 2 : 1, C("#ffe070"));
  }
  const ramp2 = ["#eaac2c", "#b81c30", "#14889c", "#cc6418", "#5a2ca8", "#1c8a40", "#c42478"].map((h) => ramp(h, 0.45));

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ojo_de_dios_iso;
}
]);
