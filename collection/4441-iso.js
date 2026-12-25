window.pixelBatch("4441-iso",[
function(){
const autoclave_iso = (() => {
  // 高圧蒸気滅菌器　12fps・48コマ（アイソメトリック立体）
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

  const OX = 34.9, OY = 60.6, K = 0.926;
  const steel = ramp("#949db8", 0.55), steelHi = ramp("#c6cee0", 0.55), steelDk = ramp("#646c8c"), black = ramp("#463c56"), brass = ramp("#e8a52a"), brassHi = ramp("#ffd04a");
  const face = ramp("#fffaf0", 0.2), steam = ramp("#eef2fa", 0.28), lampOn = ramp("#d02432"), lampOk = ramp("#62c45a");
  const needle = flat("#d02432"), ink = flat("#251728"), tick = flat("#3d4260"), white = flat("#b8e6ff");

  function build(t, S) {
    const press = t < 30 ? t / 30 : t < 40 ? 1 : 1 - (t - 40) / 8;
    const venting = t >= 24 && t < 46;
    const shake = t >= 30 && t < 40 ? t % 2 : 0;
    // 脚
    for (const [x, y] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) S.box(x, y, 2.5, 3, 3, 2.5, black);
    // 本体
    S.cyl(0, 0, 4, 33, 18, 18, steel);
    S.cyl(0, 0, 7, 9.5, 18.6, 18.6, steelDk);
    S.cyl(0, 0, 29, 33, 19.4, 19.4, steelDk);
    for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + 0.2; S.dot([Math.cos(a) * 18.8, Math.sin(a) * 18.8, 12], steelHi, 2); }
    // 蓋
    S.cyl(0, 0, 33, 37, 21, 21, steelHi);
    S.ell(0, 0, 37, 17, 17, 7, steelHi);
    for (const x of [-21, 21]) { S.box(x, 0, 33, 2.6, 2.6, 6, black); S.ell(x, 0, 39, 3, 3, 2.4, black); }
    // ハンドル
    S.cyl(0, 0, 42, 49, 2.4, 2.4, steel);
    const ring = [];
    for (let k = 0; k <= 30; k++) { const a = k * TAU / 30; ring.push([Math.cos(a) * 11, Math.sin(a) * 11, 49]); }
    S.chain(ring, 2.2, 2.2, black, null, 1.6);
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; S.rod([0, 0, 49], [Math.cos(a) * 11, Math.sin(a) * 11, 49], 1.3, 1.3, black); }
    S.ell(0, 0, 50, 3.4, 3.4, 2.8, steelHi);
    // 蒸気弁
    S.cyl(13 + shake * 0.6, -8, 36, 47, 2.8, 2.8, brass);
    S.cyl(13 + shake * 0.6, -8, 47, 50, 4, 3, brassHi);
    // 圧力計（手前）
    S.rod([2, 16, 21], [2, 20.5, 21], 10, 10, brass);
    S.rod([2, 20, 21], [2, 21.4, 21], 8, 8, face);
    const G = (a, r) => [2 + Math.cos(a) * r, 22, 21 - Math.sin(a) * r];
    for (let k = 0; k <= 8; k++) { const a = Math.PI * (0.75 + k * 0.1875); S.dot(G(a, 6.4), k > 5 ? needle : tick, 2); }
    const na = Math.PI * (0.78 + press * 1.3);
    S.wire([G(0, 0), G(na, 6)], needle, 3);
    S.dot(G(0, 0), ink, 4);
    // ランプ
    S.ell(15.5, 10, 18, 2.6, 2.6, 2.6, venting ? lampOn : lampOk);
    // 噴き出す蒸気
    if (venting) {
      for (let k = 0; k < 3; k++) {
        const s = ((t - 24 + k * 4) % 12) / 12, r = 2.2 + s * 2.8;
        S.ell(14 + s * 9, -9 - s * 3 + (k % 2) * 2, 52 + s * 8, r, r, r * 0.85, steam);
        S.ell(12 + s * 9, -8 - s * 3, 51 + s * 8, r * 0.6, r * 0.6, r * 0.55, steam);
      }
    } else {
      const s = (t % 12) / 12;
      S.ell(14 + s * 2, -9, 52 + s * 4, 1.4 + s, 1.4 + s, 1 + s * 0.6, steam);
    }
    if (t % 24 < 8) S.spark([-4, 18, 27], 2, white);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return autoclave_iso;
},
function(){
const cooling_gel_sheet_iso = (() => {
  // 冷却ジェルシート　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 67.3, K = 0.984;
  const skinCool = ramp("#ffd6ae", 0.42), skinHot = ramp("#f4b48a", 0.42), hair = ramp("#955530"), hairHi = ramp("#bd7a44");
  const gel = ramp("#b8e6ff", 0.3), gelDk = ramp("#62b4ee", 0.4), gelHi = ramp("#eef2fa", 0.2), pj = ramp("#3a7bd5"), pjHi = ramp("#62b4ee"), collar = ramp("#fffaf0", 0.3);
  const ink = flat("#251728"), brow = flat("#6e3a22"), mouth = flat("#a3162a"), tongue = flat("#ec3d3c"), white = flat("#ffffff"), ice = flat("#62b4ee"), iceHi = flat("#b8e6ff");
  const blush = [flat("#d02432"), flat("#ff7a62"), flat("#ff9dba")];

  function build(t, S) {
    const ph = t * TAU / N;
    const cool = t < 30 ? Math.min(1, t / 24) : t < 40 ? 1 : 1 - (t - 40) / 8;
    const calm = cool > 0.6, br = Math.sin(ph * 2) * 0.8;
    S.xf(Rz(-0.5));
    // 肩と寝間着
    S.ell(0, -1, 4, 18, 12, 11, pj, (x, y, z) => (z < 1 ? null : ((x + 40) % 9 < 1.4 && z < 9 ? pjHi : pj)));
    S.cyl(0, 0, 11, 17, 6.4, 6, skinHot);
    for (const s of [-1, 1]) S.rod([s * 1, 9, 12], [s * 8, 6.5, 16], 2.8, 0.8, collar);
    const hz = 31 + br, skin = cool < 0.3 ? skinHot : skinCool;
    // 髪（後ろ）と耳
    S.ell(0, -3, hz + 2, 18.5, 16, 17.5, hair, (x, y, z) => (y > 5 ? null : hair));
    for (const s of [-1, 1]) S.ell(s * 16.4, 1, hz - 2, 2.8, 3.4, 4.4, skin);
    // 顔
    S.ell(0, 0, hz, 16, 15, 16, skin);
    // 前髪
    S.ell(0, 0, hz + 1.6, 16.8, 16, 16.4, hair, (x, y, z) => {
      const edge = hz + 11 + Math.abs(((x + 43) % 8) - 4) * 0.9 - x * x / 40;
      if (y > 2 && z < edge) return null;
      if (y <= 2 && z < hz + 4) return null;
      return z > hz + 12 && ((x + 40) % 7) < 2 ? hairHi : hair;
    });
    // 冷却ジェルシート
    S.ell(0, 0, hz + 0.6, 17.2, 16.6, 16.8, gel, (x, y, z) => {
      const h = z - hz;
      if (y < 7 || Math.abs(x) > 11 || h < 5 || h > 13 || (Math.abs(x) > 9.4 && (h < 6.6 || h > 11.4))) return null;
      const s = (x + h - t * 1.5 + 144) % 36;
      if (s < 2.6) return gelHi;
      return h < 6.6 || Math.abs(x) > 9.6 ? gelDk : gel;
    });
    // 目と眉
    const F = (x, h, r) => {
      const y = 15 * Math.sqrt(Math.max(0.05, 1 - (x / 16) * (x / 16) - (h / 16) * (h / 16)));
      return [x, y + (r || 0.5), hz + h];
    };
    for (const s of [-1, 1]) {
      const x = s * 6.2;
      if (calm) {
        S.wire([F(x - 3, -0.8), F(x - 1.5, 1.2), F(x + 1.5, 1.2), F(x + 3, -0.8)], ink, 3);
      } else {
        S.wire([F(x + s * 2.6, 2.8), F(x - s * 2, 0.4), F(x + s * 2.6, -1.6)], ink, 3);
        S.wire([F(x + s * 2.6, 1.6), F(x - s * 2, -0.8)], ink, 3);
      }
      S.wire([F(x - 3, calm ? 3.6 : 3.4 + (s > 0 ? 0 : 1.2)), F(x + 3, calm ? 3.6 : 3.4 + (s > 0 ? 1.2 : 0))], brow, 3);
      // 赤い頬
      const m = blush[cool < 0.35 ? 0 : cool < 0.7 ? 1 : 2], w = 4.4 - cool * 1.6;
      for (let dx = -Math.round(w); dx <= Math.round(w); dx++) {
        for (let dh = -1; dh <= 1; dh++) if ((dx * dx) / (w * w) + dh * dh / 2.4 <= 1) S.dot(F(s * 9.8 + dx, -3.6 + dh), m, 2.5);
      }
    }
    if (calm) S.wire([F(-3, -6.4), F(-1, -8), F(1, -8), F(3, -6.4)], mouth, 3);
    else {
      for (let dx = -2; dx <= 2; dx++) for (let dh = -2; dh <= 1; dh++) if (dx * dx / 6 + dh * dh / 4 <= 1) S.dot(F(dx, -7.4 + dh), dh < -0.5 ? tongue : mouth, 3);
    }
    S.ell(F(0, -3)[0], F(0, -3)[1] - 0.8, hz - 3, 1.6, 1.6, 1.4, skin);
    // 汗
    if (cool < 0.5) {
      const d = (t % 16) * 0.3;
      S.stamp([15, 10, hz + 4 - d], ["..a..", ".aaa.", "abaaa", "abaaa", ".aaa."], { a: ice, b: white }, 20);
    }
    S.xf(null);
    // 冷気の結晶
    const big = ["...a...", ".a.a.a.", "..bbb..", "aabwbaa", "..bbb..", ".a.a.a.", "...a..."];
    const small = ["a.a.a", ".bbb.", "abwba", ".bbb.", "a.a.a"];
    const pal = { a: ice, b: iceHi, w: white };
    S.stamp([-24, 2, 46 + Math.sin(ph) * 2], big, pal, 60);
    S.stamp([4, -22, 48 + Math.sin(ph + 2) * 2], big, pal, 60);
    S.stamp([22, -4, 14 + Math.sin(ph + 4) * 2], big, pal, 60);
    S.stamp([-7, 21, 10 + Math.sin(ph + 1) * 2], small, pal, 60);
    if (calm) S.spark([-3, 17, hz + 9], t % 12 < 6 ? 2 : 3, ice);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cooling_gel_sheet_iso;
},
function(){
const squirrel_tail_iso = (() => {
  // ふさふさリスの尾　12fps・48コマ（アイソメトリック立体）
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

  const OX = 39.6, OY = 64.7, K = 0.886;
  const fur = ramp("#955530"), furHi = ramp("#e0a868", 0.5), furMid = ramp("#bd7a44"), furDk = ramp("#6e3a22"), belly = ramp("#fbf0d8", 0.35), nut = ramp("#bd7a44", 0.5);
  const ink = flat("#251728"), white = flat("#ffffff"), pink = flat("#ff9dba"), gold = flat("#ffd04a");

  function build(t, S) {
    const ph = t * TAU / N, puff = 1 + 0.07 * Math.sin(ph * 2), sw = Math.sin(ph) * 2.4;
    // 渦を巻く大きな尾（XZ平面で背中からくるりと巻く）
    const spine = [[-3, 8, 4.5], [8, 7, 7], [17, 13, 9], [20, 24, 10.5], [17, 36, 11], [8, 43, 10.5], [-3, 44, 9.5], [-11, 39, 8], [-13, 31, 6.4], [-8, 27, 4.8], [-3, 28, 3.2]];
    const pts = spine.map((q, k) => {
      const m = Math.min(1, k / 6);
      return [q[0] + sw * m, -4, q[1] + Math.cos(ph) * m * 0.8, q[2] * (k > 1 ? puff : 1)];
    });
    let n = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], steps = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 3.2);
      for (let j = 0; j < steps; j++) {
        const u = j / steps, x = a[0] + (b[0] - a[0]) * u, z = a[2] + (b[2] - a[2]) * u, r = a[3] + (b[3] - a[3]) * u;
        let dx = b[0] - a[0], dz = b[2] - a[2];
        const l = Math.hypot(dx, dz) || 1;
        const ox = dz / l, oz = -dx / l;
        S.ell(x, -4, z, r, r * 0.8, r, fur, (lx, ly, lz) => {
          const v = ((lx - x) * ox + (lz - z) * oz) / r;
          const g = Math.sin((lx * 1.7 + lz * 2.3)) * 0.07;
          const w = v + g;
          return w > 0.72 ? furHi : w > 0.38 ? furDk : w > -0.05 ? furMid : w > -0.45 ? furDk : w > -0.7 ? furMid : furHi;
        });
        if (n % 2 === 0 && i > 0 && i < 8) {
          for (const sg of [1, -1]) {
            S.rod([x + ox * sg * (r - 2), -4, z + oz * sg * (r - 2)], [x + ox * sg * (r + 2.6) + dx / l * 3, -4, z + oz * sg * (r + 2.6) + dz / l * 3], 2.2, 0, sg > 0 ? furHi : furMid);
          }
        }
        n++;
      }
    }
    // 小さなリスの体
    S.ell(-9, 6, 12, 9, 8.6, 11, furMid);
    S.ell(-10.5, 11, 11, 5.4, 4.4, 8, belly);
    S.ell(-5, 11, 3, 5, 6, 2.8, fur);
    S.ell(-16, 11, 3, 4, 5.4, 2.6, fur);
    // 頭
    for (const s of [-1, 1]) {
      S.rod([-12 + s * 6, 8, 28], [-12 + s * 8.4, 7.4, 37], 3.2, 0.3, furMid);
      S.rod([-12 + s * 6, 10, 28.5], [-12 + s * 7.6, 9.6, 33.6], 1.5, 0.2, pink);
    }
    S.ell(-12, 9, 24, 9.4, 8.6, 8, furMid);
    S.ell(-12.6, 15, 20.6, 5.4, 4, 4, belly);
    S.ell(-13, 18.8, 22.4, 1.6, 1.2, 1.3, furDk);
    const blink = t >= 36 && t < 39;
    for (const x of [-17.2, -7]) {
      if (blink) S.wire([[x - 1.5, 17, 26], [x + 1.5, 17, 26]], ink, 3);
      else {
        S.ell(x, 16, 26, 2.1, 1.6, 2.6, ink, () => ink);
        S.dot([x - 0.5, 18, 27], white, 3);
      }
    }
    S.dot([-18.6, 15.4, 22], pink, 3); S.dot([-5.6, 15.4, 22], pink, 3);
    // 抱えた木の実
    S.ell(-12, 17, 12, 3.6, 3.4, 4, nut);
    S.ell(-12, 17, 15.6, 4, 3.8, 1.8, furDk);
    for (const x of [-16, -8]) S.rod([x, 11, 15], [-12 + (x < -12 ? -3 : 3), 18, 12], 2.4, 1.8, fur);
    for (let k = 0; k < 3; k++) {
      const s = (t + k * 16) % 48;
      if (s < 10) S.spark([[26, -4, 40], [-20, -4, 46], [-28, 8, 16]][k], s > 2 && s < 7 ? 2 : 1, gold);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return squirrel_tail_iso;
},
function(){
const braided_hair_iso = (() => {
  // 三つ編み　12fps・48コマ（アイソメトリック立体）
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

  const OX = 42.7, OY = 57.1, K = 0.9;
  const hair = ramp("#955530"), hairHi = ramp("#bd7a44"), hairLit = ramp("#e0a868", 0.5), hairDk = ramp("#6e3a22");
  const skin = ramp("#ffd6ae", 0.42), shirt = ramp("#3a7bd5"), shirtDk = ramp("#2b4aa6"), collar = ramp("#fffaf0", 0.3), ribbon = ramp("#d02432"), ribbonDk = ramp("#a3162a");
  const gold = flat("#ffd04a"), shineC = flat("#ffd6ae");

  function build(t, S) {
    const ph = t * TAU / N, sw = Math.sin(ph) * 4;
    S.xf(Rz(-0.42));
    // 肩と服（後ろ姿。手前側が背中）
    S.ell(0, -1, 4, 24, 12.5, 17, shirt, (x, y, z) => (z < 0 ? null : (Math.abs(Math.abs(x) - 15) < 0.9 && z < 13 ? shirtDk : shirt)));
    S.cyl(0, 0, 18, 26, 6.6, 6, skin);
    for (const s of [-1, 1]) S.rod([s * 2, 10, 17], [s * 10, 5, 22], 2.8, 1, collar);
    // 耳と後頭部
    for (const s of [-1, 1]) S.ell(s * 15.6, 0, 34, 2.8, 3.2, 4.4, skin);
    const shift = Math.sin(ph) * 3;
    S.ell(0, 0, 36, 16, 15, 15.5, hair, (x, y, z) => {
      const a = Math.atan2(z - 24, x);
      const halo = z - (46 - (x - shift) * (x - shift) / 30);
      if (halo > -1.4 && halo < 1 && Math.abs(x) < 13 && y > 0) return Math.abs(x - shift) < 6 ? hairLit : hairHi;
      if ((((a * 7.5) % 1) + 1) % 1 < 0.2) return hairDk;
      return hair;
    });
    // 三つ編み（左右交互の束）
    const node = k => {
      const u = k / 6;
      return [sw * u * u * 1.4, 13.5 + Math.sin(u * 2.6) * 2.2, 29 - k * 4.1];
    };
    for (let k = 0; k < 6; k++) {
      const [x, y, z] = node(k), s = k % 2 ? 1 : -1, w = 6.4 - k * 0.5;
      const shine = Math.floor(t / 4) % 8 === k;
      const m = k % 2 ? hair : hairHi;
      S.rod([x + s * w * 0.75, y, z + 1.6], [x - s * w * 0.3, y + 0.8, z - 2.6], w * 0.62, w * 0.46, m);
      S.ell(x + s * w * 0.55, y + 0.4, z + 0.8, w * 0.72, w * 0.66, w * 0.56, m, (lx, ly, lz) => (lz > z + 0.8 + w * 0.22 ? (shine ? shineC : hairLit) : m));
    }
    // 赤いリボンと毛先
    const [ex, ey, ez] = node(6);
    for (const d of [-2.4, 0, 2.4]) S.rod([ex, ey, ez], [ex + d + sw * 0.3, ey + 1, ez - 7 + Math.abs(d) * 0.4], 2.4, 0.3, d ? hairHi : hair);
    for (const s of [-1, 1]) {
      S.rod([ex, ey + 2, ez + 1], [ex + s * 7.4, ey + 2, ez + 3.6], 1, 3.2, ribbon);
      S.rod([ex, ey + 2, ez], [ex + s * 4 + sw * 0.3, ey + 3, ez - 6], 1.2, 1.8, ribbonDk);
    }
    S.ell(ex, ey + 2.6, ez + 1, 2.8, 2.8, 2.8, ribbon);
    S.xf(null);
    for (let k = 0; k < 3; k++) {
      const s = (t + k * 16) % 48;
      if (s < 10) S.spark([[-16, 4, 48], [12, -14, 48], [-22, 14, 22]][k], s > 2 && s < 7 ? 3 : 2, gold);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return braided_hair_iso;
},
function(){
const spinning_dizzy_eyes_iso = (() => {
  // ぐるぐる回る目　12fps・48コマ（アイソメトリック立体）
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

  const OX = 39.6, OY = 61.5, K = 0.845;
  const skin = ramp("#ffd6ae", 0.42), hair = ramp("#955530"), hairHi = ramp("#bd7a44"), hairLit = ramp("#e0a868", 0.5);
  const white = ramp("#eef2fa", 0.25), pink = ramp("#ff9dba"), starC = ramp("#ffd04a"), sweat = ramp("#62b4ee"), shirt = ramp("#3a7bd5");
  const ink = flat("#251728"), pale = flat("#7f60c8"), brow = flat("#4a2418"), wt = flat("#ffffff"), y1 = flat("#ffd04a"), y2 = flat("#fff29a"), y3 = flat("#e8a52a");

  function build(t, S) {
    const ph = t * TAU / N, wob = Math.sin(ph * 2) * 1.2;
    // 星（頭上を一周。奥の星は頭に隠れる）
    const big = ["....a....", "...bab...", "...aaa...", "baaaaaaac", ".aaaaaac.", "..aaaac..", "..aacac..", ".aac.cac.", ".c.....c."];
    const small = ["...a...", "..bab..", "aaaaaaa", ".aaaac.", "..aac..", ".aa.cc.", ".c...c."];
    for (let k = 0; k < 4; k++) {
      const a = ph + k * TAU / 4, x = Math.cos(a) * 24, y = Math.sin(a) * 24;
      const front = x + y > 0;
      S.stamp([x, y, 45], front ? big : small, { a: y1, b: y2, c: y3 }, front ? 8 : 0);
    }
    S.xf(Rz(-0.55));
    // 顔の上半分（頬の下で切れる）
    S.cyl(wob, 0, 0, 5, 19.6, 20, skin);
    S.ell(wob, 0, 5, 20, 18.5, 30, skin, (x, y, z) => (z < 5 ? null : skin));
    for (const s of [-1, 1]) S.ell(wob + s * 20, 0, 11, 2.6, 3.4, 5, skin);
    // 髪
    S.ell(wob, -0.4, 6.4, 21, 19.6, 31, hair, (x, y, z) => {
      const u = x - wob;
      const edge = 27 + Math.abs(((u + 49) % 9) - 4.5) * 1.2 - u * u / 60;
      if (y > 1 && z < edge) return null;
      if (y <= 1 && z < 14) return null;
      return z > 33 && Math.abs(u + 6) < 6 && y > 3 ? hairLit : ((u + 49) % 7) < 1.6 ? hairHi : hair;
    });
    // 渦巻きの目
    for (const side of [0, 1]) {
      const s = side ? 1 : -1, cx = wob + s * 8.2, cz = 16, dir = side ? -1 : 1;
      S.ell(cx, 16.4, cz, 7.6, 3.6, 7.8, white, (x, y, z) => {
        const dx = x - cx, dz = z - cz, r = Math.hypot(dx, dz);
        if (r > 6.9) return ink;
        const a = Math.atan2(dz, dx) * dir;
        const turn = (((r / 3 - a / TAU - dir * 0 + t / 16) % 1) + 1) % 1;
        return turn < 0.34 ? ink : white;
      });
      S.wire([[cx - 6, 17.4, cz + 9.6 + (side ? 1.6 : 0)], [cx + 6, 17.4, cz + 9.6 + (side ? 0 : 1.6)]], brow, 6);
      S.ell(wob + s * 13.6, 13, 5.6, 3.2, 2, 1.8, pink);
    }
    // 青ざめ線
    for (let k = -2; k <= 2; k++) S.wire([[wob + k * 3, 18.4, 26 + (k & 1)], [wob + k * 3, 18.4, 21 + (k & 1)]], pale, 5);
    S.wire([[wob - 3, 19, 5], [wob - 1, 19, 3.6], [wob + 1, 19, 5], [wob + 3, 19, 3.6]], brow, 6);
    // 汗
    const d = ((t % 24) / 24) * 9;
    S.ell(wob + 21, 8, 25 - d, 3.2, 3.2, 3.6, sweat);
    S.rod([wob + 21, 8, 26.6 - d], [wob + 21, 8, 33 - d], 2.8, 0, sweat);
    S.dot([wob + 20.4, 10.6, 27 - d], wt, 6);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spinning_dizzy_eyes_iso;
},
function(){
const lemon_battery_iso = (() => {
  // レモン電池　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 52.7, K = 0.875;
  const wood = ramp("#bd7a44"), woodHi = ramp("#e0a868", 0.5), woodDk = ramp("#955530"), lemon = ramp("#ffd04a", 0.45), lemonHi = ramp("#fff29a", 0.4), lemonDk = ramp("#e8a52a");
  const copper = ramp("#d8743a", 0.5), zinc = ramp("#949db8"), redW = ramp("#d02432"), blackW = ramp("#463c56"), lampOn = ramp("#ec3d3c", 0.45), lampOff = ramp("#a3162a"), steel = ramp("#c6cee0", 0.5);
  const white = flat("#ffffff"), e1 = flat("#fff29a"), e2 = flat("#ffd04a"), ray = flat("#ff7a62");

  function build(t, S) {
    const glow = Math.floor(t / 6) % 2 === 0;
    // 机の板
    S.box(0, 0, 2, 27, 13, 2, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.floor((y + 40) / 6) % 2 ? wood : woodHi) : woodDk));
    const xs = [-18, 0, 18];
    for (const x of xs) {
      S.ell(x, 3, 11, 8.2, 8.6, 7, lemon, (lx, ly, lz) => (Math.sin(lx * 2.3 + lz * 1.9) + Math.sin(ly * 2.1 - lz) > 1.5 ? lemonDk : lz > 15.4 ? lemonHi : lemon));
      S.ell(x, 11.4, 11, 2.2, 2.2, 2.2, lemonDk);
      S.ell(x, -5.4, 11, 2.2, 2.2, 2.2, lemonDk);
      S.box(x - 4, 3, 19.5, 1.7, 2.4, 5, copper);
      S.box(x + 4, 3, 19.5, 1.7, 2.4, 5, zinc);
    }
    // 赤い灯の台
    S.cyl(0, -9, 4, 20, 2, 2, steel);
    S.box(0, -9, 21, 8, 4.4, 2, steel);
    const lamp = glow ? lampOn : lampOff;
    S.cyl(0, -9, 23, 30, 6, 6, lamp);
    S.ell(0, -9, 30, 6, 6, 6, lamp);
    S.ell(-1.6, -4, 31, 1.2, 1.6, 2.4, lamp, () => (glow ? white : ray));
    // 導線
    const wires = [
      [[-22, 3, 24], [-28, 2, 33], [-22, -7, 36], [-7, -9, 22]],
      [[-14, 3, 24], [-12, 4, 32], [-7, 4, 32], [-4, 3, 24]],
      [[4, 3, 24], [7, 4, 32], [12, 4, 32], [14, 3, 24]],
      [[22, 3, 24], [28, 2, 33], [22, -7, 36], [7, -9, 22]]
    ];
    wires.forEach((w, i) => S.chain(w, 1.2, 1.2, i % 2 ? blackW : redW, null, 1.1));
    // 流れる電気の粒
    wires.forEach((w, i) => {
      const lens = [];
      let total = 0;
      for (let k = 1; k < w.length; k++) { lens.push(Math.hypot(w[k][0] - w[k - 1][0], w[k][1] - w[k - 1][1], w[k][2] - w[k - 1][2])); total += lens[k - 1]; }
      for (let j = 0; j < 2; j++) {
        let s = (1 - ((t / 24 + j * 0.5 + i * 0.13) % 1)) * total, k = 0;
        while (k < lens.length - 1 && s > lens[k]) { s -= lens[k]; k++; }
        const u = s / lens[k], a = w[k], b = w[k + 1];
        S.stamp([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], [".a.", "aba", ".a."], { a: e2, b: e1 }, 5);
      }
    });
    if (glow) {
      for (const [x, y, z] of [[-1, 1, 0], [1, -1, 0], [-0.6, 0.6, 0.8], [0.6, -0.6, 0.8], [0, 0, 1]]) {
        S.wire([[x * 8, -9 + y * 8, 31 + z * 8], [x * 11, -9 + y * 11, 31 + z * 11]], ray, 30);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lemon_battery_iso;
},
function(){
const periscope_iso = (() => {
  // 潜望鏡　12fps・48コマ（アイソメトリック立体）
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

  const OX = 43.9, OY = 63.7, K = 0.872;
  const tube = ramp("#2f9a52"), tubeHi = ramp("#62c45a", 0.45), tubeDk = ramp("#1d6b46"), tape = ramp("#e8a52a"), slot = ramp("#2c2438", 0.35), mirror = ramp("#b8e6ff", 0.3), lens = ramp("#949db8");
  const sky = flat("#62b4ee"), skyHi = flat("#b8e6ff"), hill = flat("#2f9a52"), hill2 = flat("#1d6b46"), peak = flat("#2b4aa6"), snow = flat("#eef2fa"), sun = flat("#fff29a");
  const beam = flat("#e8a52a"), beamHi = flat("#fff29a"), white = flat("#ffffff");

  function build(t, S) {
    const ph = t * TAU / N, cloud = Math.sin(ph) * 3;
    const w = 6.4;
    const skinT = (x, y, z) => (((x + z + 90) % 17) < 0.9 ? tubeDk : tube);
    // Z字形の紙筒（縦の胴と、上下の曲がり口）
    S.box(0, 0, 27, 9, w, 27, tube, skinT);
    S.box(-13.5, 0, 45, 4.5, w, 9, tubeHi);
    S.box(13.5, 0, 9, 4.5, w, 9, tubeHi);
    // 折り目のテープ
    for (const z of [19, 35]) S.box(0, 0, z, 9.5, w + 0.5, 1.4, tape);
    // 内部が見える切り口
    const cut = (x0, x1, z0, z1) => S.box((x0 + x1) / 2, w, (z0 + z1) / 2, (x1 - x0) / 2, 0.4, (z1 - z0) / 2, slot);
    cut(-4.6, 4.6, 5, 49);
    cut(-15, 2, 41, 49);
    cut(-2, 15, 5, 13);
    // 二枚の鏡
    const glass = (x, y, z) => (((x + z + (t >> 2) + 140) % 7) < 2 ? flat("#ffffff") : mirror);
    S.rod([-5.4, w + 1.4, 40], [5.4, w + 1.4, 50.6], 1.7, 1.7, mirror, glass);
    S.rod([-5.4, w + 1.4, 3.4], [5.4, w + 1.4, 14], 1.7, 1.7, mirror, glass);
    // 光の道
    const path = [[-15, w + 3.4, 45], [0, w + 3.4, 45], [0, w + 3.4, 9], [16, w + 3.4, 9]];
    S.wire(path, beam, 1.5);
    const len = [15, 36, 16];
    for (let j = 0; j < 4; j++) {
      let s = ((t / 48 + j / 4) % 1) * 67, k = 0;
      while (k < 2 && s > len[k]) { s -= len[k]; k++; }
      const u = Math.min(1, s / len[k]), a = path[k], b = path[k + 1];
      S.stamp([a[0] + (b[0] - a[0]) * u, a[1], a[2] + (b[2] - a[2]) * u], ["..a..", "..b..", "abbba", "..b..", "..a.."], { a: beam, b: beamHi }, 4);
    }
    // 景色が映る上の窓（左手前向き）
    S.rod([-19, w - 1, 45], [-19, w + 3.4, 45], 10, 10, lens);
    S.rod([-19, w + 3, 45], [-19, w + 4, 45], 8, 8, mirror, () => null);
    S.ell(-19, w + 3.6, 45, 8.2, 1.4, 8.2, mirror, (x, y, z) => {
      const u = x + 19, v = z - 45;
      if (v < -3.6 - u * 0.3) return v < -6 ? hill2 : hill;
      if (v < 0.6 - Math.abs(u + 1) * 0.9) return v > -1 ? snow : peak;
      if (Math.hypot(u - 3, v - 3.6) < 1.7) return sun;
      if (Math.hypot((u + 2 - cloud) / 1.9, v - 2.4) < 1.6) return white;
      return v > 2.6 ? sky : skyHi;
    });
    // 光が届く下の窓（右手前向き）
    S.rod([17, 0, 9], [21, 0, 9], 9, 9, lens);
    S.ell(21.4, 0, 9, 1.4, 7.4, 7.4, mirror, (x, y, z) => {
      const u = -y, v = z - 9;
      if (v < -3.2 - u * 0.3) return v < -5.4 ? hill2 : hill;
      if (v < 0.6 - Math.abs(u + 1) * 0.9) return v > -1 ? snow : peak;
      if (Math.hypot(u - 2.6, v - 3.2) < 1.6) return sun;
      return v > 2.4 ? sky : skyHi;
    });
    if (t % 24 < 8) S.spark([3, w + 4, 48], 3, skyHi);
    if ((t + 12) % 24 < 8) S.spark([-3, w + 4, 6], 3, skyHi);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return periscope_iso;
},
function(){
const chromosome_iso = (() => {
  // 染色体　12fps・48コマ（アイソメトリック立体）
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

  const OX = 36.2, OY = 42.1, K = 0.859;
  const body = ramp("#7f60c8", 0.55), bodyHi = ramp("#ab8ee8", 0.45), bodyDk = ramp("#553a94"), band = ramp("#35205c", 0.45), mint = ramp("#5fe0c4"), pink = ramp("#ff9dba"), gold = ramp("#ffd04a"), blue = ramp("#62b4ee");
  const spk = flat("#d8c4ff");

  function build(t, S) {
    const ph = t * TAU / N, rock = Math.sin(ph) * 0.22;
    const cx = -10, cz = 0;
    // X字の染色体（XZ平面でゆらりと回る）
    const R = (x, z) => [cx + x * Math.cos(rock) - z * Math.sin(rock), 0, cz + x * Math.sin(rock) + z * Math.cos(rock)];
    const arm = (ex, ez) => {
      const a = R(ex * 0.1, ez * 0.08), m = R(ex * 0.58, ez * 0.55), b = R(ex, ez);
      const mat = (lx, ly, lz) => ((lz > 3 && lz < 5.4) || (lz > 9 && lz < 11) ? band : body);
      S.rod(a, m, 3.4, 5.6, body, mat);
      S.rod(m, b, 5.6, 5, body, mat);
      S.ell(m[0], m[1], m[2], 5.6, 5.6, 5.6, body);
      S.ell(b[0], b[1], b[2], 5.4, 5.4, 5.4, bodyHi);
    };
    arm(-13, 17); arm(13, 28); arm(-13, -28); arm(13, -17);
    S.ell(cx, 0.5, cz, 4.8, 4.8, 4, bodyDk);
    // ほどけかけた二重らせん
    const hx = 17, hy = -13;
    const helix = (k, i) => {
      const u = k / 48, a = u * TAU * 2.3 - ph * 2 + i * Math.PI;
      const loose = 1 + Math.max(0, u - 0.7) * 1.4;
      return [hx + Math.cos(a) * 7 * loose - Math.max(0, u - 0.75) * 24, hy + Math.sin(a) * 7 * loose, 27 - u * 54];
    };
    for (let k = 0; k <= 48; k++) {
      for (let i = 0; i < 2; i++) {
        const p = helix(k, i);
        S.ell(p[0], p[1], p[2], 2, 2, 2, i ? mint : pink);
      }
      if (k % 4 === 2 && k < 40) {
        const p = helix(k, 0), q = helix(k, 1), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2]];
        S.rod(p, m, 0.9, 0.9, k % 8 === 2 ? gold : blue);
        S.rod(m, q, 0.9, 0.9, k % 8 === 2 ? blue : gold);
      }
    }
    // 巻き付く糸
    const w = Math.sin(ph * 2) * 2, tip = R(8, -13);
    S.chain([helix(48, 0), [tip[0] + 9, 3, tip[2] - 6 + w], [tip[0] - 1, 7.4, tip[2] - 1], [tip[0] - 6, 6, tip[2] + 4 - w * 0.5]], 1.3, 1.3, mint, null, 1.1);
    for (let k = 0; k < 3; k++) {
      const s = (t + k * 16) % 48;
      if (s < 10) S.spark([[-28, 4, 2], [4, -6, 32], [-24, 4, -28]][k], s > 2 && s < 7 ? 2 : 1, spk);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chromosome_iso;
},
function(){
const mineral_specimen_case_iso = (() => {
  // 鉱物標本箱　12fps・48コマ（アイソメトリック立体）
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

  const OX = 36.8, OY = 53.8, K = 0.652;
  const wood = ramp("#bd7a44"), woodDk = ramp("#955530"), woodHi = ramp("#e0a868", 0.5), floor = ramp("#ead9bd", 0.45), brass = ramp("#e8a52a");
  const glass = ramp("#62b4ee", 0.35), glassHi = ramp("#b8e6ff", 0.25), shine = ramp("#eef2fa", 0.15);
  const stones = [
    ["#d02432", "#ff9dba", 0], ["#2b4aa6", "#b8e6ff", 1], ["#2f9a52", "#b5e87a", 2],
    ["#e8a52a", "#fff29a", 3], ["#7f60c8", "#d8c4ff", 1], ["#22b0a4", "#c4fff0", 0],
    ["#463c56", "#c6cee0", 2], ["#c6cee0", "#ffffff", 3], ["#955530", "#e0a868", 2]
  ].map(([c, hi, form]) => ({ m: ramp(c), m2: ramp(c, 0.7), hi: flat(hi), form }));
  const white = flat("#ffffff"), gold = flat("#fff29a");

  function build(t, S) {
    const act = Math.floor(t * 9 / 48), u = (t * 9 % 48) / 48;
    const hx = 25, hy = 22;
    // 開いたガラス蓋（奥の蝶番）
    S.xf(Rx(0.34), [0, -hy, 11]);
    S.box(0, -hy, 25, hx, 1.6, 14, wood);
    S.box(0, -hy + 1.8, 25, hx - 3, 0.5, 11, glass, (x, y, z) => {
      const s = (x + z - t + 144) % 48;
      return s < 3.4 ? shine : s < 6 || (s > 10 && s < 12.4) ? glassHi : glass;
    });
    S.xf(null);
    // 木箱
    S.box(0, 0, 2, hx, hy, 2, woodDk);
    S.box(0, -hy + 1.5, 7.5, hx, 1.5, 4.5, wood);
    S.box(-hx + 1.5, 0, 7.5, 1.5, hy, 4.5, wood);
    S.box(0, 0, 4.4, hx - 2, hy - 2, 0.5, floor);
    // 仕切り
    const cw = (hx - 3) * 2 / 3, ch = (hy - 3) * 2 / 3;
    for (const k of [-0.5, 0.5]) {
      S.box(k * cw, 0, 7, 0.9, hy - 3, 2.6, woodHi);
      S.box(0, k * ch, 7, hx - 3, 0.9, 2.6, woodHi);
    }
    S.box(hx - 1.5, 0, 7.5, 1.5, hy, 4.5, woodHi);
    S.box(0, hy - 1.5, 7.5, hx, 1.5, 4.5, wood);
    S.box(0, hy + 0.4, 7, 4.5, 0.6, 2.4, brass);
    // 九つの小石
    for (let k = 0; k < 9; k++) {
      const s = stones[k];
      const x = (k % 3 - 1) * cw, y = (Math.floor(k / 3) - 1) * ch;
      const rise = k === act ? Math.sin(u * Math.PI) * 9 : 0;
      const z = 9 + rise;
      if (s.form === 0) {
        S.ell(x, y, z, 5.2, 4.4, 4.2, s.m);
      } else if (s.form === 1) {
        S.cyl(x, y, z - 4, z - 1, 4.6, 4.6, s.m2);
        for (const [dx, dy, h] of [[0, 0, 11], [-3, 2, 6], [3, 1, 7.4]]) S.rod([x + dx, y + dy, z - 2], [x + dx * 1.4, y + dy * 1.4, z - 2 + h], 2.6, 0, s.m);
      } else if (s.form === 2) {
        S.ell(x - 1, y, z - 0.6, 4.6, 4, 3.4, s.m);
        S.ell(x + 2, y + 1.6, z - 1.4, 3, 3, 2.6, s.m2);
        S.rod([x - 1, y - 1, z], [x + 1, y - 2, z + 5.6], 3, 0.8, s.m);
      } else {
        S.box(x, y, z, 3.8, 3.8, 3.6, s.m);
      }
      S.dot([x - 1.6, y + 1, z + 4.6], s.hi, 3);
      if (k === act) {
        S.spark([x - 3, y + 3, z + 5], u > 0.2 && u < 0.8 ? 3 : 2, s.hi === white ? gold : s.hi);
        if (u > 0.3 && u < 0.7) S.spark([x + 5, y - 2, z + 4], 1, gold);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mineral_specimen_case_iso;
},
function(){
const dirndl_dress_iso = (() => {
  // ディアンドル　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 57.9, K = 0.875;
  const red = ramp("#d02432"), redHi = ramp("#ec3d3c", 0.5), redDk = ramp("#a3162a"), apron = ramp("#fffaf0", 0.32), apronDk = ramp("#ead9bd", 0.42);
  const green = ramp("#2f9a52"), greenDk = ramp("#1d6b46"), blouse = ramp("#eef2fa", 0.35), gold = ramp("#ffd04a"), neck = ramp("#463c56", 0.4), cream = ramp("#ead9bd", 0.4);
  const lace = flat("#fffaf0"), eye = flat("#ffd04a"), pinkC = flat("#c4487c"), wt = flat("#ffffff");

  function build(t, S) {
    const ph = t * TAU / N, sw = Math.sin(ph) * 3.6, fl = Math.cos(ph * 2);
    S.xf(Rz(-0.5));
    // 赤い裾広のスカート（腰を支点にくるりと揺れる）
    S.xf(mm(Rz(-0.5), Ry(-sw * 0.04)), [0, 0, 29]);
    S.cyl(0, 0, 3, 29, 22, 8.6, red, (x, y, z) => {
      const w = Math.sin(Math.atan2(y, x) * 11 + Math.sin(ph) * 0.9);
      if (z > 6.4 && z < 8.4) return eye;
      return w > 0.45 ? redHi : w < -0.5 ? redDk : red;
    });
    // 白い前掛け（スカートの前面に沿う）
    S.cyl(0, 0, 8, 28, 20.6, 9.8, apron, (x, y, z) => {
      const d = Math.atan2(y, x) - Math.PI / 2;
      if (Math.abs(d) > 0.66 || (z < 9.6 && Math.sin(d * 16) > 0.3)) return null;
      if (z > 10.4 && z < 12) return pinkC;
      return Math.abs(Math.abs(d) - 0.32) < 0.06 ? apronDk : apron;
    });
    for (let k = 0; k < 18; k++) {
      const a = k * TAU / 18;
      S.ell(Math.cos(a) * 21, Math.sin(a) * 21, 3.4 + Math.sin(a * 3 + ph * 2) * 1.4, 3, 3, 1.8, k % 2 ? red : redDk);
    }
    // 白い前掛け（スカートの前面に沿う）
    for (let j = 0; j < 12; j++) {
      const u = j / 11, z = 8 + u * 20, r = 22 - Math.pow((z - 3) / 25, 0.8) * 13.6 + 1.3, off = sw * (1 - (z - 3) / 25);
      S.cyl(off, 0, z - 1.2, z + 1.2, r + 0.4, r - 0.5, apron, (x, y, zz) => {
        const a = Math.atan2(y, x - off), d = a - Math.PI / 2;
        if (Math.abs(d) > 0.66) return null;
        if (j === 0 && Math.sin(d * 16) > 0.3) return null;
        if (zz > 10 && zz < 11.6) return pinkC;
        return Math.abs(Math.abs(d) - 0.32) < 0.06 ? apronDk : apron;
      });
    }
    S.xf(Rz(-0.5));
    // 腰紐とリボン
    S.cyl(0, 0, 27.5, 30.6, 9.8, 9.4, cream);
    for (const s of [-1, 1]) S.ell(6 + s * 3, 9, 29, 3, 1.8, 2.2, apron);
    S.ell(6, 10, 29, 1.8, 1.8, 1.8, cream);
    for (const s of [0, 1]) S.rod([6, 11, 28], [7 + s * 3 + sw * 0.4, 13 + s, 18 + s * 2], 1, 1.7, s ? apronDk : apron);
    // 緑の胴着と編み上げ紐
    S.cyl(0, 0, 30, 43, 8.6, 11, green, (x, y, z) => {
      if (y > 5 && Math.abs(x) < 3.6) return Math.abs(Math.abs(x) - (((z - 30) % 4) < 2 ? ((z - 30) % 2) * 1.5 : 3 - ((z - 30) % 2) * 1.5)) < 0.8 ? lace : greenDk;
      if (y > 3 && z > 39 && Math.abs(x) < (z - 39) * 1.7) return blouse;
      return Math.abs(Math.abs(x) - 6.4) < 0.7 ? greenDk : green;
    });
    for (let z = 31; z <= 39; z += 4) for (const x of [-4, 4]) S.dot([x, 10.6, z], eye, 3);
    // 白い上衣の肩と襟
    S.ell(0, 0, 43, 11, 9.4, 4, blouse);
    S.ell(0, 1, 46.6, 5, 4.6, 1.6, apronDk);
    S.ell(0, 1, 47.4, 3.4, 3.2, 1.2, neck);
    S.ell(0, 9.6, 41.6, 1.6, 1.4, 1.8, gold);
    // 膨らみ袖
    for (const s of [-1, 1]) {
      const x = s * 15;
      S.ell(x, 0, 42, 7.6, 7.4, 7, blouse, (lx, ly, lz) => (Math.abs(Math.sin(Math.atan2(ly, lx - x) * 4)) < 0.16 && lz < 45 ? apronDk : blouse));
      S.cyl(x + s * 1.6, 0, 33.4, 36.6, 3.8, 4.4, red);
      S.cyl(x + s * 2, 0, 31.4, 33.4, 4.8, 4, blouse);
    }
    S.xf(null);
    for (let k = 0; k < 3; k++) {
      const s = (t + k * 16) % 48;
      if (s < 10) S.spark([[-26, 8, 18], [20, -12, 16], [-16, 4, 52]][k], s > 2 && s < 7 ? 2 : 1, eye);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dirndl_dress_iso;
}
]);
