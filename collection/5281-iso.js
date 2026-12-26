window.pixelBatch("5281-iso",[
function(){
const lamassu_iso = (() => {
  // 人面有翼の守護牛ラマッス　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 36.9, OY = 65, K = 0.894, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("#b4adac", 0.55), far = ramp("#8a8496", 0.55), skin = ramp("#e6c8a4", 0.45), hoof = ramp("#5a5068");
  const hair = ramp("#4a3858", 0.45), curl = ramp("#66506a", 0.45), gold = ramp("#ffcb3d", 0.5), red = flat("#d02432");
  const fea = ramp("#c2cede", 0.5), feaB = ramp("#8d9abc", 0.5), white = flat("#ffffff"), dark = flat("#251728"), lip = flat("#a3485a");

  function build(t, S) {
    const ph = t * TAU / N, open = 0.5 - 0.5 * Math.cos(ph + 2.2);
    const wing = (sg) => {
      const root = [sg * 6, 0, 28];
      for (let i = 0; i < 7; i++) {
        const k = i / 6, a = 0.08 + k * (0.45 + 0.95 * open), len = (17 + 13 * k) * (0.75 + 0.25 * open);
        const tip = vadd(root, [sg * (4 + 4 * open), -Math.cos(a) * len, Math.sin(a) * len]);
        S.leaf(root, tip, 3.6, 1.2, i % 2 ? fea : feaB, null, [sg, 0.5, 0.3]);
      }
      S.ell(sg * 7.5, -3, 29, 2.6, 7, 5, fea);
    };
    wing(-1);
    const sway = Math.sin(ph) * 2;
    S.curve([0, -15, 23], [0, -25, 24], [sway, -22, 8], 1.8, 1.4, stone);
    S.ell(sway, -22, 6, 2.8, 2.8, 4.6, curl);
    for (const [x, y, m] of [[-5, -9, far], [-5, 9, far], [5, -10, stone], [5, 10, stone]]) {
      S.rod([x, y, 17], [x, y + (y > 0 ? 1 : -1), 4], 3.4, 2.5, m);
      S.cyl(x, y + (y > 0 ? 1 : -1), 0, 3.4, 3.4, 3, hoof);
    }
    S.ell(0, -2, 20, 8.5, 15.5, 9, stone);
    S.ell(0, -10, 21, 8.6, 8.6, 8.6, stone);
    S.ell(0, 9, 23, 8, 8, 10, stone);
    S.wire([8.6, -7, 17], [7.4, 2, 13], far[1]);
    S.ell(0, 12, 34, 7, 7.5, 9, hair);
    for (let i = 0; i < 4; i++) for (const sg of [-1, 1]) S.ball([sg * 5.6, 14, 37 - i * 3.6], 2.5, i % 2 ? curl : hair);
    S.xf(Rz(-0.55), [0, 15, 0]);
    S.ell(0, 17, 38, 6.4, 6.4, 7.2, skin);
    S.ell(0, 20.5, 29.5, 5.2, 4, 7.5, hair, (x, y, z) => ((Math.floor(x + 20) + Math.floor(z / 1.6)) % 3 === 0 ? curl : hair));
    S.ell(0, 22.6, 34.2, 4.6, 1.8, 1.4, curl);
    S.ell(0, 23, 37.4, 1.3, 1.6, 2, skin);
    const blink = t > 30 && t < 34;
    for (const sg of [-1, 1]) {
      const e = [sg * 2.8, 22.7, 40];
      S.wire([sg * 1.2, 23, 42.2], [sg * 4.6, 22, 42.2], dark[0]);
      if (blink) S.mark(vadd(e, [0, 0, -1]), dark[0], 2, 1, 6);
      else { S.mark(e, white[0], 2, 2, 6); S.mark(vadd(e, [-sg * 0.4, 0, 0]), dark[0], 1, 2, 7); }
    }
    S.mark([0, 24.6, 33], lip[0], 2, 1, 6);
    S.cyl(0, 15.5, 44, 49, 4.6, 5, gold);
    S.cyl(0, 15.5, 44, 45.6, 5.4, 5.4, gold);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8, x = Math.cos(a) * 4.2, y = 15.5 + Math.sin(a) * 4.2;
      S.rod([x, y, 48], [x * 1.08, y + Math.sin(a) * 0.4, 53], 1.7, 0.4, gold);
      S.mark([x * 1.2, y + Math.sin(a) * 1.2, 46], red[0], 1, 1, 3);
    }
    S.xf(null);
    wing(1);
    const tw = t % 16, k = Math.floor(t / 16);
    if (tw < 6) S.spark([[-5, 17, 53], [6, 19, 46], [3, 22, 52]][k], [1, 2, 3, 2, 1, 1][tw], white[0], flat("#ffe466")[0]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lamassu_iso;
},
function(){
const peryton_iso = (() => {
  // 鳥翼の鹿ペリュトン　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 36.8, OY = 61, K = 0.809, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const fur = ramp("#a3562a"), pale = ramp("#dfc096", 0.45), horn = ramp("#eed6a4", 0.5), hoof = ramp("#3a2028");
  const gA = ramp("#2f8c50"), gB = ramp("#56b85a", 0.5), gC = ramp("#1d6248", 0.45), shadowC = flat("#4a4670"), shadowE = flat("#635f8a");
  const dark = flat("#251728"), eyeC = flat("#ffe466");

  function build(t, S) {
    const ph = t * TAU / N, bob = 1.8 * Math.sin(ph), flap = Math.sin(ph * 2 + 0.6), wx = 1.8 * Math.sin(ph * 2);
    // 人の形の影
    const sx = 6, sy = 4;
    S.cyl(sx - 4 + wx, sy + 17, -0.6, 0.6, 4.4, 4.4, shadowC);
    S.vpr(-0.6, 0.6, [[sx - 3, sy + 12], [sx + 3, sy + 12], [sx + 3, sy - 1], [sx - 3, sy - 1]], shadowC);
    S.rod([sx - 2, sy + 9, 0], [sx - 10 + wx, sy + 3, 0], 1.3, 1, shadowC);
    S.rod([sx + 2, sy + 9, 0], [sx + 12 - wx, sy + 5, 0], 1.3, 1, shadowC);
    S.rod([sx - 1, sy, 0], [sx - 5 + wx, sy - 13, 0], 1.6, 1, shadowC);
    S.rod([sx + 1, sy, 0], [sx + 6 - wx, sy - 13, 0], 1.6, 1, shadowC);
    S.wire([sx, sy + 10, 1], [sx + wx, sy + 1, 1], shadowE[0]);
    const Z = 24 + bob;
    const wing = (sg) => {
      const root = [sg * 4, sg > 0 ? 2 : -3, Z + 5];
      for (let i = 0; i < 5; i++) {
        const k = i / 4;
        const tip = sg > 0
          ? [20 - k * 3, -2 - k * 15, Z + 16 + flap * 10 - k * (15 + flap * 6)]
          : [-13 + k * 2, -10 - k * 13, Z + 22 + flap * 9 - k * (13 + flap * 5)];
        const mid = [sg * 12, (root[1] + tip[1]) / 2 + 3, (root[2] + tip[2]) / 2 + 6 + flap * 2];
        S.curve(root, mid, tip, 3.6, 0.8, [gB, gA, gC][i % 3], null, 7);
      }
      S.curve(root, [sg * 9, 0, Z + 13 + flap * 5], sg > 0 ? [17, -1, Z + 15 + flap * 9] : [-12, -9, Z + 20 + flap * 8], 3.2, 1.2, gB);
    };
    wing(-1);
    for (let i = 0; i < 4; i++) {
      const tip = [-6 + i * 4, -24 + Math.abs(i - 1.5) * 2, Z + 4 - i + Math.sin(ph + i)];
      S.leaf([0, -8, Z + 1], tip, 3.4, 1, i % 2 ? gB : gC);
    }
    for (const [x, y, m] of [[-4, -6, fur], [4, -7, fur], [-3.5, 7, fur], [3.5, 8, fur]]) {
      S.rod([x, y, Z - 3], [x, y - 2 + (y > 0 ? 4 : 0), Z - 10], 2.4, 1.4, m);
      S.rod([x, y - 2 + (y > 0 ? 4 : 0), Z - 10], [x, y - 1 + (y > 0 ? 2 : -1), Z - 17], 1.3, 1.1, m);
      S.ball([x, y - 1 + (y > 0 ? 2 : -1), Z - 17.5], 1.8, hoof);
    }
    S.ell(0, 0, Z, 6.6, 11.5, 7.4, fur);
    S.ell(0.5, 2, Z - 3.4, 5.4, 8, 4.6, pale);
    S.rod([0, 8, Z + 2], [0, 13, Z + 12], 4.6, 3.2, fur);
    S.ell(0, 14, Z + 14, 5, 5.4, 5, fur);
    S.rod([0, 16, Z + 13], [0, 22, Z + 10], 3.2, 2, fur);
    S.ball([0, 21.5, Z + 9.2], 2, pale);
    S.ball([0, 23.8, Z + 10], 1.5, hoof);
    for (const sg of [-1, 1]) {
      S.leaf([sg * 3, 12.5, Z + 16], [sg * 10, 10, Z + 19], 2.3, 1, fur, null, [0.3, 0.8, 0.3]);
      S.curve([sg * 2.2, 13, Z + 18], [sg * 5, 12, Z + 30], [sg * 14, 9, Z + 31], 1.5, 0.7, horn);
      S.rod([sg * 4, 12.4, Z + 24], [sg * 9, 15, Z + 26], 0.9, 0.5, horn);
      S.rod([sg * 7, 11.4, Z + 28], [sg * 7, 12, Z + 34], 0.9, 0.5, horn);
    }
    S.mark([4.4, 17, Z + 16], eyeC[0], 2, 1, 6); S.mark([4.4, 17, Z + 15], dark[0], 2, 2, 6);
    S.mark([-1, 19, Z + 16], dark[0], 2, 2, 6);
    wing(1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return peryton_iso;
},
function(){
const akaname_iso = (() => {
  // 長い舌の垢嘗　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 34.1, OY = 54.5, K = 0.906, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#b56c2c"), woodD = ramp("#8a4a1e"), inside = ramp("#5a2c14", 0.45), hoop = ramp("#a8905a", 0.5);
  const skin = ramp("#668c6c", 0.55), cloth = ramp("#6e4258"), mop = ramp("#4a3454", 0.5), mopB = ramp("#2e2038", 0.4);
  const tong = ramp("#e03038", 0.5), tongD = flat("#8a1028"), eyeY = ramp("#ffe466", 0.35), dark = flat("#251728"), white = flat("#fffaf2"), mouth = flat("#4a0a1a");
  const water = flat("#bfe6ff");

  function build(t, S) {
    const ph = t * TAU / N, lick = 0.5 - 0.5 * Math.cos(t * TAU / 24), br = Math.sin(ph * 2) * 0.8;
    // 風呂桶（中は空洞に見せる）
    S.cyl(0, 0, 0, 12, 19, 22, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const r = Math.hypot(x, y); return r > 18.6 ? wood : r > 17.4 ? woodD : inside; }
      if ((z > 2 && z < 4.4) || (z > 8 && z < 10.4)) return hoop;
      return (Math.floor(Math.atan2(y, x) * 9 + 40) % 3 === 0) ? woodD : wood;
    });
    S.ell(-3, -3, 17 + br, 9, 9, 9, skin);
    S.ell(-3, -3, 14 + br, 9.6, 9.6, 5, cloth);
    for (const sg of [-1, 1]) { // 膝を立ててしゃがむ脚と縁をつかむ手
      const knee = [sg > 0 ? 10 : -8, sg > 0 ? -7 : 11, 23 + br];
      S.rod([sg > 0 ? 3 : -5, sg > 0 ? -5 : 3, 14], knee, 3.6, 2.8, skin);
      const foot = [sg > 0 ? 16 : -4, sg > 0 ? -2 : 18, 13];
      S.rod(knee, foot, 2.8, 2, skin);
      for (let k = -1; k <= 1; k++) S.rod(foot, [foot[0] + (sg > 0 ? 4 : k * 3), foot[1] + (sg > 0 ? k * 3 : 3), 11.5], 1.2, 0.8, skin);
    }
    const h = [3 + lick, 3 + lick, 31 + br - lick * 1.5];
    const fw = unit([1, 1, 0]), rt = unit([1, -1, 0]);
    const Q = (f, r, u) => vadd(vadd(vadd(h, vmul(fw, f)), vmul(rt, r)), [0, 0, u]);
    [[-4, -13, -14], [-5, -15, -1], [-6, -10, 9], [-5, -4, 13], [-4, 4, 14], [-6, 11, 10], [-4, 15, 0], [-3, 13, -12], [-11, -5, 5], [-11, 6, 4], [-10, 1, -8]].forEach((l, i) => {
      const w = Math.sin(ph * 2 + i * 1.3) * 1.3;
      S.curve(Q(-2, l[1] * 0.35, 3), Q(l[0] * 0.7, l[1] * 0.85 + w * 0.4, l[2] * 0.6 + 4), Q(l[0], l[1] + w, l[2] + 1), 3.8, 0.5, i % 3 === 0 ? mopB : mop);
    });
    S.ball(Q(-3, 0, 1), 9.6, mop);
    S.ball(Q(1.5, 0, -1), 8.6, skin);
    for (const [r, d] of [[-7, -4], [-3, -1], [2, -5], [6.5, -2]]) S.rod(Q(3, r * 0.6, 8), Q(9, r, 4 + d * 0.5), 2.4, 0.4, mop);
    for (const sg of [-1, 1]) {
      S.ball(Q(8.2, sg * 4.2, 0.6), 3.2, eyeY);
      S.mark(Q(11.6, sg * 4, 0.8), dark[0], 2, 2, 6);
      S.mark(Q(11.6, sg * 4.6, 2.4), white[0], 1, 1, 8);
    }
    S.ell(Q(8, 0, -5)[0], Q(8, 0, -5)[1], Q(8, 0, -5)[2], 3.6, 3.6, 2.2, mouth);
    S.mark(Q(11.4, -2.6, -4), white[0], 1, 2, 5); S.mark(Q(11.4, 2.8, -4), white[0], 1, 2, 5);
    const a = Q(10, 0.5, -5.6), m = [21, 6, 13 - lick * 2], tip = [21 + lick * 5, -6 - lick * 3, 16 + lick * 15];
    S.curve(a, [15, 14, 17], m, 2.4, 3.8, tong, null, 8);
    S.curve(m, [28, 0, 10 + lick * 4], tip, 3.8, 2.4, tong, null, 8);
    S.wire(vadd(a, [1, 1, 0]), [18, 11, 20 - lick], tongD[0]);
    if (lick > 0.85) for (const [dx, dz] of [[4, 5], [6, 0], [-2, 7]]) S.spark(vadd(tip, [dx, -dx * 0.3, dz]), 1, flat("#cfefff")[0]);
    const dq = (t % 24) / 24;
    S.spark([23, 8, 11 - dq * 11], dq < 0.5 ? 1 : 0, water[0]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return akaname_iso;
},
function(){
const ratatoskr_iso = (() => {
  // 世界樹を駆ける栗鼠　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37.7, OY = 56, K = 0.666, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bark = ramp("#6e452a"), barkD = ramp("#4a2c1e"), barkL = ramp("#92643a"), lf = ramp("#358a48"), lfB = ramp("#62b450", 0.5), lfD = ramp("#1e5e40");
  const fur = ramp("#c04a2a"), furD = ramp("#8e2c22"), sil = ramp("#c2c8da", 0.45), horn = ramp("#eed6a4", 0.45);
  const dark = flat("#251728"), white = flat("#ffffff"), talkC = flat("#ffd45a");

  function build(t, S) {
    const ph = t * TAU / N, v = Math.sin(ph), atEnd = Math.abs(v) < 0.38, d = t < 24 ? 1 : -1;
    const barkPat = (x, y, z) => {
      const g = Math.floor((Math.atan2(y + 5, x + 5) * 6 + 60) + Math.sin(z * 0.3) * 0.8) % 4;
      return g === 0 ? barkD : g === 2 ? barkL : bark;
    };
    S.cyl(-5, -5, 0, 50, 10, 7.8, bark, barkPat);
    for (const [x, y] of [[9, -4], [-4, 10], [-19, -2], [-3, -19], [5, 6]]) S.rod([-5 + (x + 5) * 0.4, -5 + (y + 5) * 0.4, 7], [x, y, 0.5], 4, 1.4, bark);
    S.ell(-7, 4.6, 26, 3, 1.4, 4, barkD);
    S.ell(-7, 5.6, 26, 1.8, 0.8, 2.8, dark);
    S.rod([-9, -5, 38], [-20, 0, 45], 3, 1.6, bark);
    [[-19, 2, 47, 9], [-13, -9, 55, 9.5], [-2, -6, 58, 9], [6, -12, 53, 9], [-12, 6, 53, 8], [8, -22, 50, 7.5]].forEach((c, i) => {
      const s = Math.sin(ph + i) * 0.8;
      S.ell(c[0] + s, c[1] - s, c[2], c[3], c[3], c[3] * 0.7, [lf, lfB, lfD][i % 3], (x, y, z) => {
        const n = (Math.floor(x * 0.9 + 90) * 7 + Math.floor(y * 0.9 + 90) * 3 + Math.floor(z * 1.1) * 5) % 11;
        return n < 2 ? lfD : n === 5 ? lfB : [lf, lfB, lfD][i % 3];
      });
    });
    // 栗鼠：d=+1 で頭が下、-1 で頭が上
    const zc = 23 + 6 * Math.cos(ph), bx = 10, by = 1;
    const P = (out, side, o) => [bx + out + side * 0.4, by + out * 0.3 - side, zc - o * d];
    const w = Math.sin(ph * 4) * 1.5;
    S.curve(P(1, 0, -7), P(19, -1 + w, -4), P(16, -4, -18), 3, 5.6, fur);
    S.curve(P(16, -4, -18), P(15, -5 + w, -27), P(7, -6 + w, -23), 5.6, 2, fur);
    S.curve(P(8, -8, -7), P(20, -9 + w, -9), P(17, -10, -20), 1.5, 1.5, sil);
    const step = atEnd ? 0 : (t % 6 < 3 ? 2 : -1);
    for (const [o, s] of [[5, 6], [5, -6], [-5, 6], [-5, -6]]) {
      const paw = P(-1.5, s * 1.2, o + (o > 0 ? 3 : -3) + step * (s > 0 ? 1 : -1));
      S.rod(P(3, s * 0.5, o), paw, 2.4, 1.4, furD);
      S.ball(paw, 1.6, sil);
    }
    S.ell(bx + 3, by + 1, zc, 5.2, 5.2, 8.4, fur);
    S.ell(bx + 6.2, by + 2, zc - d, 3, 3.4, 6, sil);
    const H = P(5, -0.5, 11.5);
    S.ball(H, 6.2, fur);
    const nose = vadd(H, [3.5, 3, -7.5 * d]);
    S.rod(vadd(H, [1.5, 1.5, -2 * d]), nose, 4, 1.8, sil);
    S.ball(vadd(nose, [0.8, 0.8, 0]), 1.3, dark);
    for (const s of [-1, 1]) S.rod(vadd(H, [s * 3 - 1, -s * 3 - 1, 3 * d]), vadd(H, [s * 5.4 - 1, -s * 5.4 - 1, 9 * d]), 2.2, 0.4, fur);
    S.rod(vadd(H, [3.8, 2.6, -2 * d]), vadd(H, [10, 7, -3 * d]), 1.3, 0.3, horn);
    const eyeP = vadd(H, [2.4, 4.6, 1.2 * d]);
    S.mark(vadd(eyeP, [-0.5, 0.5, 1]), white[0], 3, 3, 7); S.mark(eyeP, dark[0], 2, 2, 8);
    if (atEnd && t % 6 < 3) S.mark(vadd(H, [5.5, 3.4, -4 * d]), flat("#5a1020")[0], 2, 2, 8);
    if (atEnd) {
      const k = t % 6 < 3 ? 0 : 1;
      for (const [a, b] of [[10, 0], [12, -4], [10, 4]]) S.wire(vadd(H, [a + k, 7 + k, b]), vadd(H, [a + 2 + k, 9 + k, b * 1.3]), talkC[0], true);
    }
    for (let i = 0; i < 2; i++) {
      const q = ((t + i * 24) % N) / N;
      S.leaf([-22 + i * 40 + Math.sin(q * TAU) * 3, 6 - i * 22, 36 - q * 33], [-19 + i * 40 + Math.sin(q * TAU) * 3 + Math.cos(q * 8), 8 - i * 22, 36 - q * 33 + Math.sin(q * 8) * 2], 1.8, 0.8, lfB);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ratatoskr_iso;
},
function(){
const hand_brace_iso = (() => {
  // 手回しのクリックボール　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 59.9, K = 0.883, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#ac5c22"), woodT = ramp("#d8883a", 0.5), grain = ramp("#8a4a1c"), iron = ramp("#7f8cac"), ironD = ramp("#545f80"), ironL = ramp("#c4d4ea", 0.5);
  const gold = ramp("#ffcb3d", 0.5), chip = ramp("#e8b45c", 0.45), chipL = ramp("#fff0b4", 0.45), hole = flat("#4a200e");

  function build(t, S) {
    const a = t * TAU / 24, ox = Math.cos(a) * 14, oy = Math.sin(a) * 14;
    S.box(0, 0, 4.5, 20, 13, 4.5, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) < 3.6 ? hole : Math.floor(y + Math.sin(x * 0.25) * 2 + 40) % 6 === 0 ? wood : woodT;
      if (nx > 0.5) return Math.floor(Math.hypot(y - 2, z - 3) * 0.9) % 3 === 0 ? grain : wood;
      return Math.floor(z + Math.sin(x * 0.3) + 20) % 4 === 0 ? grain : wood;
    });
    S.rod([0, 0, 8.5], [0, 0, 19], 2.3, 2.3, iron, (x, y, z) => {
      const s = (Math.atan2(y, x) / TAU * 8 + z * 1.6 - t * 2 + 960) % 8;
      return s < 2 ? ironL : s < 5 ? iron : ironD;
    }, true);
    S.cyl(0, 0, 18, 24, 3.6, 4.2, iron);
    S.cyl(0, 0, 20, 21.4, 4.5, 4.5, ironD);
    const pts = [[0, 0, 24], [0, 0, 27], [ox, oy, 30], [ox, oy, 43], [0, 0, 46], [0, 0, 49]];
    S.path(pts, 2.2, 2.2, iron);
    S.ell(ox, oy, 36.5, 4.6, 4.6, 6.6, woodT, (x, y, z) => (Math.abs(z - 36.5) > 2.6 && Math.abs(z - 36.5) < 3.8 ? grain : woodT));
    S.cyl(0, 0, 48, 50, 3, 3, gold);
    S.ell(0, 0, 52.5, 10, 10, 4.2, woodT);
    S.ell(0, 0, 54.5, 6, 6, 2.6, woodT);
    const curl = (x, y, z, r, rot, mat) => {
      const pts2 = [];
      for (let i = 0; i <= 11; i++) {
        const k = i / 11, g = rot + k * TAU * 1.5, rr = r * (1 - k * 0.6);
        pts2.push([x + Math.cos(g) * rr, y - Math.cos(g) * rr * 0.4 + k * 1.5, z + Math.sin(g) * rr]);
      }
      S.path(pts2, 1.1, 0.8, mat);
    };
    for (let i = 0; i < 3; i++) {
      const q = ((t + i * 16) % N) / N, g = i * 2.1 + 0.3;
      const rr = 5 + q * 13;
      curl(Math.cos(g) * rr, Math.sin(g) * rr * 0.8, Math.max(11.5, 11 + Math.sin(q * Math.PI) * 10), 2.8, a * (i % 2 ? 1 : -1) + i, i % 2 ? chipL : chip);
    }
    curl(14, 8, 11.6, 3, 1, chip);
    curl(9, 11, 11.2, 2.4, 3, chipL);
    curl(-15, 9, 11.4, 2.6, 2, chip);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hand_brace_iso;
},
function(){
const leather_punch_set_iso = (() => {
  // 革細工の菱目打ちと木槌　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35, OY = 54.5, K = 0.708, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const hideC = ramp("#c06c24", 0.45), hideL = ramp("#df9438", 0.45), hideD = ramp("#984818"), iron = ramp("#7f8cac"), ironD = ramp("#545f80"), ironL = ramp("#b4c2da", 0.45);
  const wood = ramp("#bc7e36"), woodL = ramp("#e2a854", 0.45), woodD = ramp("#8a5220"), stitch = flat("#fbe0a0"), h1 = flat("#2a0c04"), h2 = flat("#ffd488");

  function build(t, S) {
    const q = (t + 24) % N, step = Math.floor(q / 16), k = q % 16, hitting = k >= 6 && k < 9;
    S.vpr(0, 4, [[-28, -12], [27, -13], [29, 13], [-25, 15]], hideC, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return hideD;
      const n = (Math.floor(x + 60) * 13 + Math.floor(y + 60) * 7) % 31;
      return n === 0 ? hideD : n === 5 ? hideL : hideC;
    });
    for (let x = -23; x < 24; x += 4) S.wire([x, -9, 4.3], [x + 1.5, -9, 4.3], stitch[0]);
    const HOLE = [-20, -5, 10];
    const Y = 4;
    for (let n = 0; n < 3; n++) {
      if (n < step || (n === step && k >= 7)) for (let i = 0; i < 4; i++) {
        const p = [HOLE[n] + i * 3.6, Y, 4.3];
        S.mark(p, h1[0], 2, 2, 3); S.mark([p[0], p[1], 3.2], h2[0], 2, 1, 3);
      }
    }
    const move = k >= 12 && step < 2 ? (HOLE[step + 1] - HOLE[step]) * (k - 11) / 4 : 0;
    const x0 = HOLE[step] + move, lift = k < 7 ? 6 : k < 12 ? 0 : 6;
    const z = 4 + lift - (hitting ? 1 : 0);
    for (let i = 0; i < 4; i++) S.rod([x0 + i * 3.6, Y, z + 10], [x0 + i * 3.6, Y, z], 1.5, 0.5, i % 2 ? iron : ironL, null, true);
    const mx = x0 + 5.4;
    S.box(mx, Y, z + 12, 7.6, 3, 3, iron);
    S.cyl(mx, Y, z + 14, z + 25, 4.4, 4.4, iron, (x, y, zz) => (Math.floor(zz) % 3 === 0 ? ironD : iron));
    S.cyl(mx, Y, z + 25, z + 28, 5.6, 5.6, ironL);
    const raise = [8, 9, 10, 10, 9, 7, 0, 0, 0, 2, 4, 5, 6, 7, 7, 8][k];
    const hz = Math.min(48, z + 34 + raise * 1.3), hx = mx + raise * 0.3;
    S.curve([hx, Y - 2, hz], [hx + 7, Y - 14, hz - 1], [hx + 9, Y - 28, hz - 8 - raise * 0.4], 2.2, 2.8, woodL);
    S.rod([hx - 7, Y, hz], [hx + 7, Y, hz], 5.4, 5.4, wood, (x, y, zz) => (zz < 1.8 || zz > 12.2 ? woodD : wood));
    if (k >= 6 && k < 10) {
      const r = k - 5;
      for (const [dx, dy] of [[-5 - r, 4 + r], [17 + r, 4], [3, 8 + r]]) S.spark([x0 + dx, Y + dy, 6], k < 8 ? 2 : 1, flat("#fff6c0")[0], flat("#ffc040")[0]);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return leather_punch_set_iso;
},
function(){
const hangiri_sushi_tub_iso = (() => {
  // 寿司飯の半切り桶　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37.5, OY = 57.9, K = 0.715, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c47e30", 0.5), woodL = ramp("#e6a94e", 0.45), woodD = ramp("#97521e"), cu = ramp("#e08848", 0.55), inner = ramp("#a8641e", 0.45);
  const rice = ramp("#f4f2ee", 0.3), riceD = ramp("#d4d4e4", 0.3), red = ramp("#e03438", 0.45), paper = ramp("#fffaf2", 0.3), rib = flat("#c47e30");
  const windA = flat("#8fc4ee"), steamA = flat("#ffffff"), steamB = flat("#b8c4e0");

  function build(t, S) {
    const ph = t * TAU / N, cut = Math.sin(ph * 2);
    S.cyl(0, 0, 0, 12, 22, 25, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const r = Math.hypot(x, y); return r > 22 ? woodL : inner; }
      if ((z > 1.5 && z < 4) || (z > 7.5 && z < 10)) return cu;
      return Math.floor(Math.atan2(y, x) * 10 + 40) % 4 === 0 ? woodD : wood;
    });
    const grain = (x, y, z) => ((Math.floor(x * 1.1 + 60) * 7 + Math.floor(y * 1.1 + 60) * 11 + Math.floor(z * 1.3)) % 13 < 3 ? riceD : rice);
    S.ell(0, 0, 11.5, 20, 20, 4.4, rice, grain);
    S.ell(-6 - cut * 2, 2, 13, 11, 10, 6, rice, grain);
    S.ell(8, -7, 12.5, 8, 8, 4.4, rice, grain);
    const m = [cut * 9, -cut * 9, 19];
    const top = vadd(m, [14, -16, 12]);
    S.rod(vadd(m, [2, -3, 1]), top, 2.1, 2.3, woodL);
    S.leaf(vadd(m, [-6, 6, -4]), vadd(m, [5, -6, 2]), 5.6, 1.8, woodL);
    S.ell(m[0] - 6, m[1] + 6.5, 15.6, 5, 5, 2.4, rice, grain);
    // うちわ
    const tilt = Math.sin(ph * 4) * 0.3;
    const base = [-6, -30, 18], U = unit([-0.2 + tilt, 0.1 - tilt, 1]), n = unit([0.55, 0.75, 0.36]);
    const V = unit(cross(n, U));
    const at = (u, v, f) => vadd(base, vadd(vadd(vmul(U, u), vmul(V, v)), vmul(n, f || 0)));
    S.rod(at(-4, 0), at(11, 0), 1.6, 1.6, woodL);
    S.leaf(at(8, 0), at(29, 0), 11, 1.2, red, null, n);
    S.leaf(at(10.5, 0, 1), at(26.5, 0, 1), 8.2, 1, paper, null, n);
    for (let i = -2; i <= 2; i++) S.wire(at(11, 0, 3), at(24.5 - Math.abs(i), i * 3.4, 3), rib[0]);
    S.mark(at(21, 1.4, 4), red[2], 3, 3, 8);
    for (let i = 0; i < 3; i++) {
      const q = ((t + i * 16) % N) / N, len = 3 + Math.round(Math.sin(q * Math.PI) * 6);
      for (let k = 0; k <= len; k++) {
        const p = [-4 - i * 4 - q * 17 + k, 4 + i * 3 + q * 7 - k * 0.4, 22 + q * 15 + Math.sin(k * 0.8 + ph * 4) * 1.5];
        S.dot(p, steamA[0]); S.dot(p, steamB[0], 0, 1);
      }
    }
    const w = t % 12;
    for (const p of [[-3, -20, 40], [2, -18, 33]]) S.wire([p[0] - w * 0.6, p[1] + w * 0.6, p[2]], [p[0] - w * 0.6 - 3, p[1] + w * 0.6 + 3, p[2]], windA[0], true);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hangiri_sushi_tub_iso;
},
function(){
const stonemason_iso = (() => {
  // 石工の親方　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35.3, OY = 59.1, K = 0.781, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#e8a878", 0.45), indigo = ramp("#40569e", 0.55), indigoD = ramp("#2c3a78", 0.5), cloth = ramp("#dfe6f4", 0.4), belt = ramp("#8a5a2a");
  const stone = ramp("#a8abbc", 0.55), stoneD = ramp("#83869c"), stoneL = ramp("#ced0d8", 0.45), iron = ramp("#7f8cac"), wood = ramp("#ac5c22"), shoe = ramp("#4a2c30");
  const dark = flat("#251728"), mouth = flat("#7a2a22"), cheek = flat("#ff8a78"), stripe = flat("#40569e"), white = flat("#ffffff");

  function build(t, S) {
    const k = t % 16, stage = Math.floor(t / 16), hitting = k >= 8 && k < 11, bob = hitting ? 1 : 0;
    const edge = -2 + stage * 4;
    S.box(16, 0, 9.5, 12, 11, 9.5, stone, (x, y, z, nx, ny, nz) => {
      const n = (Math.floor(x + 40) * 11 + Math.floor(y + 40) * 17 + Math.floor(z) * 7) % 23;
      const rough = x > 7 + stage * 6;
      if (nz > 0.5) return rough ? (n < 6 ? stone : stoneL) : stoneL;
      return rough ? (n < 5 ? stoneD : n > 18 ? stoneL : stone) : stone;
    });
    // 片膝をついた脚
    S.rod([-15, 5, 12], [-4, 8, 13], 4.6, 4, indigo);
    S.rod([-4, 8, 13], [-4, 8, 3], 3.6, 3, indigo);
    S.ell(-2, 8.5, 2.2, 5, 3.4, 2.4, shoe);
    S.rod([-16, -5, 12], [-12, -6, 3], 4.6, 3.6, indigoD);
    S.rod([-12, -6, 3], [-22, -6, 3], 3.4, 2.8, indigoD);
    S.ell(-23.5, -6, 4, 2.8, 3.2, 4, shoe);
    const Z = -bob;
    S.ell(-15, 0, 13, 6.4, 7.6, 5.4, indigoD);
    S.rod([-15, 0, 16 + Z], [-12, 0, 30 + Z], 6.8, 6.6, indigo);
    S.cyl(-14.5, 0, 15, 18, 7.2, 7.2, belt);
    S.wire([-5, -3, 29 + Z], [-7, 4, 20 + Z], cloth[2]);
    // 頭と手ぬぐい鉢巻
    const h = [-9, 1, 44 + Z];
    S.xf(Rz(0.4), h);
    S.ball(h, 9, skin);
    S.ball(vadd(h, [-2, 7.6, -0.5]), 2.4, skin);
    S.ell(h[0] - 0.8, h[1], h[2] + 4.4, 9.6, 9.6, 6.4, cloth, (x, y, z) => (z > h[2] + 4 && z < h[2] + 5.6 ? indigo : z > h[2] + 3.6 ? cloth : null));
    S.leaf([h[0] - 9, h[1], h[2] + 4], [h[0] - 16, h[1] - 4, h[2] + 8], 2.6, 1.2, cloth);
    S.leaf([h[0] - 9, h[1], h[2] + 3], [h[0] - 15, h[1] + 4, h[2] - 2], 2.6, 1.2, cloth);
    S.wire(vadd(h, [9, -0.5, 1.5]), vadd(h, [8.4, 3, 0.8]), dark[0]);
    S.wire(vadd(h, [8, 5, 0.8]), vadd(h, [6.4, 7, 1.6]), dark[0]);
    for (const p of [[8.8, 1.2, -1], [6.8, 5.8, -1]]) S.mark(vadd(h, p), dark[0], 2, hitting ? 1 : 2, 5);
    S.mark(vadd(h, [7.8, 4.4, -5]), mouth[0], 3, 1, 5);
    S.mark(vadd(h, [5.6, 6.4, -3]), cheek[0], 2, 1, 5);
    S.xf(null);
    // 奥の腕でのみを持つ
    const cx = edge, tip = [cx + 3, -2, 19.5], butt = [cx, -2, 31 + Z];
    S.rod([-11, -7, 29 + Z], [-7, -12, 22 + Z], 4, 3, indigoD);
    S.rod([-7, -12, 22 + Z], [cx, -5, 25 + Z], 2.9, 2.6, skin);
    S.rod(butt, [cx + 2.4, -2, 22], 1.8, 1.8, iron);
    S.rod([cx + 2.4, -2, 22], tip, 1.6, 0.6, stoneL);
    S.ball([cx + 1, -3, 25 + Z], 3.2, skin);
    // 手前の腕で槌を振る
    const up = [6, 8, 10, 11, 11, 10, 8, 4, 0, 0, 1, 2, 3, 4, 5, 5][k];
    const head = [cx + up * 0.9, -1 + up * 0.2, 36 + Z + up * 0.9];
    const hand = [cx - 7 + up * 0.8, 10, 34 + Z + up * 0.5];
    const elbow = [-10 + up * 0.3, 13, 24 + Z + up * 0.4];
    S.rod([-11, 7, 29 + Z], elbow, 4, 3, indigo);
    S.rod(elbow, hand, 2.9, 2.6, skin);
    S.rod(hand, head, 1.8, 1.8, ramp("#d8883a", 0.5));
    S.rod(vadd(head, [0, 0, -4.4]), vadd(head, [0, 0, 4.4]), 3.8, 3.8, ramp("#545f80", 0.5), (x, y, z) => (z < 1.4 || z > 7.4 ? iron : ramp("#545f80", 0.5)), true);
    S.ball(hand, 3.2, skin);
    if (k >= 8 && k < 14) {
      const r = k - 7;
      if (k < 11) S.spark(butt, 4 - (k - 8), white[0], flat("#ffc040")[0]);
      for (let i = 0; i < 6; i++) {
        const g = -0.9 + i * 0.5, dist = r * (1.6 + i % 3 * 0.7);
        const p = [tip[0] + Math.cos(g) * dist, tip[1] + Math.sin(g) * dist + 4, Math.max(20, tip[2] + r * 2.6 - r * r * 0.4 + (i % 2) * 2)];
        S.dot(p, i % 2 ? flat("#ffe466")[0] : stoneL[3]); S.dot(p, i % 2 ? flat("#ff8e17")[0] : stoneD[2], 1, 0);
      }
    }
    for (const [x, y] of [[4, 16], [22, 15], [27, 7]]) S.ell(x, y, 1.4, 2.4, 2, 1.8, stone);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stonemason_iso;
},
function(){
const salt_farmer_iso = (() => {
  // 塩田の塩づくり職人　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.79, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const sand = ramp("#d0a468", 0.45), sandD = ramp("#b0824e", 0.45), salt = ramp("#e8eefa", 0.28), saltD = ramp("#c4d2ec", 0.3);
  const skin = ramp("#e8a878", 0.45), shirt = ramp("#2e8a94", 0.55), pants = ramp("#2c3a78", 0.5), belt = ramp("#e8c070", 0.45);
  const hat = ramp("#d8a844"), hatD = ramp("#ac7c2c"), wood = ramp("#ac5c22"), dark = flat("#251728"), mouth = flat("#7a2a22"), cheek = flat("#ff8a78");

  function build(t, S) {
    const ph = t * TAU / N, pull = 0.5 - 0.5 * Math.cos(ph * 2);
    S.box(1, 1, 2, 23, 20, 2, sand, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return sandD;
      const s = (y + 60) % 8;
      if (x < 14 && s < 2.4) return (Math.floor(x) + Math.floor(y / 8) * 3) % 11 === 0 ? sand : salt;
      if (x < 14 && s < 3.6) return saltD;
      return (Math.floor(x + 60) * 7 + Math.floor(y + 60) * 13) % 19 < 3 ? sandD : sand;
    });
    const hm = 18 + Math.sin(ph) * 1.5;
    const grain = (x, y, z) => ((Math.floor(x * 1.2 + 60) * 5 + Math.floor(y * 1.2 + 60) * 3 + Math.floor(z)) % 11 < 2 ? saltD : salt);
    S.cyl(14, -8, 4, 4 + hm, 10.5, 0.8, salt, grain);
    const bob = pull * 1.6, hx = -9 - pull * 1.5;
    for (const [y, fx] of [[-4.5, -15], [5, -5]]) {
      S.rod([hx, y * 0.7, 21], [fx, y * 1.2, 6], 3.8, 3, pants);
      S.ell(fx + 1.5, y * 1.2, 5.4, 4, 2.8, 2, skin);
    }
    S.rod([hx, 0, 22], [hx + 2, 0, 33 - bob], 6.2, 6.6, shirt);
    S.cyl(hx + 0.2, 0, 21, 24, 6.8, 6.8, belt);
    const h = [hx + 3, 0, 42 - bob];
    S.ball(h, 7.4, skin);
    S.mark(vadd(h, [7.4, 1, -1]), dark[0], 2, 2, 5);
    S.mark(vadd(h, [4.6, 5.8, -1]), dark[0], 2, 2, 5);
    S.mark(vadd(h, [6.6, 3.4, -4.6]), mouth[0], 3, 1, 5);
    S.mark(vadd(h, [3.6, 6, -3.4]), cheek[0], 2, 1, 5);
    S.cyl(h[0], h[1], h[2] + 6.8, h[2] + 13.6, 11.8, 1.2, hat, (x, y) => (Math.floor(Math.atan2(y - h[1], x - h[0]) * 5 + 40) % 2 ? hatD : hat));
    const tip = [2 + (1 - pull) * 10, 7, 7];
    const grip = [hx + 8 + (1 - pull) * 2.5, 4, 27 - bob];
    S.rod(vadd(grip, [-7, -2, 6]), [tip[0], tip[1], 8], 1.4, 1.4, wood);
    S.box(tip[0], tip[1], 8, 2, 7, 1.8, wood);
    for (let i = -5; i <= 5; i += 5) S.rod([tip[0], tip[1] + i, 7], [tip[0] + 0.5, tip[1] + i, 4.4], 1.3, 1, wood);
    S.ell(tip[0] - 4, tip[1], 4.4, 2.6 + pull * 2.4, 8, 2 + pull, salt, grain);
    S.rod([hx + 1, -6, 33 - bob], [hx + 1, -7, 27 - bob], 3, 2.6, shirt);
    S.rod([hx + 1, -7, 27 - bob], vadd(grip, [-5, -1, 4]), 2.6, 2.4, skin);
    S.rod([hx + 2, 6, 33 - bob], [hx + 4, 8, 28 - bob], 3, 2.4, shirt);
    S.rod([hx + 4, 8, 28 - bob], vadd(grip, [1, 0, -0.5]), 2.3, 2.1, skin);
    S.ball(vadd(grip, [-5, -1, 4]), 2.8, skin); S.ball(vadd(grip, [1, 0, -0.5]), 2.8, skin);
    for (let i = 0; i < 3; i++) S.dot([13 + i * 1.5, -7 - i, Math.max(12, 36 - ((t + i * 4) % 12) * 1.4)], flat("#ffffff")[0]);
    [[11, -1, 14], [18, -9, 10], [14, -12, 20], [-2, 14, 5], [8, 15, 5]].forEach((p, i) => {
      const q = (t + i * 9) % 24;
      if (q < 6) S.spark(p, [1, 2, 2, 1, 1, 0][q], flat("#ffffff")[0], flat("#9fe0ff")[0]);
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return salt_farmer_iso;
},
function(){
const kamishibai_man_iso = (() => {
  // 自転車の紙芝居屋　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 45.3, OY = 60.9, K = 0.819, TAU = Math.PI * 2;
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
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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
    prims = []; over = []; curM = null; curT = null;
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
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#ac5c22"), woodL = ramp("#d8883a", 0.5), woodD = ramp("#7a3a16"), roof = ramp("#d0383a", 0.5), metal = ramp("#8893b6", 0.55), tire = ramp("#3a3048", 0.4);
  const coat = ramp("#6c7044", 0.55), pants = ramp("#40304e", 0.5), shoe = ramp("#3a2028"), cap = ramp("#98643a"), skin = ramp("#e8a878", 0.45), shirt = ramp("#fffaf2", 0.35), tie = ramp("#c12d28");
  const sky = ramp("#7accf4", 0.35), sun = ramp("#ffdf3a", 0.3), grass = ramp("#3f9c50", 0.35), snow = flat("#ffffff"), redM = ramp("#e83a34", 0.35), night = ramp("#4c3a8e", 0.35);
  const pink = ramp("#ff8ab0", 0.35), cream = ramp("#fff0cc", 0.3), sea = ramp("#5a9ae0", 0.35), orange = ramp("#ffb030", 0.35), ink = flat("#251728"), cheek = flat("#ff8a78"), mouth = flat("#7a1a20"), flash = flat("#ffe466");

  function picture(n, u, v) { // 絵札 24x17（v は下向き）
    if (u < 1 || u > 23 || v < 1 || v > 16) return cream;
    if (n === 0) {
      if ((u - 17.5) * (u - 17.5) + (v - 5) * (v - 5) < 9) return sun;
      if (v > 14 - Math.max(0, 9 - Math.abs(u - 8))) return v < 9 && Math.abs(u - 8) < 3 ? snow : grass;
      return v > 12 ? grass : sky;
    }
    if (n === 1) {
      if ((u - 12) * (u - 12) / 42 + (v - 9) * (v - 9) / 36 < 1) {
        if ((Math.abs(u - 9.5) < 1.2 || Math.abs(u - 14.5) < 1.2) && Math.abs(v - 7.5) < 1.5) return ink;
        return v > 10 && v < 13 && Math.abs(u - 12) < 3.5 ? cream : redM;
      }
      return Math.floor(u + v) % 8 < 4 ? night : sea;
    }
    if ((u - 12) * (u - 12) + (v - 9) * (v - 9) < 22) return v < 9 ? pink : cream;
    if (v > 13) return sea;
    return Math.floor(Math.atan2(v - 9, u - 12) * 4 + 20) % 2 ? orange : sun;
  }

  function build(t, S) {
    const ph = t * TAU / N, n = Math.floor(t / 16), k = t % 16;
    // 自転車の車輪（回転するスポーク）
    const wheel = (x) => S.rod([x, -3, 11], [x, 1, 11], 10.6, 10.6, metal, (lx, ly, lz) => {
      const r = Math.hypot(lx, ly);
      if (r > 8) return tire;
      if (r < 2.2) return metal;
      return Math.abs(Math.sin((Math.atan2(ly, lx) + ph) * 3)) * r < 1 ? metal : null;
    }, true);
    wheel(13);
    S.rod([13, 2, 11], [3, 2, 23], 1.2, 1.2, metal);
    S.rod([13, 2, 11], [-1, 2, 9], 1.2, 1.2, metal);
    S.rod([-1, 2, 9], [3, 2, 23], 1.2, 1.2, metal);
    S.box(10, 0, 23.5, 16, 7, 1.8, wood);
    // 舞台
    const fx = -4, w = 28;
    const face = (card, xoff) => (x, y, z, nx, ny) => (ny > 0.5 ? picture(card, x - xoff, 46 - z) : null);
    S.box(10, 0, 37, 16, 5, 12, wood, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (x > fx + 2 && x < fx + 26 && z > 29 && z < 46) return picture((n + 1) % 3, x - fx - 2, 46 - z);
        return z < 27 ? woodD : woodL;
      }
      return nx > 0.5 && Math.floor(z * 0.5) % 3 === 0 ? woodD : wood;
    });
    S.fpr(-7, 7, [[-8, 48], [28, 48], [23, 54], [-3, 54]], roof);
    const pull = k < 8 ? 0 : (k - 7) / 8, sx = pull * pull * 18, cx0 = fx + 2 - sx;
    S.box(cx0 + 12, 6, 37.5, 12, 0.7, 8.5, cream, face(n, cx0));
    // 語り手
    const X = -17, Y = 9, nod = k < 3 ? 1 : 0;
    for (const s of [-1, 1]) {
      S.rod([X + s * 3, Y, 18], [X + s * 4.4, Y + 1, 3], 3.4, 2.8, pants);
      S.ell(X + s * 4.6, Y + 3, 2, 3, 4.4, 2, shoe);
    }
    S.cyl(X, Y, 16, 33, 7.6, 5.6, coat);
    S.ell(X, Y, 32, 6.4, 5.6, 4, coat);
    S.vpr(22, 33, [[X - 2.4, Y + 4], [X + 2.4, Y + 4], [X, Y + 7]], shirt);
    S.rod([X, Y + 6.6, 32], [X, Y + 7.2, 25], 0.9, 1.3, tie);
    const h = [X, Y + 0.5, 42 - nod];
    S.ball(h, 7.8, skin);
    S.ell(h[0], h[1] - 1, h[2] + 5, 8.8, 8.8, 4.6, cap, (x, y, z) => (z > h[2] + 3 ? cap : null));
    S.ell(h[0] + 1, h[1] + 7, h[2] + 4.4, 6, 4.4, 1.2, cap);
    S.mark(vadd(h, [-1.4, 7.8, 0]), ink[0], 2, 2, 5); S.mark(vadd(h, [3.4, 6.8, 0]), ink[0], 2, 2, 5);
    S.mark(vadd(h, [1, 7.8, -4]), mouth[0], 2, k % 4 < 2 ? 2 : 1, 5);
    S.mark(vadd(h, [-3.6, 6.8, -2.4]), cheek[0], 2, 1, 5);
    // 拍子木
    const gap = [5, 6, 4, 0, 0, 2, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6][k] * 0.75;
    for (const s of [-1, 1]) {
      const hand = [X + s * (2.4 + gap), Y + 11, 25];
      S.rod([X + s * 6, Y, 31], [X + s * 10, Y + 3, 24], 3, 2.6, coat);
      S.rod([X + s * 10, Y + 3, 24], hand, 2.4, 2, coat);
      S.box(X + s * (1.3 + gap), Y + 12.6, 28.5, 1.2, 1.4, 6.5, woodL);
      S.ball(hand, 2.6, skin);
    }
    if (k >= 3 && k < 7) for (const [dx, dz] of [[-6, 10], [0, 12], [6, 10]]) S.spark([X + dx, Y + 13, 27 + dz], k < 5 ? 1 : 0, flash[0]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kamishibai_man_iso;
}
]);
