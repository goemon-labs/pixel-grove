window.pixelBatch("4431-iso",[
function(){
const cave_temple_iso = (() => {
  // 石窟寺院　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 38.2, OY = 55.8, K = 0.85;
  const rock = ramp("#955530"), rockDk = ramp("#6e3a22"), rockHi = ramp("#bd7a44"), stone = ramp("#d09a62", 0.5), stoneHi = ramp("#e8bc80", 0.45);
  const dark = flat("#161020"), f0 = flat("#7a4312"), f1 = flat("#b8741a"), f2 = flat("#e8a52a"), f3 = flat("#ffd04a"), f4 = flat("#fff29a");
  const sand = flat("#ead9bd"), sandDk = ramp("#cdb79a", 0.35), crack = flat("#4a2418");

  function build(t, S) {
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(t / 2) % 8];
    const strata = (x, y, z) => {
      const n = Math.sin(x * 0.33 + z * 0.17) + Math.sin(z * 0.6 - y * 0.2);
      if ((((z + Math.sin(x * 0.2) * 2) % 9) + 9) % 9 < 1) return rockDk;
      return n > 1.1 ? rockHi : n < -1.1 ? rockDk : rock;
    };
    // 岩壁
    S.fpr(-17, 2, [[-25, 0], [25, 0], [23, 28], [14, 40], [-10, 42], [-22, 30]], rock, strata);
    S.ell(-12, -8, 33, 13, 10, 12, rock, strata);
    S.ell(9, -9, 36, 14, 9, 10, rock, strata);
    S.ell(20, -7, 20, 9, 9, 16, rock, strata);
    S.ell(-22, -6, 14, 7, 8, 14, rock, strata);
    S.ell(-22, 4, 3, 6, 6, 5, rockHi, strata);
    S.ell(23, 4, 3, 5.5, 5.5, 4.5, rock, strata);
    // 彫り込まれた奥の壁と入口
    S.box(0, 2.6, 15, 17, 1, 15, rockDk, (x, y, z, nx, ny) => {
      if (ny < 0.9) return rockDk;
      const door = Math.abs(x) < 7.5 && z < 17 + Math.sqrt(Math.max(0, 56 - x * x));
      if (!door) return rockDk;
      const r = Math.hypot(x / (1 + fl * 0.06), (z - 4) / 1.8);
      return r < 2.2 ? f3 : r < 3.6 ? f2 : r < 5 ? f1 : r < 6.4 ? f0 : dark;
    });
    // 灯の炎
    S.cyl(0, 5, 2, 5, 3.6, 2.6, rockDk);
    S.rod([0, 5, 5], [0, 5, 12 + fl], 2.6, 0, f2);
    S.rod([0, 6, 5], [0, 6, 9 + fl * 0.6], 1.6, 0, f4);
    // 階段
    S.box(0, 8, 1.2, 19, 5, 1.2, stone);
    S.box(0, 7, 3, 16.5, 3.6, 0.8, stoneHi);
    // 柱
    for (const x of [-13.5, -8, 8, 13.5]) {
      S.box(x, 8, 4.8, 2.6, 2.6, 1.2, stoneHi);
      S.cyl(x, 8, 6, 26, 2.1, 1.8, stone, (lx, ly) => (Math.floor(Math.atan2(ly - 8, lx - x) * 3.5 + 20) % 2 ? stone : stoneHi));
      S.box(x, 8, 26.8, 2.6, 2.6, 1.2, stoneHi);
    }
    // まぐさと破風
    S.box(0, 7.5, 30, 18, 4, 2, stoneHi, (x, y, z, nx, ny) => (ny > 0.9 && Math.abs(((x + 30) % 5) - 2.5) < 0.9 && z < 30.5 ? rockDk : stoneHi));
    S.fpr(3.6, 10.5, [[-18, 32], [18, 32], [0, 45]], stone, (x, y, z, nx, ny, nz) => (ny > 0.9 && z > 33.5 && 1 - Math.abs(x) / 18 - (z - 32) / 13 > 0.14 ? rock : stoneHi));
    // 丸窓
    S.ell(0, 10.6, 37, 4.6, 1.2, 4.6, stoneHi, (x, y, z) => {
      const d = Math.hypot(x, z - 37);
      if (d > 3) return stoneHi;
      if (Math.abs(x) < 0.6 || Math.abs(z - 37) < 0.6) return rockDk;
      return fl === 2 ? f4 : f3;
    });
    S.wire([[-21, 4, 30], [-18, 4, 24], [-20, 4, 17]], crack, 6);
    // こぼれる砂
    for (const [sx, sy, sz, off] of [[-23, 6, 26, 0], [23, 7, 22, 20]]) {
      for (let k = 0; k < 9; k++) {
        const s = (t + off + k * 2) % 48;
        if (s < 24) {
          const z = sz - s * (sz - 4) / 24;
          S.dot([sx + ((k * 3) % 3) - 1, sy, z], k % 2 ? f4 : sand, 8);
          S.dot([sx + ((k * 3) % 3) - 1, sy, z + 1], sandDk, 8);
        }
      }
      S.cyl(sx, sy + 3, 0, 4, 4.5, 0.5, sandDk);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cave_temple_iso;
},
function(){
const rear_cart_rickshaw_iso = (() => {
  // リヤカー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 56.1, K = 0.851;
  const green = ramp("#2f9a52"), greenHi = ramp("#62c45a"), greenDk = ramp("#1d6b46"), leaf = ramp("#b5e87a", 0.45);
  const tire = ramp("#463c56"), metal = ramp("#949db8"), metalDk = ramp("#646c8c"), daikon = ramp("#fbf0d8", 0.4), red = ramp("#d02432"), wood = ramp("#955530");
  const creamX = ramp("#ead9bd", 0.45), dust = flat("#949db8"), white = flat("#ffffff");

  function build(t, S) {
    const ph = t * TAU / N, spin = ph * 0.75;
    const hop = k => Math.abs(Math.sin(ph * 4 + k * 1.3)) * 2.2;
    const wheel = y => {
      const R = 12.5, pts = [];
      for (let k = 0; k <= 30; k++) { const a = k * TAU / 30; pts.push([-5 + Math.cos(a) * R, y, 13 + Math.sin(a) * R]); }
      S.chain(pts, 2.2, 2.2, tire, null, 2);
      for (let k = 0; k < 8; k++) {
        const a = spin + k * TAU / 8;
        S.rod([-5, y, 13], [-5 + Math.cos(a) * (R - 1), y, 13 + Math.sin(a) * (R - 1)], 0.75, 0.75, metal);
      }
      S.ell(-5, y + 0.6, 13, 3, 2.2, 3, metal);
      S.ell(-5 + Math.cos(spin) * (R - 0.4), y + 1.8, 13 + Math.sin(spin) * (R - 0.4), 1.2, 1.2, 1.2, white);
    };
    wheel(-13);
    // 緑の荷台（底と四方の枠）
    S.box(-2, 0, 17, 19, 11, 1.5, greenDk);
    const slat = (x, y, z) => (((x + 40) % 9) < 1.2 ? greenDk : z > 25.4 ? leaf : green);
    S.box(-2, -10.4, 22, 19, 1.3, 5, green, slat);
    S.box(-20.2, 0, 22, 1.3, 11.6, 5, green, slat);
    S.box(16.2, 0, 22, 1.3, 11.6, 5, greenHi, slat);
    // 野菜
    const veg = (x, y, z, k) => {
      const h = hop(k);
      S.rod([x, y, z + h], [x + 19, y + 2, z + h + 1], 4, 1.2, daikon, (lx, ly, lz) => (lz % 5 < 0.8 ? creamX : daikon));
      S.ell(x, y, z + h, 3.4, 4, 4, daikon);
      for (const [dx, dy, dz, m] of [[-7, -3, 7, green], [-9, 1, 3, greenHi], [-4, 2, 9, leaf]]) {
        S.rod([x - 1, y, z + h], [x + dx, y + dy, z + h + dz], 1.2, 2.8, m);
      }
    };
    veg(-14, -6, 30, 0);
    veg(-12, 4, 27, 1);
    const d = hop(2);
    S.ell(7, -3, 29 + d, 8, 8, 7.5, greenHi, (x, y, z) => (Math.abs(Math.sin((x - y) * 0.45 + z * 0.3)) < 0.18 ? leaf : greenHi));
    S.ell(2, 6, 25 + hop(3), 4, 4, 3.6, red);
    S.ell(10, 6, 24 + hop(4), 3.6, 3.6, 3.3, red);
    S.dot([2, 7, 29 + hop(3)], flat("#62c45a"), 4);
    S.box(-2, 10.4, 21, 19, 1.3, 4, green, slat);
    // 引き手の枠と支え脚
    for (const y of [-7.5, 7.5]) S.rod([16, y, 19], [31, y, 22], 1.3, 1.3, metal);
    S.rod([31, -7.5, 22], [31, 7.5, 22], 1.5, 1.5, metal);
    S.rod([31, 6.5, 22], [31, 9.5, 22], 2.1, 2.1, tire);
    S.rod([22, 6, 19], [23, 7, 2], 1.3, 1.3, metalDk);
    S.box(23, 7, 1.2, 3, 3, 1.2, tire);
    wheel(13.5);
    // 路面の土ぼこり
    for (let k = 0; k < 3; k++) {
      const s = (t * 2 + k * 8) % 24;
      if (s < 12) S.stamp([-19 - s * 0.6, 14, 2 + k], ["aa", "aa"], { a: dust }, 4);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rear_cart_rickshaw_iso;
},
function(){
const ice_cream_van_iso = (() => {
  // アイス移動販売車　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 38.2, OY = 60.8, K = 0.859;
  const pink = ramp("#ec6e9c"), pinkDk = ramp("#c4487c"), pinkHi = ramp("#ff9dba"), cream = ramp("#fbf0d8", 0.4), creamDk = ramp("#ead9bd", 0.45);
  const cone = ramp("#e8a52a"), coneDk = ramp("#b8741a"), glass = ramp("#62b4ee"), glassHi = ramp("#b8e6ff", 0.35), tire = ramp("#2c2438", 0.4), metal = ramp("#c6cee0", 0.45);
  const red = ramp("#d02432"), inside = ramp("#463c56"), mint = ramp("#5fe0c4"), lamp = ramp("#ffd04a");
  const white = flat("#ffffff"), gold = flat("#fff29a");

  function build(t, S) {
    const ph = t * TAU / N, bob = Math.abs(Math.sin(ph * 3)) * 1.5, sw = Math.sin(ph * 2) * 2.4;
    const wheel = (x, y, out) => {
      S.rod([x, y - 2.5, 6], [x, y + 2.5, 6], 6, 6, tire);
      S.ell(x, y + 2.6, 6, 2.8, 1, 2.8, metal);
      if (out) S.dot([x + Math.cos(ph * 3) * 4.2, y + 4, 6 + Math.sin(ph * 3) * 4.2], white, 3);
    };
    wheel(-13, -10, false); wheel(15, -10, false);
    const paint = (x, y, z) => {
      const h = z - bob;
      if (h < 12.5) return pinkDk;
      if (h < 17) return pink;
      if (h < 19.4) return (((x + 40) % 6) < 3 ? cream : pinkHi);
      return cream;
    };
    // 車体（丸い箱形）
    S.vpr(6 + bob, 28 + bob, [[-22, -8], [-18, -11.5], [13, -11.5], [18, -8], [18, 8], [13, 11.5], [-18, 11.5], [-22, 8]], cream, paint);
    S.vpr(28 + bob, 31 + bob, [[-20, -7], [-16, -10], [11, -10], [15, -7], [15, 7], [11, 10], [-16, 10], [-20, 7]], pinkHi);
    // 運転席の鼻先
    S.ell(17, 0, 14 + bob, 10, 11, 9, cream, (x, y, z) => (x < 16 ? null : paint(x, y, z)));
    // 前面の窓
    S.fpr(-9, 9, [[17.6, 19 + bob], [23.6, 19 + bob], [18.6, 27 + bob], [17.6, 27 + bob]], glass,
      (x, y, z) => (Math.abs(y + (z - bob - 23) - 3) < 1.1 ? glassHi : glass));
    for (const y of [-6.5, 6.5]) S.ell(26, y, 12.5 + bob, 2, 2.4, 2.4, lamp);
    S.box(26.5, 0, 7.5 + bob, 2, 9.5, 1.8, metal);
    S.box(-22.6, 0, 7.5 + bob, 1.6, 9.5, 1.8, metal);
    // 側面の販売窓
    S.box(-4, 11.6, 21.5 + bob, 12.5, 0.6, 5, inside);
    for (const [x, m] of [[-11, cream], [-4, pinkHi], [3, mint]]) {
      S.rod([x, 13.4, 16.6 + bob], [x, 13.4, 20 + bob], 0.5, 2, cone);
      S.ell(x, 13.4, 21.4 + bob, 2.6, 2.4, 2.4, m);
    }
    S.box(-4, 12.8, 17 + bob, 13.5, 1.6, 1, creamDk);
    for (let k = 0; k < 7; k++) {
      const x = -16 + k * 4, m = k % 2 ? cream : red;
      S.vpr(27 + bob, 28.6 + bob, [[x, 11], [x + 4, 11], [x + 4, 16], [x, 16]], m);
      S.ell(x + 2, 16, 27 + bob, 2, 1, 1.8, m);
    }
    // 運転席側の窓
    S.box(13, 11.8, 23 + bob, 3, 0.5, 3.6, glass, (x, y, z) => (Math.abs((x - 13) + (z - bob - 23)) < 1 ? glassHi : glass));
    // 屋根の巨大ソフトクリーム
    const z0 = 31 + bob;
    S.cyl(-5, 0, z0, z0 + 11, 2.6, 7.6, cone, (x, y, z) => {
      const u = Math.atan2(y, x + 5) * 6;
      return (((u + z * 0.8) % 3 + 3) % 3 < 0.8 || ((u - z * 0.8) % 3 + 3) % 3 < 0.8) ? coneDk : cone;
    });
    S.ell(-5 + sw * 0.2, -sw * 0.2, z0 + 13, 9, 9, 4.2, cream);
    S.ell(-5 + sw * 0.5, -sw * 0.5, z0 + 17.5, 7, 7, 3.8, cream);
    S.ell(-5 + sw * 0.8, -sw * 0.8, z0 + 21.5, 4.8, 4.8, 3.4, cream);
    S.rod([-5 + sw * 0.8, -sw * 0.8, z0 + 23], [-5 + sw * 1.4, -sw * 1.4, z0 + 29], 2.8, 0, cream);
    for (const [x, y, z, m] of [[-9, 8, 14, "#d02432"], [1, 7, 13, "#3a7bd5"], [-6, 6, 18, "#62c45a"], [0, 4, 18.6, "#ec6e9c"], [-3, 4, 22, "#d02432"]]) {
      S.stamp([x + sw * z / 30, y - sw * z / 30, z0 + z], ["aa"], { a: flat(m) }, 4);
    }
    wheel(-13, 11.5, true); wheel(15, 11.5, true);
    if (t % 24 < 8) S.spark([14, -10, z0 + 20], t % 24 < 4 ? 2 : 3, gold);
    if ((t + 12) % 24 < 8) S.spark([-22, 10, z0 + 12], 2, flat("#ff9dba"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ice_cream_van_iso;
},
function(){
const threshing_comb_iso = (() => {
  // 千歯こき　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 56.8, K = 0.984;
  const wood = ramp("#955530"), woodHi = ramp("#bd7a44"), woodDk = ramp("#6e3a22"), iron = ramp("#949db8"), ironHi = ramp("#c6cee0"), rope = ramp("#6e3a22");
  const straw = ramp("#e8a52a", 0.45), strawHi = ramp("#ffd04a", 0.45), ear = ramp("#ffd04a", 0.5);
  const grain = flat("#ffd04a"), grainHi = flat("#fff29a"), grainDk = flat("#b8741a");

  function build(t, S) {
    const ph = t * TAU / N, pull = (1 - Math.cos(ph * 2)) / 2;
    // 脚（奥）
    for (const x of [-15, 15]) S.rod([x, -3, 22], [x * 1.25, -13, 1.5], 2.2, 2.2, woodDk);
    // 落ちた籾の山
    S.cyl(2, 6, 0, 7, 11, 1, straw, (x, y, z) => (Math.sin(x * 2.1 + y * 1.3) + Math.sin(y * 2.7 - z) > 0.7 ? strawHi : straw));
    for (const x of [-15, 15]) S.rod([x, 3, 22], [x * 1.25, 13, 1.5], 2.5, 2.5, wood);
    S.rod([-18, 9, 9], [18, 9, 9], 1.6, 1.6, woodHi);
    // 台
    S.box(0, 0, 23, 21, 6, 2.8, woodHi, (x, y, z) => (z < 21.4 ? woodDk : Math.abs(y - 1.5) < 0.5 && Math.abs(x % 13) > 3 ? wood : woodHi));
    // 鉄の歯
    for (let k = 0; k < 10; k++) {
      const x = -16.2 + k * 3.6;
      S.box(x, 0, 30, 0.95, 1.6, 5, k % 2 ? iron : ironHi);
      S.rod([x, 0, 35], [x, 0, 40], 1.2, 0.2, ironHi);
    }
    for (const x of [-19, 19]) S.ell(x, 4, 26, 1.2, 1.2, 1, ironHi);
    // 稲束（穂先を歯の向こうへ通し、手前へ引く）
    const shift = (pull - 0.5) * 11;
    const hold = [3, 15 + shift, 41 - pull * 2];
    for (let k = 0; k < 5; k++) {
      const tip = [-13 + k * 5, -10 + shift + (k % 2) * 2, 33 + (k % 3) * 2];
      S.chain([hold, [(hold[0] + tip[0]) / 2, 2 + shift, 41 - pull * 3], tip], 1.3, 1, k % 2 ? straw : strawHi, null, 1.1);
      for (let j = 0; j < 3; j++) S.ell(tip[0] - j * 0.6 + (j % 2) * 1.6, tip[1] - j * 1.6 + 1, tip[2] - j * 1.6, 1.9, 1.9, 1.9, ear);
      S.rod(hold, [hold[0] + 8 + k * 1.5, hold[1] + 8 + (k % 2) * 2, 45 + k * 1.2 - pull * 2], 1.3, 1.3, k % 2 ? strawHi : straw);
    }
    S.ell(hold[0] + 1.5, hold[1] + 1.5, hold[2] + 0.6, 3.6, 3.6, 2.8, rope);
    // ぱらぱら落ちる粒
    for (let k = 0; k < 10; k++) {
      const s = (t + k * 5) % 24;
      if (s < 19) S.stamp([-14 + (k * 11) % 29, 7 + (k % 3) * 2, 34 - s * 1.2 - s * s * 0.025], ["ab", "c."], { a: grainHi, b: grain, c: grainDk }, 3);
    }
    if (pull > 0.85) S.spark([-16, 2, 40], 2, ironHi);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return threshing_comb_iso;
},
function(){
const egg_slicer_iso = (() => {
  // ゆで卵スライサー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 38.5, OY = 60.3, K = 0.839;
  const base = ramp("#c6cee0", 0.45), baseHi = ramp("#eef2fa", 0.4), baseDk = ramp("#949db8"), metal = ramp("#949db8"), metalHi = ramp("#c6cee0", 0.45);
  const white = ramp("#fbf0d8", 0.35), whiteHi = ramp("#fffaf0", 0.35), yolk = ramp("#ffd04a", 0.4), yolkDk = ramp("#e8a52a", 0.45);
  const wireC = flat("#646c8c"), glintC = flat("#b8e6ff"), gold = flat("#ffd04a");

  function build(t, S) {
    const ease = k => k * k * (3 - 2 * k);
    let lift, open;
    if (t < 10) { lift = 1 - ease(t / 10); open = 0; }
    else if (t < 16) { lift = 0; open = 0; }
    else if (t < 28) { lift = ease((t - 16) / 12); open = lift; }
    else if (t < 36) { lift = 1; open = 1; }
    else { lift = 1; open = 1 - ease((t - 36) / 11); }
    const oval = (rx, ry) => {
      const pts = [];
      for (let k = 0; k < 20; k++) { const a = k * TAU / 20; pts.push([Math.cos(a) * rx, Math.sin(a) * ry]); }
      return pts;
    };
    // 白い楕円の受け台
    S.vpr(0, 3, oval(23, 14), baseDk);
    S.vpr(3, 9, oval(25, 16), base);
    S.vpr(9, 10, oval(20, 11.5), baseHi, (x, y) => {
      const q = (x / 17) * (x / 17) + (y / 9) * (y / 9);
      return q < 1 ? (((x + 45) % 5 < 1) ? baseDk : base) : baseHi;
    });
    // 卵
    if (open < 0.08) {
      S.ell(0, 0, 18, 13.5, 9.5, 9, whiteHi, (x, y) => (t >= 10 && t < 18 && ((x + 42) % 5.2) < 0.9 ? base : whiteHi));
    } else {
      for (let k = 0; k < 5; k++) {
        const x = (k - 2) * (4 + open * 4.6);
        const h = k === 0 || k === 4 ? 6.4 : k === 2 ? 9 : 8.2;
        S.xf(Ry((k - 2) * 0.17 * open), [x, 0, 10]);
        S.ell(x, 0, 9.6 + h, 1.7 + open * 0.5, h * 1.06, h, whiteHi, (lx, ly, lz) => {
          const r = Math.hypot(ly, lz - 9.6 - h);
          if (k > 0 && k < 4 && lx > x) return r < h * 0.3 ? yolk : r < h * 0.55 ? yolkDk : r > h * 0.86 ? white : whiteHi;
          return r > h * 0.86 ? white : whiteHi;
        });
        S.xf(null);
      }
    }
    // 鋼線の枠（奥の蝶番で持ち上がる）
    const ang = lift * 1.3, hy = -17, hz = 14;
    const P = (x, d) => [x, hy + Math.cos(ang) * d, hz + Math.sin(ang) * d];
    for (let x = -15; x <= 15; x += 5) S.wire([P(x, 2), P(x, 31)], wireC, 3);
    S.rod(P(-20, 0), P(-20, 32), 1.7, 1.7, metal);
    S.rod(P(20, 0), P(20, 32), 1.7, 1.7, metal);
    S.rod(P(-20, 32), P(20, 32), 1.9, 1.9, metalHi);
    S.rod(P(-20, 0), P(20, 0), 1.7, 1.7, metalHi);
    for (const x of [-20, 20]) {
      S.ell(x, P(x, 32)[1], P(x, 32)[2], 2.4, 2.4, 2.4, metalHi);
      S.box(x, hy, 11.5, 2.6, 2.6, 3, metal);
    }
    const d = 4 + ((t * 2) % 24);
    if (t < 8 || (t > 27 && t < 36)) S.spark(P(10, d), 2, glintC);
    if (t >= 10 && t < 16) { S.spark([-14, 8, 30], 2, gold); S.spark([16, -4, 30], t < 13 ? 3 : 2, gold); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return egg_slicer_iso;
},
function(){
const cobbler_shoe_last_iso = (() => {
  // 靴の木型と金槌　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 41.4, OY = 65.2, K = 0.886;
  const iron = ramp("#646c8c"), ironDk = ramp("#463c56"), ironHi = ramp("#949db8"), wood = ramp("#bd7a44"), woodHi = ramp("#e0a868"), woodDk = ramp("#955530");
  const leather = ramp("#955530"), leatherDk = ramp("#6e3a22"), solecol = ramp("#e8b880", 0.45), steel = ramp("#c6cee0", 0.5), thread = flat("#ffd04a"), nail = flat("#eef2fa"), nailDk = flat("#646c8c");
  const gold = flat("#ffd04a"), white = flat("#b8e6ff");

  function build(t, S) {
    const c = t % 16;
    const ang = c < 8 ? Math.sin(c / 8 * Math.PI * 0.5) : c < 11 ? 1 : Math.max(0, 1 - (c - 10) / 6);
    const strike = c === 0 || c === 1, jolt = strike ? -1 : 0;
    // 鉄の台
    S.cyl(0, 0, 0, 3, 14, 12, ironDk);
    S.cyl(0, 0, 3, 6, 9, 5, iron);
    S.cyl(0, 0, 6, 17 + jolt, 4.2, 4.2, ironHi);
    S.cyl(0, 0, 17 + jolt, 20 + jolt, 7, 7, iron);
    // 木型の首
    S.box(2, 0, 23 + jolt, 6, 5, 4, woodDk);
    // 甲革（逆さ向き）
    const up = 24 + jolt;
    S.ell(-15, 0, up + 6, 9, 8, 7, leather);
    S.ell(-4, 0, up + 6, 12, 7.4, 6.6, leather, (x, y, z) => (Math.abs(x + 6) < 0.8 ? leatherDk : leather));
    S.ell(12, 0, up + 7, 9, 8.2, 8, leather, (x, y, z) => (Math.abs(x - 9) < 0.8 ? leatherDk : leather));
    for (let x = -10; x <= 4; x += 3.4) S.wire([[x, 8, up + 8], [x + 2.6, 8, up + 3]], thread, 2);
    // 靴底とかかと
    const sz = up + 11;
    const outline = [[-23, -4], [-20, -7.5], [-12, -8.5], [-3, -6], [7, -7.5], [18, -7], [21, -3], [21, 3], [18, 7], [7, 7.5], [-3, 6], [-12, 8.5], [-20, 7.5], [-23, 4]];
    S.vpr(sz, sz + 1.6, outline.slice(0, 7).concat(outline.slice(7)).filter((p, i) => true && i >= 0 && (i <= 3 || i >= 10)).concat([]), solecol);
    S.vpr(sz, sz + 1.6, [[-12, -8.5], [-3, -6], [7, -7.5], [7, 7.5], [-3, 6], [-12, 8.5]], solecol);
    S.vpr(sz, sz + 1.6, [[7, -7.5], [18, -7], [21, -3], [21, 3], [18, 7], [7, 7.5]], solecol);
    S.vpr(sz + 1.6, sz + 5, [[8, -6.6], [18, -6], [20, -2], [20, 2], [18, 6], [8, 6.6]], leatherDk);
    for (const [x, y] of [[-20, 4], [-16, 6], [-11, 6.4], [-5, 4.4], [1, 4.4], [6, 5.6], [-20, -3], [-12, -5], [2, -4]]) {
      S.stamp([x, y, sz + 2], ["a", "b"], { a: nail, b: nailDk }, 3);
    }
    for (const [x, y] of [[11, 4], [16, 3.4], [16, -3], [11, -4]]) S.stamp([x, y, sz + 5.4], ["a", "b"], { a: nail, b: nailDk }, 3);
    // 金槌（右上の支点を中心に振る）
    const a = 0.85 * (1 - ang);
    const pivot = [20, 3, sz + 8];
    S.xf(Ry(a), pivot);
    S.rod([20, 3, sz + 8], [-6, 3, sz + 8], 2, 1.6, woodHi);
    S.rod([20, 3, sz + 8], [24, 3, sz + 8], 2.4, 2.4, wood);
    S.cyl(-8, 3, sz + 2.4, sz + 13, 3.6, 3.6, iron);
    S.cyl(-8, 3, sz + 1.6, sz + 3.6, 4.2, 4.2, steel);
    S.cyl(-8, 3, sz + 13, sz + 16, 3, 1.2, steel);
    S.xf(null);
    if (strike) {
      S.spark([-17, 6, sz + 5], c === 0 ? 3 : 2, gold);
      S.spark([1, 9, sz + 5], 2, gold);
    }
    const k = Math.floor(t / 16);
    if (c > 3 && c < 11) S.spark([[-19, 5, sz + 3], [1, 5, sz + 3], [16, 4, sz + 6]][k], c > 5 && c < 9 ? 3 : 2, white);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cobbler_shoe_last_iso;
},
function(){
const glowing_moss_iso = (() => {
  // ヒカリゴケ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 38.2, OY = 54.2, K = 0.85;
  const rock = ramp("#584a72", 0.6), rockDk = ramp("#3c3252", 0.55), rockHi = ramp("#76689a", 0.55), soil = ramp("#6e3a22"), soilDk = ramp("#4a2418", 0.4);
  const m0 = ramp("#1d6b46"), m1 = ramp("#2f9a52"), m2 = ramp("#62c45a", 0.45), m3 = ramp("#b5e87a", 0.3), teal = ramp("#137a7e");
  const spore = flat("#5fe0c4"), sporeDk = flat("#22b0a4"), white = flat("#c4fff0");

  function build(t, S) {
    const ph = t * TAU / N, lv = k => Math.sin(ph * (1 + k % 2) + k * 2.399);
    // 土の地面
    const ground = [];
    for (let k = 0; k < 14; k++) { const a = k * TAU / 14, r = 24 + (k % 3) * 1.6; ground.push([Math.cos(a) * r, Math.sin(a) * r]); }
    S.vpr(0, 5, ground, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y + 3) < 13 + Math.sin(ph) ? teal : Math.sin(x * 0.7) + Math.sin(y * 0.9) > 1 ? soilDk : soil) : soilDk));
    // 奥の岩穴
    S.fpr(-17, -13, [[-19, 4], [19, 4], [17, 24], [8, 33], [-8, 33], [-17, 24]], rockDk, (x, y, z) => (Math.hypot(x, z - 8) < 13 + Math.sin(ph) * 0.6 ? flat("#161020") : rockDk));
    const arch = [[-20, 8, 8], [-20, 18, 8], [-15, 28, 8], [-6, 34, 8.5], [6, 34, 8], [15, 28, 8.5], [20, 18, 8], [20, 8, 8]];
    arch.forEach(([x, z, r], k) => {
      const m = k % 3 === 0 ? rockHi : rock;
      S.ell(x, -11 - (k % 2), z, r, 7, r * 0.9, m, (lx, ly, lz) => (Math.sin(lx * 0.8 + lz) + Math.sin(lz * 0.9 - ly) > 1.2 ? rockDk : m));
    });
    for (const [x, z, k] of [[-22, 21, 1], [22, 12, 4], [-12, 35, 7]]) {
      S.ell(x, -5, z, 3.4, 2.2, 4, lv(k) > 0.3 ? m2 : m1);
      S.ell(x + 2, -4.4, z - 2, 2, 2, 2.4, lv(k + 2) > 0.3 ? m3 : m2);
    }
    S.rod([-6, -10, 30], [-6, -10, 20 + Math.sin(ph)], 2.6, 0, rockHi);
    S.rod([8, -10, 30], [8, -10, 22 - Math.sin(ph)], 2.4, 0, rock);
    // 苔の塊
    const clumps = [[-14, -3, 7], [1, -5, 8], [14, -2, 7], [-9, 9, 8], [7, 8, 9], [-1, 18, 6], [18, 10, 5], [-19, 7, 4.5]];
    clumps.forEach(([x, y, r], k) => {
      const base = lv(k) > 0.3 ? m1 : m0;
      S.ell(x, y, 5, r, r, r * 0.55, base);
      for (let j = 0; j < 8; j++) {
        const a = j * 2.4 + k, d = Math.sqrt((j + 0.5) / 8) * r * 0.82, v = lv(j + k * 3);
        const gx = x + Math.cos(a) * d, gy = y + Math.sin(a) * d, gz = 5 + r * 0.55 * Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
        S.ell(gx, gy, gz, 1.9, 1.9, 1.7, v > 0.55 ? m3 : v > -0.2 ? m2 : m1);
        if (v > 0.55) S.dot([gx, gy, gz + 2], white, 3);
      }
    });
    S.ell(16, 17, 6, 3, 3, 2, rockHi);
    S.ell(-15, 17, 5.6, 2.4, 2.4, 1.8, rock);
    // 漂う光の粒
    for (let k = 0; k < 9; k++) {
      const s = (t + k * 21) % 48;
      const x = -15 + (k * 17) % 31 + Math.sin(ph + k) * 2, y = -4 + (k * 7) % 14, z = 9 + (k * 5) % 12 + s * 0.4;
      if (s < 26) {
        if (s > 7 && s < 18) S.spark([x, y, z], 2, spore);
        else S.stamp([x, y, z], ["ab"], { a: spore, b: sporeDk }, 20);
      }
    }
    for (let k = 0; k < 3; k++) if (lv(k * 5) > 0.7) S.spark([[-9, 10, 12], [7, 9, 13], [1, -4, 14]][k], 2, white);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glowing_moss_iso;
},
function(){
const titan_arum_iso = (() => {
  // ショクダイオオコンニャク　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40.4, OY = 59.6, K = 0.826;
  const soil = ramp("#955530"), soilDk = ramp("#6e3a22"), stalk = ramp("#2f9a52"), spot = ramp("#b5e87a", 0.45);
  const out1 = ramp("#62c45a", 0.5), out2 = ramp("#2f9a52"), rimC = ramp("#d02432"), in1 = ramp("#a3162a"), in2 = ramp("#6e0f1e", 0.5);
  const spadix = ramp("#b5e87a", 0.5), spadixDk = ramp("#62c45a"), tipC = ramp("#fff29a", 0.45);
  const heat = flat("#ff9dba"), heatDk = flat("#ec6e9c"), gold = flat("#fff29a");

  function build(t, S) {
    const ph = t * TAU / N, open = (1 - Math.cos(ph)) * 1.6;
    // 地面
    S.cyl(0, 0, 0, 3, 21, 18, soil, (x, y, z) => (Math.sin(x * 0.8) + Math.sin(y * 0.9 + x * 0.3) > 1 ? soilDk : soil));
    S.cyl(0, 0, 3, 17, 5.4, 4.4, stalk, (x, y, z) => (Math.sin(z * 1.3 + x) + Math.sin(y * 1.4 - z * 0.5) > 1.2 ? spot : stalk));
    // 苞（奥は深紅の内側、手前は黄緑の外側）
    const petals = 34, rows = 8;
    for (let j = 0; j < rows; j++) {
      const u = j / (rows - 1);
      for (let k = 0; k < petals; k++) {
        const a = k * TAU / petals, front = Math.cos(a - Math.PI / 4);
        const tip = Math.pow(Math.abs(Math.cos(a * 4)), 3);
        const r = 6 + Math.pow(u, 0.6) * (13.5 + open + tip * u * 4);
        const z = 9 + u * (19 - open * 0.7 + tip * 6 * u) - (front > 0 ? front * u * 3 : 0);
        let m;
        if (j === rows - 1) m = rimC;
        else if (j === rows - 2 && front > 0.05) m = in1;
        else if (front > 0.05) m = k % 6 === 0 ? out2 : out1;
        else m = k % 6 === 0 || k % 6 === 1 ? in2 : in1;
        S.ell(Math.cos(a) * r, Math.sin(a) * r, z, j === rows - 1 ? 2.4 : 3.4, j === rows - 1 ? 2.4 : 3.4, j === rows - 1 ? 2.2 : 3.2, m);
      }
    }
    // 中央の太い棒
    const ridge = (x, y, z) => ((((z + Math.atan2(y, x) * 2) % 7) + 7) % 7 < 1.2 ? spadixDk : spadix);
    S.cyl(0, 0, 14, 24, 7, 6.4, spadix, ridge);
    S.cyl(0, 0, 24, 58, 6, 2.6, spadix, ridge);
    S.ell(0, 0, 58, 2.8, 2.8, 4, tipC);
    // 立ちのぼる熱気
    for (let k = 0; k < 4; k++) {
      const s = ((t + k * 12) % 48) / 48, side = k % 2 ? 1 : -1, d = 11 + (k > 1 ? 7 : 0);
      if (s < 0.85) {
        for (let j = 0; j < 7; j++) {
          const w = Math.sin((j + t * 0.5) * 0.9) * 1.4;
          S.stamp([side * d + w, -side * d + w * 0.3, 36 + s * 17 - j], ["ab"], { a: heat, b: heatDk }, 30);
        }
      }
    }
    if (t % 24 < 8) S.spark([2, 2, 61], 2, gold);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return titan_arum_iso;
},
function(){
const dental_drill_iso = (() => {
  // 歯科用ドリル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 45.7, OY = 52.5, K = 0.749;
  const body = ramp("#c6cee0", 0.55), bodyHi = ramp("#eef2fa", 0.45), grip = ramp("#646c8c"), dark = ramp("#463c56"), burr = ramp("#949db8", 0.5);
  const cord = ramp("#2b4aa6"), cordHi = ramp("#3a7bd5"), water = flat("#b8e6ff"), water2 = flat("#62b4ee"), water3 = flat("#3a7bd5"), speed = flat("#949db8");

  function build(t, S) {
    const ph = t * TAU / N, hum = Math.round(Math.sin(ph * 4) * 0.8);
    // 青いコード
    const path = [[18, -10, 14], [26, -8, 8], [30, 2, 3], [24, 13, 3], [12, 17, 3], [2, 13, 3], [-8, 16, 3], [-18, 24, 3], [-27, 22, 3]];
    S.chain(path, 3, 3, cord, (x, y, z) => (z > 4.6 && Math.sin(x * 0.9 + y * 0.9) > 0.55 ? cordHi : cord), 1.8);
    for (let k = 0; k < 3; k++) {
      const s = ((t + k * 16) % 48) / 48, i = Math.floor((1 - s) * 8), u = (1 - s) * 8 - i;
      const a = path[Math.min(8, i)], b = path[Math.min(8, i + 1)];
      S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + 2, 1.6, 1.6, 1.6, water);
    }
    const h = hum;
    // 持ち手（根元から手前へ、首は少し曲がる）
    S.rod([18, -10, 14 + h], [13, -8, 19 + h], 4.4, 5, grip);
    S.rod([13, -8, 19 + h], [-5, -2, 34 + h], 6, 5, body);
    for (let k = 1; k <= 4; k++) {
      const u = k / 6;
      S.rod([13 - 18 * u, -8 + 6 * u, 19 + 15 * u + h], [13 - 18 * (u + 0.035), -8 + 6 * (u + 0.035), 19 + 15 * (u + 0.035) + h], 6.3 - u, 6.3 - u, grip);
    }
    S.ell(-5, -2, 34 + h, 5, 5, 5, body);
    S.rod([-5, -2, 34 + h], [-16, 3, 36 + h], 4.4, 3.8, bodyHi);
    // ヘッドと軸
    S.cyl(-18, 4, 30 + h, 39 + h, 5.6, 5.6, body);
    S.ell(-18, 4, 39 + h, 5.6, 5.6, 3.2, bodyHi);
    S.cyl(-18, 4, 27 + h, 30 + h, 4, 4, grip);
    S.cyl(-18, 4, 20 + h, 27 + h, 1.7, 1.7, burr);
    // 回転刃
    S.ell(-18, 4, 17 + h, 4, 4, 5, bodyHi, (x, y, z) => ((Math.atan2(y - 4, x + 18) * 4 + z * 0.9 - t * 2.1 + 200) % 3 < 1.2 ? dark : bodyHi));
    const jit = t % 2;
    S.wire([[-25, 6, 18 + jit * 3], [-27, 7, 21 + jit * 3]], speed, 6);
    S.wire([[-11, 6, 16 + (1 - jit) * 3], [-9, 7, 19 + (1 - jit) * 3]], speed, 6);
    // 水の霧としぶき
    for (let k = 0; k < 14; k++) {
      const s = ((t + k * 5) % 16) / 16;
      const a = k * TAU / 14 + 0.3, r = 4 + s * 10;
      const p = [-18 + Math.cos(a) * r, 4 + Math.sin(a) * r, 15 - s * 6 - s * s * 5];
      if (k % 3 === 0 && s < 0.7) S.stamp(p, ["ab", "bc"], { a: water, b: water2, c: water3 }, 12);
      else S.stamp(p, ["a"], { a: s < 0.5 ? water : water2 }, 12);
    }
    if (t % 12 < 6) S.spark([-14, 10, 13], t % 6 < 3 ? 3 : 2, water2);
    if (t % 24 < 8) S.spark([4, -1, 33 + h], 3, water);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dental_drill_iso;
},
function(){
const trial_lens_frame_iso = (() => {
  // 検眼用メガネ枠　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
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
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 32.9, OY = 53.8, K = 0.698;
  const rim = ramp("#646c8c"), rimDk = ramp("#463c56"), metal = ramp("#949db8"), metalHi = ramp("#c6cee0", 0.45), pad = ramp("#c6cee0", 0.4), knob = ramp("#e8a52a");
  const tints = [[ramp("#62b4ee"), ramp("#b8e6ff", 0.3), ramp("#3a7bd5")], [ramp("#ff9dba"), ramp("#ffd0dc", 0.3), ramp("#ec6e9c")], [ramp("#5fe0c4"), ramp("#c4fff0", 0.3), ramp("#22b0a4")]];
  const white = flat("#ffffff"), mark = flat("#251728"), shineC = flat("#b8e6ff");

  function build(t, S) {
    const ph = t * TAU / N, by = Math.sin(ph) * 1.5, stage = Math.floor(t / 16), u = (t % 16) / 16;
    const z = 17 + by;
    // つる（奥へ伸びて下に曲がる）
    for (const s of [-1, 1]) {
      S.chain([[s * 31, 0, z + 3], [s * 32, -8, z + 7], [s * 30, -24, z + 8], [s * 28, -29, z + 4], [s * 27, -30, z - 3]], 1.8, 1.8, rimDk, null, 1.3);
    }
    // 上の橋と鼻当て
    S.chain([[-14, 0, z + 11], [-7, 0, z + 15], [0, 0, z + 16], [7, 0, z + 15], [14, 0, z + 11]], 1.8, 1.8, metalHi, null, 1.3);
    S.chain([[-5, 0, z - 1], [0, 0, z + 3], [5, 0, z - 1]], 1.4, 1.4, rim, null, 1);
    for (const s of [-1, 1]) S.ell(s * 4, -3, z - 4, 2, 2.4, 3.2, pad);
    S.box(0, 0, z + 18, 2.4, 2.4, 3.4, metal);
    S.ell(0, 0, z + 22.5, 4, 4, 2.4, rimDk);
    for (const side of [0, 1]) {
      const s = side ? 1 : -1, cx = s * 17, col = tints[(stage + side) % 3];
      const turn = ph * -s * 2;
      // レンズ
      S.fpr(-1, 0.4, [...Array(16)].map((_, k) => [cx + Math.cos(k * TAU / 16) * 10.5, z + Math.sin(k * TAU / 16) * 10.5]), col[0], (x, y, zz) => {
        const dx = x - cx, dz = zz - z, d = Math.hypot(dx, dz);
        if (d > 8.8) return rimDk;
        const a = ((Math.atan2(dz, dx) - turn) % TAU + TAU) % TAU;
        if (d > 3.8 && d < 7 && a < 1.3) return white;
        if (d > 5 && a > 3.1 && a < 3.9) return col[1];
        return dx - dz > 4 ? col[2] : dx - dz < -6 ? col[1] : col[0];
      });
      // 枠の輪（二重）
      const ring = (R, y, r, m) => {
        const pts = [];
        for (let k = 0; k <= 32; k++) { const a = k * TAU / 32; pts.push([cx + Math.cos(a) * R, y, z + Math.sin(a) * R]); }
        S.chain(pts, r, r, m, null, 1.6);
      };
      ring(12.6, -0.6, 2.5, rim);
      ring(10, 1.4, 1.1, metalHi);
      for (let k = 0; k <= 6; k++) {
        const a = Math.PI + k * Math.PI / 6;
        S.dot([cx + Math.cos(a) * 12.6, 2.4, z + Math.sin(a) * 12.6], white, 3);
      }
      // レンズの取っ手
      const a = turn * 0.5 + Math.PI / 2;
      S.ell(cx + Math.cos(a) * 10.5, 2.6, z + Math.sin(a) * 10.5, 2.2, 1.8, 2.2, knob);
      // 横のねじと下のねじ
      S.rod([cx + s * 13, 0, z], [cx + s * 19, 0, z], 2.8, 2.8, metal, (x, y, zz) => ((zz * 1.4 + (t >> 2)) % 3 < 1 ? rimDk : metal));
      S.cyl(cx, 0, z - 18, z - 13, 3.2, 3.2, metalHi);
      S.cyl(cx, 0, z - 20, z - 18, 3.8, 3.8, rim);
    }
    if (u < 0.4) {
      S.spark([-21, 3, z + 4], u < 0.2 ? 3 : 2, shineC);
      S.spark([13, 3, z + 4], u < 0.2 ? 2 : 3, shineC);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return trial_lens_frame_iso;
}
]);
