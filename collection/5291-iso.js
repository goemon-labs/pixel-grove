window.pixelBatch("5291-iso",[
function(){
const grape_stomper_iso = (() => {
  // 葡萄踏みの娘　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.2, OY = 58.6, K = 0.731, TAU = Math.PI * 2;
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

  const wood = ramp("#a8581f"), woodD = ramp("#7a3a16"), hoop = ramp("#8893b6", 0.55), juice = ramp("#6c2c90", 0.5), juiceL = ramp("#9c2c90"), pinkJ = ramp("#d050b0", 0.45);
  const grp = ramp("#6c2c90", 0.6), grpL = ramp("#9a48b8", 0.55), skin = ramp("#f6b78a", 0.4), hair = ramp("#b05a22", 0.55), dress = ramp("#dc4a3c", 0.5), apron = ramp("#5a9048"), shirt = ramp("#f4f2f8", 0.35);
  const dark = flat("#251728"), white = flat("#ffffff"), cheek = flat("#ff7a72"), mouth = flat("#8a2a2a"), shine = flat("#f0c0ff");

  function build(t, S) {
    const ph = t * TAU / 24, s = Math.sin(ph);
    const l = Math.max(0, s) * 8, r = Math.max(0, -s) * 8, bob = Math.abs(s) > 0.6 ? 1 : 0;
    S.cyl(0, 0, 0, 15, 20, 23, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const d = Math.hypot(x, y); return d > 21.4 ? woodD : d > 19.6 ? wood : juice; }
      if ((z > 2 && z < 4.6) || (z > 10.4 && z < 13)) return hoop;
      return Math.floor(Math.atan2(y, x) * 9 + 40) % 4 === 0 ? woodD : wood;
    });
    // 葡萄の粒
    for (let i = 0; i < 34; i++) {
      const a = i * 2.399963, d = 18 * Math.sqrt((i + 0.5) / 34), x = Math.cos(a) * d, y = Math.sin(a) * d;
      S.ball([x, y, 15.4 + (i % 3) * 0.6], 2.9, i % 3 ? grp : grpL);
      if (i % 3 === 0) S.mark([x, y, 18.6 + (i % 3) * 0.6], shine[0], 1, 1, 3);
    }
    // 脚
    for (const [x, lift] of [[-6, l], [6, r]]) {
      const hip = [x * 0.7, -x * 0.5, 34 + bob], knee = [x, 2 - x * 0.5, 25 + bob + lift * 0.5], foot = [x, 2 - x * 0.5, 17.5 + lift];
      S.rod(hip, knee, 3.6, 3, skin);
      S.rod(knee, foot, 3, 2.4, skin);
      S.ell(x, foot[1] + 2, foot[2], 3, 4.4, 2.2, skin, (px2, py2, z) => (lift > 1 && z < foot[2] - 0.2 ? juiceL : skin));
    }
    const Z = bob;
    S.cyl(0, 0, 31 + Z, 39 + Z, 12, 6, dress);
    S.ell(0, 4, 34.5 + Z, 5, 5.4, 4.4, apron);
    S.rod([0, 0, 39 + Z], [0, 0, 46 + Z], 5.6, 5.4, shirt);
    S.cyl(0, 0, 38 + Z, 40.5 + Z, 6.4, 6.4, apron);
    for (const [sg, lift] of [[-1, l], [1, r]]) {
      const sh = [sg * 6.4, -sg * 3, 47 + Z], el = [sg * 13, -sg * 4 + 3, 41 + Z], hand = [sg * 10.5, -sg * 2 + 5, 33 + Z + lift * 0.3];
      S.ball(sh, 3.6, shirt);
      S.rod(sh, el, 2.3, 1.9, skin);
      S.rod(el, hand, 1.9, 1.7, skin);
      S.ball(hand, 2.3, skin);
    }
    const h = [0, 1, 57 + Z];
    S.ball([h[0] - 1, h[1] - 3, h[2] + 1], 9.4, hair);
    S.curve([-3, -8, h[2] + 1], [-10, -13, h[2] - 4 + s * 1.5], [-7 + s, -11, h[2] - 15], 3.6, 1.2, hair);
    S.ball(h, 8.4, skin);
    for (const [x, y] of [[-6.4, 3.6], [6.4, -3.6]]) S.ell(h[0] + x, h[1] + y, h[2] - 0.6, 3.2, 3.2, 6.4, hair);
    S.ell(h[0] - 0.6, h[1] - 0.8, h[2] + 3.4, 9, 9, 5.6, hair, (x, y, z) => (z > h[2] + 3.2 ? hair : null));
    S.ell(h[0] - 0.4, h[1] - 0.6, h[2] + 4.6, 9.4, 9.4, 5.8, shirt, (x, y, z) => (z > h[2] + 5.6 && z < h[2] + 7 ? dress : z > h[2] + 5 ? shirt : null));
    const happy = t % 48 > 20 && t % 48 < 32;
    for (const p of [[0, 8.2, 0.6], [5.6, 6, 0.6]]) {
      if (happy) S.wire(vadd(h, [p[0] - 1, p[1] + 1, p[2] - 1]), vadd(h, [p[0] + 1, p[1] - 1, p[2] - 1]), dark[0]);
      else { S.mark(vadd(h, p), dark[0], 2, 3, 6); S.mark(vadd(h, p), white[0], 1, 1, 8); }
    }
    S.mark(vadd(h, [-3.4, 7.4, -2.6]), cheek[0], 2, 1, 6); S.mark(vadd(h, [7.4, 3.2, -2.6]), cheek[0], 2, 1, 6);
    S.mark(vadd(h, [3.4, 7.8, -4]), mouth[0], 3, 1, 6);
    // 栓と流れる汁
    S.rod([20, 0, 8], [26, 0, 8], 2.2, 2, woodD);
    S.rod([24, 0, 8], [24, 0, 12], 1.2, 1.2, wood);
    const flow = (x, y, z) => ((z * 2 + t * 2 + 960) % 8 < 3 ? pinkJ : juiceL);
    S.curve([26, 0, 8], [31, 0, 8], [31, 0, 0.6], 1.5, 1.9, juiceL, flow);
    S.ell(31, 2, 0.6, 6, 7, 1, juiceL);
    S.dot([31 + (t % 6 < 3 ? 0 : 1), 3, 2], pinkJ[3]);
    for (const [x, k] of [[-6, (t + 12) % 24], [6, t % 24]]) {
      if (k < 8) for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.4, d = 4 + k * 1.3;
        const p = [x + Math.cos(a) * d, 4 - x * 0.5 + Math.sin(a) * d, Math.max(17, 18 + k * 2.6 - k * k * 0.3)];
        S.dot(p, pinkJ[2 + (i % 2)]); S.dot(p, juiceL[2], 1, 0); S.dot(p, juice[2], 0, 1);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return grape_stomper_iso;
},
function(){
const background_blur_iso = (() => {
  // 背景ぼかし切替　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37.7, OY = 64.6, K = 0.781, TAU = Math.PI * 2;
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

  const body = ramp("#565d8c", 0.5), bodyL = ramp("#8890bc", 0.45), bezel = ramp("#3a3f66", 0.45), board = ramp("#8a4a1e"), boardL = ramp("#e0a05a", 0.45), gap = ramp("#5a3420", 0.4);
  const books = ["#d02432", "#2f8c50", "#ffb030", "#3a6ac0", "#8a4ab0", "#ff7a5a", "#f4eede", "#1e8a8a"].map(c => ramp(c, 0.45));
  const band = ramp("#fff0a0", 0.4), spine = ramp("#3a2014", 0.3), pot = ramp("#e08848"), plant = ramp("#86c656");
  const skin = ramp("#f6b78a", 0.4), hair = ramp("#6a3c4a", 0.55), sweater = ramp("#46a0d0", 0.55), green = ramp("#3ab86a"), grey = ramp("#8890bc"), knob = ramp("#eef0ff", 0.35), red = ramp("#ff6a58"), white = flat("#ffffff"), dark = flat("#251728"), cheek = flat("#ff7a72"), mouth = flat("#8a2a2a");

  function shelf(u, v) { // u:0..48 右向き v:0..36 下向き
    const row = Math.max(0, Math.min(2, Math.floor(v / 12))), y = v - row * 12;
    if (y >= 10) return y < 11 ? boardL : board;
    const bx = Math.floor(u) + row * 2, id = Math.floor(bx / 4), m = bx % 4;
    const hgt = 6 + ((id * 5 + row * 3) % 4);
    if ((id + row * 2) % 7 === 3) return y > 6 ? pot : y > 2 && (Math.floor(u) + Math.floor(y)) % 3 ? plant : gap;
    if (y < 10 - hgt) return gap;
    if (m === 0) return spine;
    if (Math.abs(y - (12 - hgt)) < 0.6 || Math.abs(y - 8) < 0.6) return band;
    return books[(id * 3 + row * 5) % books.length];
  }

  function build(t, S) {
    const q = (t + 8) % 48, on = q < 24;
    const wipe = on ? Math.min(1, (q + 1) / 6) : Math.max(0, 1 - (q - 23) / 6);
    const edge = on ? wipe * 49 : (1 - wipe) * 49;
    S.box(0, -1, 1.5, 17, 7, 1.5, bezel);
    S.box(0, -3, 30, 28, 3, 28.5, body, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return bodyL;
      if (ny < 0.5) return body;
      const u = x + 24, v = 54 - z;
      const corner = Math.abs(x) > 25.5 && (z > 56 || z < 4);
      if (corner) return bezel;
      if (u < 0 || u >= 48 || v < 0 || v >= 36) return body;
      if ((q < 6 || (q >= 24 && q < 29)) && Math.abs(u - edge) < 0.8) return knob;
      const blurred = on ? u < edge : (q >= 29 ? false : u >= edge);
      return blurred ? shelf(Math.floor(u / 5) * 5 + 2, Math.min(35, Math.floor(v / 5) * 5 + 2)) : shelf(u, v);
    });
    const br = Math.sin(t * TAU / 24) * 0.6;
    // 画面の手前に浮き出る胸像
    const X = 3, z0 = 21 + br;
    S.ell(X, 1, z0, 13, 3, 9, sweater, (x, y, z) => (z < z0 - 1 ? null : sweater));
    S.rod([X, 1.4, z0 + 7], [X, 1.4, z0 + 11], 2.8, 2.8, skin);
    S.ell(X, 0.8, z0 + 19, 9.2, 3.6, 9.2, hair);
    S.ell(X, 2.8, z0 + 17, 7, 3.6, 7.6, skin);
    S.ell(X - 1.6, 4.4, z0 + 23, 7.6, 2.8, 3.8, hair, (x, y, z) => (z > z0 + 21.4 + (x - X + 1.6) * 0.22 ? hair : null));
    S.wire([X - 2.6, 5, z0 + 8], [X, 5, z0 + 5], sweater[0], true);
    S.wire([X, 5, z0 + 5], [X + 2.6, 5, z0 + 8], sweater[0], true);
    const blink = q > 38 && q < 41;
    for (const x of [X - 3, X + 2.6]) {
      if (blink) S.mark([x, 6.4, z0 + 17], dark[0], 2, 1, 9);
      else { S.mark([x, 6.4, z0 + 18], dark[0], 2, 3, 9); S.mark([x, 6.4, z0 + 18], white[0], 1, 1, 11); }
    }
    S.mark([X - 5.4, 6, z0 + 14.6], cheek[0], 2, 1, 9); S.mark([X + 4.4, 6, z0 + 14.6], cheek[0], 2, 1, 9);
    S.wire([X - 1.4, 6.6, z0 + 13], [X + 1.4, 6.6, z0 + 13], mouth[0], true);
    // 下の切替スイッチ
    S.rod([-6, 0.6, 9], [6, 0.6, 9], 3.6, 3.6, on ? green : grey);
    S.ball([-6 + wipe * 12, 3.4, 9], 3.6, knob);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) S.mark([-21 + i * 3.4, 0.2, 12 - j * 3.4], (i + j) % 2 ? bodyL[4] : on ? green[4] : bodyL[2], 2, 2, 2);
    S.ell(18, 0.4, 9, 3.6, 1.6, 3.6, bezel);
    S.ell(18, 1.8, 9, 2.4, 1.4, 2.4, q % 16 < 8 ? red : board);
    if (q >= 5 && q < 10) S.spark([10, 5, 13], q < 8 ? 2 : 1, white[0], green[4]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return background_blur_iso;
},
function(){
const marmot_iso = (() => {
  // 叫ぶマーモット　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 60.8, K = 0.944, TAU = Math.PI * 2;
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

  const fur = ramp("#a85c24", 0.55), furD = ramp("#6a3418", 0.45), furL = ramp("#c4782c", 0.5), belly = ramp("#eebc72", 0.45), nose = ramp("#2e140e", 0.4);
  const rock = ramp("#868aa0", 0.55), rockD = ramp("#63657e", 0.5), rockL = ramp("#abb0c0", 0.45), mouthC = flat("#5a0c1c"), tongue = ramp("#ff7a72"), tooth = flat("#fffaf2");
  const dark = flat("#251728"), white = flat("#ffffff"), grass = flat("#56a046"), grassL = flat("#8ccc5a"), cheek = flat("#e8705a");

  function build(t, S) {
    const q = t % 24, call = q < 16;
    const open = call ? [3, 4, 5, 5, 4.5, 5, 5, 4.5, 5, 5, 4.5, 4, 3.5, 3, 2.5, 2][q] : [1, 0.5, 0.5, 0.5, 0.5, 1, 1.5, 2][q - 16];
    const lean = call ? 1 : 0;
    const crag = (x, y, z) => ((Math.floor(x * 0.7 + z * 0.9 + 60) % 9 === 0) ? rockD : (Math.floor(y * 0.8 - z * 0.6 + 60) % 13 === 0) ? rockL : rock);
    S.vpr(0, 7, [[-22, -12], [-6, -19], [17, -13], [21, 8], [6, 20], [-17, 14]], rock, crag);
    S.vpr(7, 13, [[-16, -11], [2, -14], [15, -6], [13, 10], [-2, 15], [-14, 7]], rock, crag);
    S.curve([-8, -3, 18], [-18, -5, 14], [-19, -6, 24 + Math.sin(t * TAU / 24) * 1.5], 4.4, 2.8, furD);
    for (const sg of [-1, 1]) {
      S.ell(-1, sg * 6.6, 18, 7.4, 4.4, 6.4, fur);
      S.ell(4, sg * 7, 14.6, 5.4, 3.2, 2.2, furD);
    }
    S.ell(-1, 0, 23, 9.6, 9.6, 11.6, fur);
    S.ell(0, 0, 31, 8.4, 8.4, 9, fur);
    S.ell(3.6, 0, 25, 7, 7, 10.4, belly);
    const hx = 1 + lean, hz = 42 + lean * 1.6;
    for (const sg of [-1, 1]) {
      S.ball([hx - 3, sg * 6.4, hz + 7], 3, fur);
      S.ball([hx - 1.6, sg * 6.4, hz + 7], 1.6, nose);
    }
    S.ell(hx, 0, hz, 8.6, 9, 8.2, fur);
    S.ell(hx + 6, 0, hz + 0.6, 5.6, 5.4, 3.4, belly);
    S.ell(hx + 6, 0, hz - 3 - open * 0.9, 4.6, 4.4, 2, belly);
    S.ell(hx + 6.6, 0, hz - 1.6 - open * 0.45, 3.8, 3.8, 0.6 + open * 0.45, ramp("#5a0c1c", 0.3));
    if (open > 2) S.ell(hx + 8.6, 0.6, hz - 2 - open * 0.6, 2.4, 2.2, 1.2, tongue);
    if (open > 1.5) for (const y of [-1, 1.2]) S.mark([hx + 11, y, hz - 1.4], tooth[0], 1, 2, 6);
    S.ball([hx + 11, 0, hz + 2], 2, nose);
    for (const p of [[5.6, 6.2, 2.6], [7.8, -1.4, 4.4]]) {
      if (call && q > 2) { S.wire([hx + p[0] - 0.6, p[1] + 1.4, hz + p[2] - 0.8], [hx + p[0], p[1], hz + p[2] + 0.8], dark[0]); S.wire([hx + p[0], p[1], hz + p[2] + 0.8], [hx + p[0] + 0.6, p[1] - 1.4, hz + p[2] - 0.8], dark[0]); }
      else { S.mark([hx + p[0], p[1], hz + p[2]], dark[0], 2, 3, 6); S.mark([hx + p[0], p[1], hz + p[2]], white[0], 1, 1, 8); }
    }
    S.mark([hx + 6.2, 6.8, hz - 0.8], cheek[0], 2, 1, 6);
    for (const sg of [-1, 1]) {
      const hand = [10.4, sg * 5, 27 + lean];
      S.rod([1, sg * 8, 32], hand, 3.2, 2.2, furL);
      S.ball(hand, 2.2, furD);
    }
    for (const [x, y, z] of [[13, 13, 7], [18, -4, 7], [-6, 18, 7], [11, -13, 13]]) {
      const w = Math.sin(t * TAU / 24 + x) * 0.8;
      for (let i = -1; i <= 1; i++) S.wire([x, y, z], [x + i * 2 + w, y - i * 2, z + 5 - Math.abs(i)], i ? grass[0] : grassL[0]);
    }
    // 鳴き声の輪
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 8) % 24, r = 4 + k * 0.62, c = flat(k < 8 ? "#3a6ac0" : k < 16 ? "#5a9ae0" : "#8fc4ee")[0];
      for (let a = -0.85; a <= 0.75; a += 0.05) {
        const dx = Math.round(Math.cos(a) * r), dy = Math.round(Math.sin(a) * r);
        S.dot([hx + 11, 0, hz - 1], c, dx, dy); S.dot([hx + 11, 0, hz - 1], c, dx - 1, dy);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return marmot_iso;
},
function(){
const pink_river_dolphin_iso = (() => {
  // 桃色のカワイルカ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 43.5, OY = 54.1, K = 0.781, TAU = Math.PI * 2;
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

  const pink = ramp("#e87ea0", 0.45), pinkL = ramp("#ffc4d0", 0.4), pinkD = ramp("#c05884"), water = ramp("#2c8cc0", 0.5), waterL = ramp("#58bce0", 0.4), waterD = ramp("#1c6098"), foam = ramp("#b0ecf8", 0.35);
  const dark = flat("#251728"), white = flat("#ffffff"), blush = flat("#ff5a78"), mouth = flat("#8e3a68");

  function build(t, S) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 0, 7, 24, 26, water, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x, y), w = (d * 0.55 - t * TAU / 24 * 1 + Math.sin(Math.atan2(y, x) * 3) * 0.8 + TAU * 8) % TAU;
        return d > 24.2 || w < 0.8 ? foam : w < 2.2 ? waterL : water;
      }
      return z > 5.6 + Math.sin(Math.atan2(y, x) * 12 + ph * 4) * 0.9 ? foam : z < 2.4 ? waterD : water;
    });
    const h = unit([1, -0.55, 0]), side = unit([0.55, 1, 0]);
    const mid = Math.sin(ph) * 0.24, rise = Math.cos(ph) * 1.4;
    // 弧の上の点。k は弧に沿った位置、off は外向き
    const P = (k, off, lat) => {
      const a = Math.PI / 2 - mid + 0.95 - k * 1.9, R = 27 + (off || 0);
      return vadd(vadd(vmul(h, Math.cos(a) * R), vmul(side, lat || 0)), [0, 0, 11 + rise + Math.sin(a) * R]);
    };
    const tail = P(0.02, 0);
    for (const sg of [-1, 1]) S.leaf(tail, P(-0.14, sg * 6.5, sg * 6), 3.4, 1.2, pinkD);
    const W = [1.8, 2.6, 4, 5.4, 6.4, 7.2, 7.6, 7.4, 6.8, 6.2];
    S.leaf(P(0.4, 4), P(0.3, 13), 3.2, 1.2, pinkD, null, side);
    for (let i = 0; i < 9; i++) S.rod(P(i / 9 * 0.82, 0), P((i + 1) / 9 * 0.82, 0), W[i], W[i + 1], pink);
    for (let i = 2; i < 8; i++) S.rod(P(i / 9 * 0.82, -W[i] * 0.45, 1.6), P((i + 1) / 9 * 0.82, -W[i + 1] * 0.45, 1.6), W[i] * 0.66, W[i + 1] * 0.66, pinkL);
    const hd = P(0.85, 0);
    S.ball(hd, 7, pink);
    S.ball(P(0.87, 2.6), 4.6, pink);
    const b0 = P(0.93, -1.5), b1 = P(1.15, -3);
    S.rod(b0, b1, 3, 1.2, pink);
    S.wire(vadd(b0, [1, 2, -1]), vadd(b1, [0.4, 1, -0.4]), mouth[0]);
    for (const sg of [1, -1]) S.leaf(P(0.62, -4, sg * 5), P(0.44, -10, sg * 10), 3, 1.1, pinkD);
    const e = vadd(P(0.89, 1), vmul(side, 6.6));
    S.mark(e, dark[0], 3, 3, 8); S.mark(e, white[0], 1, 1, 10);
    S.mark(vadd(P(0.83, -2.6), vmul(side, 6.6)), blush[0], 2, 1, 8);
    for (const [a, o] of [[Math.PI * 0.82, 0], [-0.25, 12]]) {
      const k = (t + o) % 24;
      if (k > 1 && k < 22) for (let i = 0; i < 7; i++) {
        const g = a + (i - 3) * 0.13 * (1 + k / 14), d = 17 + (i - 3) * (i - 3) * 0.3 + k * 0.2;
        const p = [Math.cos(g) * d, Math.sin(g) * d, 8 + Math.sin(k / 24 * Math.PI) * (11 - Math.abs(i - 3) * 2)];
        S.dot(p, foam[i % 2 ? 4 : 2]); S.dot(p, waterL[2], 0, 1); S.dot(p, waterL[3], 1, 0);
      }
    }
    for (let i = 0; i < 5; i++) {
      const k = ((t + i * 10) % 24) / 24;
      const p = [8 + i * 3.4, 20 - i * 6, 8 + k * 8];
      S.dot(p, white[0]); S.dot(p, foam[2], 1, 0); S.dot(p, foam[2], 0, 1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pink_river_dolphin_iso;
},
function(){
const turaco_iso = (() => {
  // 冠羽のエボシドリ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.2, OY = 62, K = 0.829, TAU = Math.PI * 2;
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

  const grn = ramp("#2a9c52", 0.55), grnL = ramp("#56c45a", 0.5), grnD = ramp("#177048", 0.5), red = ramp("#e02c34", 0.5), redL = ramp("#ff5a46", 0.45), blue = ramp("#2e5aa8", 0.55), blueD = ramp("#22387a", 0.45);
  const wood = ramp("#885030"), woodD = ramp("#5e3220", 0.45), beak = ramp("#ff8e17", 0.45), beakT = ramp("#e02c34", 0.45), foot = ramp("#545f80"), white = flat("#ffffff"), dark = flat("#251728");

  function build(t, S) {
    const q = t % 48;
    const spread = q < 20 ? Math.max(0, Math.min(1, q / 4, (20 - q) / 4)) : 0;
    const flap = Math.sin(q * TAU / 10) * spread;
    const hopT = q >= 24 && q < 34 ? (q - 24) / 10 : q >= 36 && q < 46 ? (q - 36) / 10 : -1;
    const hop = hopT >= 0 ? Math.sin(hopT * Math.PI) * 6 : 0;
    const dx = q >= 24 && q < 34 ? hopT * 4 : q >= 34 && q < 36 ? 4 : q >= 36 && q < 46 ? 4 - hopT * 4 : 0;
    S.xf(Rz(-0.42));
    const bark = (x, y, z) => (Math.floor(x * 1.6 + z + 90) % 7 < 2 ? woodD : wood);
    S.curve([-24, 0, 6], [0, 0, 12], [24, 0, 7], 3.6, 2.8, wood, bark);
    S.rod([13, 0, 9], [22, 7, 3], 2, 1.1, wood);
    for (const [x, y, z, dxl, dy] of [[-22, 3, 7, -5, 6], [21, 8, 3, 6, 3], [24, -1, 9, 5, -5]]) S.leaf([x, y, z], [x + dxl, y + dy, z + 2], 3.6, 1.2, grnD);
    const x = -2 + dx, z = hop;
    const wing = (sg) => {
      const root = [x + 1, sg * 6, 28 + z];
      for (let i = 0; i < 6; i++) {
        const a = 2.7 - i * 0.27 - flap * 0.35, len = (20 - Math.abs(i - 2) * 1.6) * (0.5 + 0.5 * spread);
        const mid = vadd(root, [Math.cos(a) * len * 0.8, sg * len * 0.45, Math.sin(a) * len * 0.8]);
        const end = vadd(root, [Math.cos(a) * len * 1.12, sg * len * 0.62, Math.sin(a) * len * 1.12]);
        S.leaf(root, mid, 3, 1.2, i % 2 ? red : redL, null, [0.1, sg, 0.3]);
        S.leaf(vadd(mid, vmul(vsub(root, mid), 0.12)), end, 2.2, 1.2, blue, null, [0.1, sg, 0.3]);
      }
      S.curve(root, vadd(root, [-1, sg * 4, 7]), vadd(root, [-5, sg * 8, 9 + flap * 3]), 3.6, 2.4, grn);
    };
    if (spread > 0) wing(-1);
    S.leaf([x - 6, 0, 23 + z], [x - 27, 2, 7 + z * 0.5], 5.6, 2, blue);
    S.leaf([x - 5, 0, 25 + z], [x - 23, 1, 12 + z * 0.5], 3.4, 2, grnD);
    for (const sg of [-1, 1]) {
      S.rod([x, sg * 3.6, 20 + z], [x + 1, sg * 3.6, 12.5 + z], 1.4, 1.2, foot);
      S.rod([x - 2, sg * 3.6, 12 + z], [x + 5, sg * 3.6, 12 + z], 1.2, 1.2, foot);
    }
    S.rod([x - 4, 0, 23 + z], [x + 3, 0, 30 + z], 8, 9, grn);
    S.rod([x + 4, 0, 32 + z], [x + 8, 0, 39 + z], 6.6, 5.4, grn);
    S.ell(x + 7, 2, 28 + z, 5, 6, 6.4, grnL);
    const h = [x + 9, 0, 43 + z], w = Math.sin(t * TAU / 12) * 0.7;
    const crest = [[-7, 11], [-4, 15.5], [0.5, 16.5], [4.6, 12.5]];
    crest.forEach((c, i) => {
      S.leaf([h[0] - 2 + i * 1.6, 0, h[2] + 3], [h[0] + c[0] + w, 0, h[2] + c[1]], 2.8, 1.4, grnL, null, [0.3, 1, 0.1]);
      S.mark([h[0] + c[0] + w, 0.6, h[2] + c[1] - 0.4], white[0], 2, 1, 5);
      if (i) S.wire([h[0] + crest[i - 1][0] + w, 0.6, h[2] + crest[i - 1][1]], [h[0] + c[0] + w, 0.6, h[2] + c[1]], white[0]);
    });
    S.ball(h, 7, grn);
    S.rod([h[0] + 5, 0, h[2] - 0.6], [h[0] + 12, 0, h[2] - 3], 3, 0.9, beak);
    S.ball([h[0] + 11.6, 0, h[2] - 3], 1.2, beakT);
    S.ell(h[0] + 2.4, 5.2, h[2] + 1, 3.4, 2.2, 3, red);
    S.mark([h[0] + 2.6, 7.4, h[2] + 1.6], dark[0], 3, 3, 8); S.mark([h[0] + 2.6, 7.4, h[2] + 1.6], white[0], 1, 1, 10);
    S.wire([h[0] + 1, 6.6, h[2] + 4], [h[0] + 5, 5, h[2] + 4], white[0]);
    S.wire([h[0] - 3, 6.4, h[2] - 0.6], [h[0] + 5, 5, h[2] - 2], dark[0]);
    S.wire([h[0] + 0, 6.4, h[2] - 2.4], [h[0] + 5, 5, h[2] - 3.2], white[0]);
    if (spread > 0) wing(1);
    else {
      S.leaf([x + 6, 7.4, 31 + z], [x - 15, 8, 17 + z], 6, 2.6, grnD, null, [0.1, 1, 0.3]);
      S.leaf([x - 8, 9.4, 22 + z], [x - 19, 8, 12 + z], 3.2, 1.6, blue, null, [0.1, 1, 0.3]);
      S.wire([x + 3, 11, 29 + z], [x - 10, 11, 21 + z], red[2]);
      S.wire([x + 2, 11, 27.6 + z], [x - 9, 11, 20 + z], red[1]);
    }
    if (q >= 4 && q < 14) S.spark([x - 14, 4, 46 + z], q % 4 < 2 ? 1 : 2, white[0], flat("#ff9470")[0]);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return turaco_iso;
},
function(){
const alligator_turtle_iso = (() => {
  // ワニガメ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 42.3, OY = 46.9, K = 0.772, TAU = Math.PI * 2;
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

  const shellC = ramp("#7c5e38", 0.55), shellD = ramp("#584028", 0.5), spikeC = ramp("#a68850", 0.55), skin = ramp("#6c6038", 0.55), skinL = ramp("#beb072", 0.45), skinD = ramp("#4a4228", 0.45);
  const mouthC = ramp("#4a1422", 0.4), tongue = ramp("#6a2432", 0.4), worm = ramp("#ff9ab8", 0.4), claw = flat("#f4e8c0"), eyeY = ramp("#ffcb3d", 0.4), dark = flat("#251728"), white = flat("#ffffff");
  const bub = flat("#5a9ae0"), bubL = flat("#8fc4ee");

  function build(t, S) {
    const ph = t * TAU / N, br = Math.sin(ph) * 0.8, gape = 1.5 + Math.sin(ph) * 1.5;
    S.curve([0, -20, 11], [3, -31, 10], [9, -31, 3 + Math.sin(ph)], 4.6, 1, skin);
    for (const [sx, y, far] of [[-1, -15, 1], [-1, 6, 1], [1, -15, 0], [1, 6, 0]]) {
      const m = far ? skinD : skin, hip = [sx * 10, y, 11], foot = [sx * 19, y + (y > 0 ? 6 : -1), 3];
      S.rod(hip, foot, 5, 3.8, m);
      S.ell(foot[0] + sx, foot[1] + 2, 2.2, 4.4, 4.8, 2.4, m);
      for (let i = -1; i <= 1; i++) S.rod([foot[0] + sx + i * 2.6, foot[1] + 6, 1.6], [foot[0] + sx + i * 3, foot[1] + 8.6, 1], 0.9, 0.4, claw);
    }
    const plates = (x, y, z) => {
      if (z < 11 + br) return null;
      const g = Math.abs(((y + 60) % 8.5) - 4.25) > 3.7 || Math.abs(Math.abs(x) - 6) < 0.6;
      return g ? shellD : shellC;
    };
    S.ell(0, -7, 12 + br, 16.5, 18, 13, shellC, plates);
    S.ell(0, -7, 12 + br, 17.6, 19, 3.4, shellD, (x, y) => ((Math.floor(Math.atan2(y + 7, x) * 6 + 40) % 2) ? shellD : spikeC));
    for (const [x, z, n, y0] of [[0, 24, 4, -18], [-9.4, 20, 4, -18], [9.4, 20, 4, -18]]) {
      for (let i = 0; i < n; i++) {
        const y = y0 + i * 7.6, k = 1 - Math.pow((y + 7) / 24, 2);
        const base = [x * (0.75 + k * 0.25), y, 11 + br + (z - 11) * Math.max(0.55, k)];
        S.rod(vadd(base, [0, 1, -2]), vadd(base, [x * 0.16, -1.6, 4.6]), 3.6, 0.6, spikeC);
      }
    }
    S.rod([0, 8, 13 + br], [0, 17, 17 + br], 7.6, 8, skin);
    // 上あご
    S.ell(0, 21, 25.5 + br, 10, 10.5, 6.4, skin);
    S.ell(0, 29, 24.4 + br, 6.6, 7, 4, skin);
    S.rod([0, 34, 24.6 + br], [0, 35.4, 19.4 + br], 2.4, 0.5, skinL);
    // 口の中と下あご
    S.ell(0, 23, 15.5 - gape * 0.4, 7.4, 9, 4 + gape * 0.5, mouthC);
    S.ell(0, 24, 10 - gape, 8.6, 11.5, 3.6, skinL);
    S.ell(0, 26, 12.6 - gape, 5.4, 7.4, 1.4, tongue);
    S.rod([0, 33, 10 - gape], [0, 35, 14 - gape], 2.2, 0.5, skinL);
    const w = Math.sin(t * TAU / 8), w2 = Math.cos(t * TAU / 12);
    S.curve([0, 29, 13.6 - gape], [w * 4 + 1, 36, 19], [w2 * 3 + 4, 37.5, 17 + w * 2], 2.2, 1.7, worm);
    S.curve([0, 30, 14 - gape], [-3 - w * 3, 37, 15], [-6 - w * 2, 37, 17 - w2], 1.8, 1.3, worm);
    if (t % 12 < 6) S.spark([w2 * 3 + 3, 37, 20], t % 12 < 3 ? 1 : 0, flat("#ffe0e8")[0]);
    for (const x of [-5.4, 5.4]) {
      S.mark([x, 31, 18.6 + br], claw[0], 1, 2, 6);
      S.mark([x * 1.1, 31, 13.4 - gape], claw[0], 1, 2, 6);
    }
    // 目と鼻
    for (const sx of [-1, 1]) {
      const e = [sx * 7.4, 26.5, 27 + br];
      S.ball(e, 3.2, eyeY);
      const p = [e[0] + 1.6, e[1] + 2.6, e[2] + 0.6];
      if (t > 36 && t < 40) S.wire([p[0] - 2, p[1], p[2]], [p[0] + 2, p[1] - 1, p[2]], dark[0]);
      else { S.mark(p, dark[0], 2, 3, 7); S.mark(p, white[0], 1, 1, 9); }
      S.wire([sx * 4.6, 28, 30.4 + br], [sx * 10, 24.5, 31 + br], skinD[0]);
      S.mark([sx * 2, 35, 25 + br], dark[0], 1, 1, 8);
    }
    for (let i = 0; i < 3; i++) {
      const q = ((t + i * 16) % N) / N;
      const p = [-4 + i * 2 + Math.sin(q * TAU * 2) * 1.5, 40 - i, 34 + q * 13];
      S.dot(p, bub[0], 0, -1); S.dot(p, bub[0], -1, 0); S.dot(p, bubL[0], 1, 0); S.dot(p, bubL[0], 0, 1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return alligator_turtle_iso;
},
function(){
const koshari_iso = (() => {
  // エジプトのコシャリ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35.4, OY = 61.4, K = 0.839, TAU = Math.PI * 2;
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

  const bowl = ramp("#2c8cc0", 0.55), bowlD = ramp("#1c6098"), gold = ramp("#ffcb3d", 0.5), white = ramp("#eef6ff", 0.35), rice = ramp("#ead49c", 0.4), riceL = ramp("#fff0c8", 0.3);
  const lentil = ramp("#8a5a2a", 0.45), pasta = ramp("#f4c04c", 0.45), chick = ramp("#e8b060", 0.45), red = ramp("#e03a1c", 0.55), redL = ramp("#ff6a30", 0.45), onion = ramp("#b8620e", 0.55), cup = ramp("#c4d4ea", 0.45), hiR = flat("#ffd0a0");
  const steamA = flat("#ffffff"), steamB = flat("#b8c4e0");

  function build(t, S) {
    const ph = t * TAU / N, k = (t + 24) % 48, amt = Math.min(1, k / 30);
    S.cyl(0, 0, -1, 3, 13, 12, bowlD);
    S.cyl(0, 0, 2.5, 18, 15, 25, bowl, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return white;
      const zig = Math.abs(((Math.atan2(y, x) * 16 / Math.PI + 32) % 2) - 1);
      if (z > 15.6) return white;
      return Math.abs(z - 9.6 - zig * 3) < 1.4 ? gold : bowl;
    });
    const spread = 6 + amt * 10;
    const drip = [[0.1, 10], [1.0, 7], [1.7, 11], [2.6, 8], [-0.9, 7]];
    S.ell(0, 0, 17, 22.4, 22.4, 12, rice, (x, y, z) => {
      if (z < 17.6) return null;
      const d = Math.hypot(x, y), a = Math.atan2(y, x);
      let edge = spread + Math.sin(a * 5) * 1.4;
      for (const [da, len] of drip) { const diff = Math.abs(a - da); if (diff < 0.16) edge += len * amt * (1 - diff * 3); }
      if (d < edge) return d < edge - 1.6 ? red : redL;
      const h = (Math.floor(x * 0.62 + 40) * 13 + Math.floor(y * 0.62 + 40) * 7) % 17;
      const sub = (Math.floor(x + 40) + Math.floor(y + 40)) % 2;
      return h < 4 ? lentil : h === 5 || h === 11 ? (sub ? pasta : rice) : h === 8 ? chick : sub ? riceL : rice;
    });
    for (const [x, y, z] of [[15, 7, 25], [6, 17, 24], [-14, 10, 24.5], [17, -8, 23.5], [-4, -15, 26]]) S.ell(x, y, z, 2.4, 2.4, 1.8, chick);
    for (let i = 0; i < 6; i++) {
      const x = -7 + (i * 11) % 15, y = -7 + (i * 7) % 14, a = i * 1.9, z = 29.4 - Math.hypot(x, y) * 0.16;
      S.curve([x - Math.cos(a) * 3.4, y - Math.sin(a) * 3.4, z], [x, y, z + 3.6], [x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, z], 1.3, 0.8, onion, null, 5);
    }
    S.mark([-spread * 0.4, 2, 29.4], hiR[0], 2, 1, 4);
    // ソース入れ
    const tilt = amt < 1 ? 0 : Math.min(1, (k - 30) / 9);
    const c0 = [11, -12, 40 + tilt * 3], c1 = [17, -19, 47 + tilt * 6];
    const lip = vadd(c0, [-4, 4, 0.6 + tilt * 2]);
    S.rod(c0, c1, 6, 7.4, cup, (x, y, z) => (z > 3 && z < 5 ? bowl : cup), true);
    S.ball(c0, 6, cup);
    S.ell(c1[0], c1[1], c1[2], 6.2, 6.2, 2.2, red);
    S.curve(c1, vadd(c1, [9, -8, -2]), vadd(c0, [5, -5, -2]), 1.8, 1.8, cup);
    S.rod(c0, lip, 2.8, 2, cup);
    if (amt < 1) {
      const flow = (x, y, z) => ((z * 2 - t * 3 + 960) % 9 < 2 ? redL : red);
      S.curve(lip, [2 + Math.sin(t * TAU / 12) * 0.6, -1, 41], [0, 0, 29], 2, 2.4, red, flow);
    } else if (k - 30 < 9) {
      const d = k - 30;
      S.ell(lip[0] - d * 0.5, lip[1] + d * 0.5, lip[2] - 1 - d * d * 0.16, 1.7, 1.7, 2.6, red);
    }
    for (let i = 0; i < 2; i++) {
      const q = ((t + i * 24) % N) / N;
      for (let j = 0; j < 6; j++) S.dot([-18 + i * 7, 6 - i * 16, 25 + q * 18 + j], j % 2 ? steamA[0] : steamB[0], Math.round(Math.sin(j * 0.9 + ph * 2 + i) * 1.6), 0);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return koshari_iso;
},
function(){
const pani_puri_iso = (() => {
  // 一口パニプーリー　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37.3, OY = 58, K = 0.781, TAU = Math.PI * 2;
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

  const plate = ramp("#c4d4ea", 0.45), plateL = ramp("#eef6ff", 0.4), crust = ramp("#e2a028", 0.55), crustD = ramp("#bc7414"), crustL = ramp("#fac84a", 0.45), inside = ramp("#5a2c08", 0.4);
  const potato = ramp("#ffd86a", 0.45), pea = ramp("#dcae68", 0.5), water = ramp("#66c43c", 0.5), waterL = ramp("#a8e450", 0.4), waterD = ramp("#3a9a30"), cup = ramp("#c4d4ea", 0.45), band = ramp("#8893b6");
  const onion = flat("#d02432"), herb = flat("#1e6a24"), shine = flat("#e4fc96"), white = flat("#ffffff");

  function build(t, S) {
    const k = (t + 24) % N, lv = k < 34 ? k / 34 : 1, pour = k < 34, puff = k >= 34 && k < 40 ? 0.7 : 0;
    S.cyl(0, 0, 0, 3, 24, 28, plate, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y) > 24 ? plateL : plate) : plate));
    const R = 21 + puff;
    S.ell(0, 0, 17, R, R, 15 + puff, crust, (x, y, z) => {
      if (z > 27 && Math.hypot(x, y) < 14) return null;
      const h = (Math.floor(x * 0.8 + 40) * 7 + Math.floor(y * 0.8 + 40) * 13 + Math.floor(z * 0.9) * 5) % 29;
      return h < 2 ? crustD : h === 7 ? crustL : crust;
    });
    // 穴の中身と水位
    const level = 23 + lv * 6.4;
    S.cyl(0, 0, 20, 23, 14, 14, inside);
    for (const [x, y, r] of [[-7, -1, 4.6], [0, -7, 4.8], [6, 2, 4.2], [-2, 6, 4], [-8, -7, 3.6]]) S.ell(x, y, 24.4, r, r, r * 0.66, potato);
    for (const [x, y] of [[-3, -1], [7, -5], [-7, 5], [3, 7], [2, -2]]) { S.ball([x, y, 26.4], 2.2, pea); S.mark([x, y, 28.8], white[0], 1, 1, 2); }
    if (lv > 0.05) S.cyl(0, 0, level - 1, level, 13.4, 13.4, water, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y), rr = 6 + Math.sin(t * TAU / 12) * 2;
      if (lv < 0.85 && (Math.floor(x + 40) + Math.floor(y + 40)) % 2 === 0) return null;
      return Math.abs(d - rr) < 0.8 ? waterL : d > 11.6 ? waterD : water;
    });
    // 穴の縁
    for (let i = 0; i < 26; i++) {
      const a = i * TAU / 26, b = (i + 1) * TAU / 26, rz = 29 + puff;
      S.rod([Math.cos(a) * 14, Math.sin(a) * 14, rz + (i % 3 === 0 ? 0.8 : 0)], [Math.cos(b) * 14, Math.sin(b) * 14, rz], 1.7, 1.7, crustL, null, true);
    }
    for (const p of [[-6, 2], [3, -4]]) S.mark([p[0], p[1], level + 0.4], onion[0], 1, 1, 5);
    for (const p of [[2, 3], [-3, -5], [7, 0]]) S.mark([p[0], p[1], level + 0.4], herb[0], 1, 1, 5);
    S.ell(3, 17, 24, 3, 2.4, 4.6, crustL);
    S.mark([4.4, 19, 26.4], white[0], 2, 2, 6);
    // 香り水の器
    const tip = pour ? 0 : Math.max(0, Math.min(1, (k - 34) / 3) - Math.max(0, k - 44) / 4);
    const c0 = [11, -13, 42 + tip * 3], c1 = [17, -19, 48 + tip * 7], lip = vadd(c0, [-4, 4, 0.6 + tip * 2.4]);
    S.rod(c0, c1, 6, 7.4, cup, (x, y, z) => (z > 3 && z < 5 ? band : cup), true);
    S.ball(c0, 6, cup);
    S.ell(c1[0], c1[1], c1[2], 6.2, 6.2, 2.2, water);
    S.curve(c1, vadd(c1, [9, -8, -2]), vadd(c0, [5, -5, -2]), 1.8, 1.8, cup);
    S.rod(c0, lip, 2.8, 2, cup);
    if (pour) {
      const flow = (x, y, z) => ((z * 2 - t * 3 + 960) % 9 < 3 ? waterL : water);
      S.curve(lip, [2 + Math.sin(t * TAU / 12) * 0.6, -1, 43], [0, 0, level], 1.6, 2.2, water, flow);
      if (lv > 0.1) for (let i = 0; i < 3; i++) {
        const a = (t * 2 + i * 7) % 12;
        if (a < 6) S.dot([0, 0, level + 1 + a * 0.7], shine[0], Math.round((i - 1) * (3 + a * 0.6)), 0);
      }
    } else if (k < 39) {
      const d = k - 34;
      S.ell(lip[0] - d, lip[1] + d, lip[2] - 1 - d * d * 0.5, 1.6, 1.6, 2.4, water);
    }
    if (k >= 33 && k < 45) S.spark([-4, 19, 29], [1, 2, 3, 3, 4, 3, 3, 2, 2, 1, 1, 0][k - 33], white[0], flat("#ffe894")[0]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pani_puri_iso;
},
function(){
const chitose_ame_iso = (() => {
  // 紅白の千歳飴　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.6, OY = 64.5, K = 0.79, TAU = Math.PI * 2;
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

  const bag = ramp("#e42c3c", 0.55), bagD = ramp("#bc1830"), gold = ramp("#ffcb3d", 0.5), paper = ramp("#fffdf6", 0.3), pink = ramp("#ff6a78", 0.45), pinkS = ramp("#ffd8d8", 0.3), candy = ramp("#f8f6fa", 0.35), candyS = ramp("#ff8a94", 0.4);
  const green = ramp("#56b85a", 0.5), greenD = ramp("#2f8c50"), dark = flat("#251728"), lineC = flat("#cdf080"), redF = flat("#e42c3c"), beakC = flat("#ffcb3d");

  function build(t, S) {
    const ph = t * TAU / N, sw = Math.sin(ph) * 0.1;
    S.xf(Ry(sw), [0, 0, 0]);
    [[-9, -2, -0.2, pink, pinkS, 0], [-3.4, 1.6, -0.07, candy, candyS, 24], [2, -1.4, 0.02, candy, candyS, 8], [6.4, 2, 0.11, pink, pinkS, 32], [10, -1.6, 0.2, pink, pinkS, 16]].forEach(c => {
      const k = (t + 48 - c[5]) % 48, pop = k < 14 ? Math.sin(k / 14 * Math.PI) * 6 : 0;
      const len = 56 + pop, a = [c[0], c[1], 24], b = [c[0] + c[2] * (len - 24), c[1], len];
      S.rod(a, b, 3, 3, c[3], (x, y, z) => ((z * 1.2 + Math.atan2(y, x) * 2.2 + 90) % 6 < 1.8 ? c[4] : c[3]));
      if (pop > 5) S.spark(vadd(b, [5, -2, 0]), 1, beakC[0]);
    });
    S.box(0, 0, 21.5, 15, 6, 21.5, bag, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return gold;
      if (z > 39 || z < 4) return gold;
      if ((Math.floor(x + 40) + Math.floor(y + 40)) % 8 === 0 && Math.floor(z + 60) % 8 < 2) return gold;
      return nx > 0.5 ? bagD : bag;
    });
    // 鶴
    const Y = 6.4;
    S.ell(1, Y, 29, 5.8, 1.8, 3.8, paper);
    S.leaf([0, Y, 30], [-11, Y + 1, 37], 3, 1.2, paper, null, [0, 1, 0]);
    S.leaf([2, Y, 31], [11, Y + 1, 39], 3.4, 1.2, paper, null, [0, 1, 0]);
    S.curve([-2, Y + 1, 29], [-8, Y + 2, 31], [-5, Y + 2, 36], 1.6, 1.2, paper);
    S.ball([-5, Y + 2, 36], 2, paper);
    S.rod([4, Y, 27], [10, Y + 1, 24], 2, 0.5, ramp("#353050"));
    S.mark([-5, Y + 4, 38], redF[0], 2, 1, 5); S.mark([-4.6, Y + 4, 36], dark[0], 1, 1, 6);
    S.wire([-7, Y + 3, 35.6], [-10.4, Y + 3, 34.4], beakC[0]);
    // 亀
    for (const [x, z] of [[-6.4, 14], [6, 14], [-6.4, 7], [6, 7]]) S.ell(x, Y, z, 2.6, 1.8, 2, green);
    S.ell(-9, Y + 1, 13, 3.2, 2.4, 2.8, green);
    S.ell(0, Y, 11, 8, 3.2, 6.6, gold);
    S.ell(0, Y + 1.6, 11, 6, 3, 4.8, greenD);
    const hex = [[-2, 13.4], [2, 13.4], [3.6, 11], [2, 8.6], [-2, 8.6], [-3.6, 11]];
    hex.forEach((p, i) => {
      const q = hex[(i + 1) % 6];
      S.wire([p[0], Y + 4.8, p[1]], [q[0], Y + 4.8, q[1]], lineC[0]);
    });
    S.mark([-10, Y + 3.6, 14], dark[0], 1, 1, 6);
    // 手提げ紐と房
    S.curve([-14, 5, 41], [-24, 8, 36], [-20, 8, 22], 1.1, 1.1, gold);
    S.ell(-20, 8, 18.6, 2.4, 2.4, 3.6, bag);
    S.ball([-20, 8, 22], 1.8, gold);
    const s = t % 24;
    if (s < 6) S.spark([9, Y + 6, 22], [0, 1, 2, 2, 1, 0][s], flat("#fff09a")[0], beakC[0]);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return chitose_ame_iso;
},
function(){
const trdelnik_iso = (() => {
  // 煙突形の巻き焼き菓子　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38, OY = 59, K = 0.79, TAU = Math.PI * 2;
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

  const metal = ramp("#8893b6", 0.55), metalD = ramp("#545f80"), metalL = ramp("#c4d4ea", 0.4), coal = ramp("#54383a", 0.5), wood = ramp("#ac5c22"), slot = flat("#1e141c");
  const flameO = ramp("#ff7a1c", 0.2), flameY = flat("#ffd84a"), white = flat("#ffffff"), sugarL = flat("#fff4b8"), sugarD = flat("#8a3c0c"), steamB = flat("#b8c4e0");
  const PALE = ["#f4c254", "#ffdf80", "#c2822c"], BAKE = ["#b85a14", "#de8424", "#6a2a08"];

  function build(t, S) {
    const ph = t * TAU / N, bake = 0.5 - 0.5 * Math.cos(ph + 2);
    const dough = ramp(hmix(PALE[0], BAKE[0], bake)), doughL = ramp(hmix(PALE[1], BAKE[1], bake), 0.45), groove = ramp(hmix(PALE[2], BAKE[2], bake));
    S.box(0, 0, 4, 25, 13, 4, metalD, (x, y, z) => (Math.abs(z - 3.6) < 1.5 && Math.floor(x + 40) % 9 < 4 && x < 24 ? coal : metal));
    S.box(0, 0, 8.8, 26, 14, 1, metalL);
    S.box(0, 0, 10, 23, 11, 0.6, coal);
    for (let i = 0; i < 16; i++) {
      const x = -19 + (i % 8) * 5.4 + (i < 8 ? 0 : 2), y = i < 8 ? -5 : 5, hot = Math.sin(t * TAU / 16 + i * 2.1);
      S.ell(x, y, 11, 3.4, 3.4, 2.4, coal);
      S.mark([x, y + 1, 13], hot > 0 ? flat("#ffb030")[0] : flat("#e0481c")[0], 2, 1, 4);
    }
    for (let i = 0; i < 7; i++) {
      const x = -18 + i * 6, y = i % 2 ? 7 : 1, h = 6 + Math.sin(t * TAU / 8 + i * 1.7) * 2.6;
      S.rod([x, y, 11.5], [x + Math.sin(ph * 4 + i), y, 11.5 + h], 2.6, 0.3, flameO);
      S.rod([x, y + 1.6, 11.8], [x, y + 1.6, 11.8 + h * 0.5], 1.4, 0.3, flameY);
    }
    for (const x of [-27, 27]) S.box(x, 0, 19, 2, 2.4, 19, metal);
    S.rod([-31, 0, 34], [31, 0, 34], 2.4, 2.4, wood);
    const roll = t * 45 / 48, turn = t * 27 / 48;
    const spiral = (x, y, z) => {
      const a = Math.atan2(y, x), m = ((z + a * 3.8 + roll + 960) % 9);
      return m < 1.4 ? groove : m < 4 ? doughL : dough;
    };
    for (let i = 0; i < 6; i++) {
      const x = -20 + i * 6.8;
      S.ell(x + 3.2, 0, 34, 4.6, 11.4, 11.4, dough, (lx, ly, lz) => {
        const m = ((lx + Math.atan2(lz - 34, ly) * 3.4 - turn + 960) % 9);
        return m < 1.3 ? groove : m < 4.4 ? doughL : dough;
      });
    }
    S.rod([-20, 0, 34], [20, 0, 34], 10.6, 10.6, dough, spiral, true);
    S.ell(23.8, 0, 34, 1.4, 6, 6, groove);
    S.rod([22, 0, 34], [31, 0, 34], 2.4, 2.4, wood);
    for (let i = 0; i < 46; i++) {
      const a = -0.5 + ((i * 0.83 + t / 8) % 3), x = -20 + (i * 17 + Math.floor(t * 41 / 48)) % 41;
      S.mark([x, Math.cos(a) * 11.2, 34 + Math.sin(a) * 11.2], [sugarD[0], white[0], sugarL[0], sugarD[0]][i % 4], 1, 1, 3);
    }
    const a = t * TAU / 24, hp = [31, Math.cos(a) * 6, 34 + Math.sin(a) * 6];
    S.rod([31, 0, 34], hp, 1.4, 1.4, metalL);
    S.rod(hp, vadd(hp, [5, 0, 0]), 2, 2, wood);
    for (let i = 0; i < 3; i++) {
      const q = ((t + i * 16) % N) / N;
      for (let j = 0; j < 6; j++) S.dot([-14 + i * 13, -3, 47 + q * 8 + j], j % 2 ? white[0] : steamB[0], Math.round(Math.sin(j * 0.9 + ph * 3 + i) * 1.7), 0);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return trdelnik_iso;
}
]);
