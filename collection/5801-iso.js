window.pixelBatch("5801-iso",[
function(){
const sand_cat_iso = (() => {
  // 砂漠のスナネコ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.9, OY = 56.63, K = 0.95;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const FUR = ramp("#e3bd83", 0.45), PALE = ramp("#fff3da", 0.3), BROWN = ramp("#7d5436"), SAND = ramp("#c99a58", 0.4), PINK = ramp("#ee9a98", 0.4);
  const EYE = ["kkkk.", "kywwk", "kyKwk", "koKyk", "kooyk", ".kkk."];
  const EYEPAL = { k: "#251728", y: "#ffd352", w: "#ffffff", K: "#251728", o: "#e8a52c" };

  function build(t, S, ph) {
    const dig = t >= 8 && t < 26, scoop = dig ? Math.floor((t - 8) / 3) % 2 : 0;
    const twitch = (t >= 30 && t < 32) || (t >= 35 && t < 37) ? 3 : 0;
    const hz = dig ? -1 - scoop : Math.round(Math.sin(ph * 2) * 0.6);
    const sway = 2.4 * Math.sin(ph * 2);
    S.cyl(1, 3, 0, 3, 23, 20, SAND, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.round(x) * 7 + Math.round(y) * 13) % 23 === 0) ? PALE : SAND));
    S.ell(-9, 13, 3, 7, 6, 2.5, SAND);
    S.xf(Rz(-0.42));
    S.chain([[5, -8, 6], [14, -6, 6], [18, 1, 7 + sway * 0.4], [18 + sway * 0.4, 5, 11 + sway]], 3.4, 2.8, FUR, (x, y, z) => (y > 2 ? BROWN : (Math.floor(x / 4) % 2 === 0 && x > 10 ? BROWN : FUR)));
    S.ell(0, -1, 14, 9.5, 10, 11, FUR, (x, y, z) => (y > 3 && Math.abs(x) < 6.5 ? PALE : FUR));
    for (const s of [-1, 1]) {
      S.ell(s * 8, -2, 9, 5.5, 8, 7, FUR);
      S.ell(s * 9, 5, 4.5, 3.4, 4.6, 2.4, PALE);
      const lift = dig && (s > 0 ? scoop : 1 - scoop) ? 4 : 0;
      S.chain([[s * 4, 6, 16], [s * 4, 9 + lift * 0.6, 6 + lift]], 3.1, 2.9, FUR);
      S.ell(s * 4, 10.5 + lift * 0.8, 5 + lift, 3.3, 3.8, 2.3, PALE);
    }
    const Z = 30 + hz;
    for (const s of [-1, 1]) {
      const tw = s > 0 ? twitch : 0;
      const pts = [[s * 3, Z + 4], [s * 12, Z], [s * (18 + tw), Z + 18 - tw * 0.6]];
      const ear = s > 0 ? pts : [pts[0], pts[2], pts[1]];
      S.fpr(1, 5, ear, FUR, (x, y, z, nx, ny) => {
        if (z > Z + 14 - tw * 0.6) return BROWN;
        const u = s * x, v = z - Z;
        return ny > 0.5 && v > 5 && v < 13 && u > 5 + v * 0.6 && u < 9 + v * 0.6 ? PINK : FUR;
      });
    }
    S.ell(0, 4, Z, 13.5, 9, 9, FUR, (x, y, z) => (Math.abs(Math.abs(x) - 2.6) < 0.8 && z > Z + 5.5) || (Math.abs(x) < 0.9 && z > Z + 6) ? BROWN : FUR);
    for (const s of [-1, 1]) S.ell(s * 11, 5, Z - 4, 4.5, 4, 3.5, FUR);
    S.ell(0, 10.5, Z - 3.6, 6, 3.6, 3.6, PALE);
    for (const s of [-1, 1]) {
      if (t >= 40 && t < 43) S.line([[s * 3.4, 13.4, Z + 1], [s * 5.6, 13.4, Z], [s * 7.8, 12.2, Z + 1]], "#251728", 0, 1);
      else S.stamp(s * 6, 12.6, Z + 1, EYE, EYEPAL, 0, 5);
    }
    S.stamp(0, 14.6, Z - 2, ["ppp", ".d."], { p: "#c96a72", d: "#5a3a2a" }, 0, 4);
    S.line([[0, 14.4, Z - 4], [-2.4, 14, Z - 5.5]], "#5a3a2a", 0);
    S.line([[0, 14.4, Z - 4], [2.4, 14, Z - 5.5]], "#5a3a2a", 0);
    for (const s of [-1, 1]) {
      for (const [z0, z1] of [[-3, -2], [-5, -7]]) {
        S.line([[s * 7, 12, Z + z0 - 1], [s * 17, 10, Z + z1 - 1]], "#a87a58", 2);
        S.line([[s * 7, 12, Z + z0], [s * 17, 10, Z + z1]], "#fffaee", 2);
      }
    }
    if (dig) {
      for (let k = 0; k < 7; k++) {
        const q = ((t + k * 3) % 9) / 9, s = k % 2 ? 1 : -1;
        const p = S.proj(s * (5 + q * (9 + k)), 14 + (k % 3) * 2, 4 + Math.sin(q * Math.PI) * (7 + k));
        S.dot(p[0], p[1], "#dbb374"); S.dot(p[0] + 1, p[1], "#ebcb8e"); S.dot(p[0], p[1] + 1, "#a87a45");
      }
    }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_cat_iso;
},
function(){
const galton_board_iso = (() => {
  // 玉が降るゴルトン盤　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.64, OY = 63.72, K = 0.73;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const WOOD = ramp("#ad6b35"), WOODL = ramp("#cf8d48"), BACK = ramp("#e6dabb", 0.3), METAL = ramp("#8c96ad");
  const BALL = [ramp("#d93a3f"), ramp("#2a86cc"), ramp("#e0a11c")];
  const PATHS = [[1, -1, 1, -1, -1], [-1, 1, 1, -1, 1], [1, 1, -1, 1, -1], [-1, -1, 1, 1, -1], [1, -1, -1, 1, 1], [-1, 1, -1, -1, -1]];
  const SHAPE = [2, 4, 7, 10, 7, 4, 2];

  function build(t, S) {
    S.xf(Rz(-0.3));
    S.box(-28, 28, -9, 8, 0, 5, WOOD);
    S.box(-24, 24, -7, -3, 5, 62, BACK);
    for (const s of [-1, 1]) S.box(s * 22 - 2.5, s * 22 + 2.5, -5, -0.5, 5, 62, WOODL);
    S.box(-25, 25, -8, 1, 61, 66, WOODL);
    S.fpr(-3, -0.5, [[-20, 61], [-20, 56], [-4, 50], [-3, 52]], WOOD);
    S.fpr(-3, -0.5, [[20, 61], [3, 52], [4, 50], [20, 56]], WOOD);
    const stock = 9 - Math.floor(t / 6);
    for (let i = 0; i < stock; i++) {
      const row = Math.floor(i / 3);
      S.ell((i % 3 - 1) * 6 + row * 2, 0, 56 + row * 3.4, 2, 2, 2, BALL[i % 3]);
    }
    for (let row = 0; row < 5; row++) {
      for (let k = 0; k <= row + 1; k++) S.stamp((k - (row + 1) / 2) * 6.4, -2, 44 - row * 5, ["wm", "md"], { w: "#ffffff", m: "#8c96ad", d: "#596178" }, 0, 2);
    }
    PATHS.forEach((path, i) => {
      const q = ((t + i * 8) % 48) / 24;
      if (q >= 1) return;
      const s = q * 6, step = Math.min(5, Math.floor(s)), f = s - step;
      let x = 0;
      for (let k = 0; k < step; k++) x += path[k] * 3.2;
      if (step < 5) x += path[step] * 3.2 * f;
      const z = 49 - step * 5 - f * 5 + Math.sin(f * Math.PI) * 2;
      S.ell(x, 1, z, 2.4, 2.4, 2.4, BALL[i % 3]);
    });
    const level = t < 40 ? 0.55 + 0.45 * t / 40 : 1 - 0.45 * (t - 40) / 8;
    SHAPE.forEach((h, k) => {
      const x = (k - 3) * 5.8, n = Math.max(1, h * level * 1.6);
      S.box(x - 2, x + 2, -3, 1.5, 5, 5 + n, BALL[k % 3], (lx, ly, lz) => (Math.floor(lz) % 3 === 0 ? METAL : BALL[k % 3]));
    });
    for (let k = 0; k <= 7; k++) { const x = (k - 3.5) * 5.8; S.box(x - 0.45, x + 0.45, -3, -1, 5, 17, WOOD); }
    if (t % 24 < 6) { const p = S.proj(-22, 3, 58); S.spark(p[0], p[1], 2, "#ffe9a8"); }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return galton_board_iso;
},
function(){
const life_jacket_iso = (() => {
  // 橙の救命胴衣　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 59.68, K = 0.82;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const OR = ramp("#ee6a1f", 0.45), ORL = ramp("#ffb259", 0.4), ORD = ramp("#a33a14"), BLK = ramp("#3a3650"), SILV = ramp("#bcc8d8", 0.4), WHITE = flat("#ffffff");
  const WATER = ramp("#2a98c8", 0.4), FOAM = ramp("#7fd3ec", 0.3), YEL = ramp("#ffc828", 0.4);

  function build(t, S, ph) {
    const by = 2 * Math.sin(ph * 2);
    const flash = Math.floor(t / 3) % 16;
    const turn = Rz(-0.42);
    S.xf(turn, [0, 0, 0], [0, 0, by]);
    const seams = base => (x, y, z) => (Math.abs(z - 28) < 0.8 || Math.abs(z - 39) < 0.6 || Math.abs(Math.abs(x) - 10) < 0.6 ? ORD : base);
    S.fpr(-9, -3, [[-17, 8], [17, 8], [19, 34], [13, 50], [-13, 50], [-19, 34]], OR, (x, y, z, nx, ny) => (ny > 0.5 && z > 30 && Math.abs(x) < (z - 26) * 0.42 ? ORD : OR));
    for (const s of [-1, 1]) {
      const poly = pts => (s > 0 ? pts : pts.map(p => [-p[0], p[1]]).reverse());
      S.fpr(-3, 4, poly([[1.2, 8], [17, 8], [19, 32], [15, 50], [8, 50], [1.2, 30]]), OR, seams(OR));
      S.fpr(4, 7, poly([[3, 10], [15, 10], [17, 31], [13, 46], [9, 46], [3, 29]]), OR, seams(OR));
      S.box(s * 11.5 - 4.5, s * 11.5 + 4.5, -10, 4, 49, 52.5, ORL);
      S.box(s * 10.5 - 4, s * 10.5 + 4, 7, 7.8, 33, 39, SILV, (x, y, z) => {
        const u = Math.round(x - s * 10.5 + z - 36);
        return u === ((flash - 2) % 12) - 5 || u === ((flash - 2) % 12) - 4 ? WHITE : SILV;
      });
    }
    for (const z of [15, 24]) {
      S.box(-19, 19, -10, 8.4, z, z + 3.6, BLK);
      S.box(-5, 5, 8, 10.4, z - 0.8, z + 4.4, SILV, (x, y, zz) => (Math.abs(x) < 0.8 ? BLK : SILV));
    }
    const sw = 1.6 * Math.sin(ph * 2 - 1);
    S.curve([9, 6, 49], [20 + sw, 11, 40], [13 + sw, 11, 33], "#2e2a3c", 1);
    S.ell(13 + sw, 11, 31, 3.6, 2.6, 3.6, YEL);
    S.box(13 + sw, 19 + sw, 10, 12, 31, 34, YEL);
    S.stamp(13 + sw, 14, 31, ["k"], { k: "#17131f" }, 0, 3);
    S.xf(null);
    S.cyl(0, 0, 0, 11, 24, 27, WATER, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 8.6 + Math.sin(x * 0.5 + y * 0.2 + ph * 3) ? FOAM : WATER;
      const r = Math.hypot(x, y), w = Math.sin(r * 0.75 - ph * 3 + Math.sin(x * 0.3));
      return w > 0.78 || r > 25.6 ? FOAM : WATER;
    });
    for (let k = 0; k < 4; k++) {
      const a = k * 1.7 + ph, p = S.proj(Math.cos(a) * 22, Math.sin(a) * 22, 12 + Math.sin(ph * 3 + k) * 1.5);
      S.dot(p[0], p[1], "#d6f6ff"); S.dot(p[0] + 1, p[1], "#d6f6ff");
    }
    if (t % 16 < 8) { const p = S.proj(-15, 4, 50 + by); S.spark(p[0], p[1], t % 16 < 4 ? 2 : 1, "#fff0c8"); }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return life_jacket_iso;
},
function(){
const toast_rack_iso = (() => {
  // 銀のトーストスタンド　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 56.4, K = 0.82;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const CRUST = ramp("#bd6d2c", 0.45), CRUMB = ramp("#ffe0a0", 0.3), GOLDEN = ramp("#e8aa50", 0.4), METAL = ramp("#b4bfd3"), WOOD = ramp("#a56430");

  function build(t, S, ph) {
    let hop = 0;
    if (t < 8) hop = 10 * Math.sin(Math.PI * (0.5 + t / 16));
    else if (t < 11) hop = t === 9 ? 2 : 0;
    else if (t >= 36) hop = 10 * Math.sin(Math.PI * 0.5 * (t - 36) / 12);
    S.vpr(0, 4, [[-25, -16], [25, -16], [28, -12], [28, 12], [25, 16], [-25, 16], [-28, 12], [-28, -12]], WOOD);
    for (const y of [-11, 11]) S.box(-22, 22, y - 1.5, y + 1.5, 5.5, 8.5, METAL);
    for (const x of [-21, 21]) for (const y of [-11, 11]) S.ell(x, y, 5.5, 2.4, 2.4, 2, METAL);
    [-15, -5, 5, 15].forEach((x, i) => {
      const z = 8 + (i % 2) * 1.5 + (i === 2 ? hop : 0);
      S.xf(Rz(-Math.PI / 2), null, [x, 0, z]);
      const lean = mul(Rz(-Math.PI / 2), Rx(-0.12));
      S.xf(lean, null, [x, 0, z]);
      S.group(() => {
        const toast = (lx, ly, lz, nx, ny) => {
          if (Math.abs(ny) < 0.5) return CRUST;
          if (Math.abs(lx) > 8.6 || lz > 24.5 || lz < 1.5) return CRUST;
          if (Math.abs(lx) > 6.6 || lz > 22) return GOLDEN;
          return (Math.round(lx) * 5 + Math.round(lz) * 3) % 17 === 0 ? GOLDEN : CRUMB;
        };
        S.fpr(-2.2, 2.2, [[-9, 0], [9, 0], [10, 21], [-10, 21]], CRUST, toast);
        S.fpr(-2.2, 2.2, [[-11, 20], [11, 20], [10, 25], [6, 27], [-6, 27], [-10, 25]], CRUST, toast);
      });
    });
    S.xf(null);
    for (const x of [-20, -10, 0, 10, 20]) S.chain([[x, -11, 7], [x, -10, 17], [x, -6, 20], [x, 6, 20], [x, 10, 17], [x, 11, 7]], 1.2, 1.2, METAL);
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48, p = S.proj(-12 + k * 12, -4, 36 + q * 14);
      for (let j = 0; j < 7 - Math.floor(q * 4); j++) {
        const sx = p[0] + Math.round(2 * Math.sin((p[1] + j) * 0.7 + ph * 2));
        S.dot(sx, p[1] - j, "#b9b0c8"); S.dot(sx + 1, p[1] - j, "#f4f0fa");
      }
    }
    if (t >= 9 && t < 14) { const p = S.proj(2, 12, 34); S.spark(p[0], p[1], 2, "#ffe48a"); const q = S.proj(20, -10, 34); S.spark(q[0], q[1], 1, "#ffe48a"); }
    if (t % 24 < 6) { const p = S.proj(-20, 11, 19); S.spark(p[0], p[1], 1, "#dff4ff"); }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toast_rack_iso;
},
function(){
const bubble_ward_iso = (() => {
  // 虹色の泡の護り膜　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 36.72, OY = 61.14, K = 0.79;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const RAIN = "ff6f91 ff9e5e ffd95e 9be870 52d9c9 5bb0ff 9a85ff e27cf0".split(" ").map(h => "#" + h);
  const PALE = "ffc0d0 ffd3b0 fff0b0 d4ffba b4fff2 bfe2ff d5ccff f7c4ff".split(" ").map(h => "#" + h);
  const CORE = ramp("#ffcf3f", 0.35), PAD = ramp("#6a5cb0"), PADL = ramp("#b8a8f0", 0.3), MOTE = ramp("#b77cff");

  function build(t, S, ph) {
    S.cyl(0, 0, 0, 3, 19, 19, PAD, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      return nz > 0.5 && (Math.abs(r - 15) < 1 || (r > 6 && r < 9 && Math.sin(a * 6 + ph * 2) > 0.3)) ? PADL : PAD;
    });
    const c = S.proj(0, 0, 33), R = 33 * S.K;
    const hits = [[-2.5, 0], [0.35, 16], [-0.7, 32]];
    const dents = hits.map(([a, start]) => {
      const u = (t - start + 48) % 48;
      return [a, u >= 7 && u < 17 ? 6 * S.K * Math.exp(-(u - 7) * 0.22) * Math.cos((u - 7) * 0.8) : 0, u];
    });
    const breathe = Math.sin(ph * 2) * 0.6;
    const radiusAt = a => {
      let rad = R + breathe;
      for (const [ha, d] of dents) {
        const da = Math.atan2(Math.sin(a - ha), Math.cos(a - ha));
        rad -= d * Math.exp(-da * da * 9);
      }
      return rad;
    };
    const hue = a => ((Math.floor((a / (Math.PI * 2)) * 16 + t / 3 + Math.sin(a * 3 + ph) * 1.2) % 8) + 8) % 8;
    for (let y = -40; y <= 40; y++) {
      for (let x = -40; x <= 40; x++) {
        const r = Math.hypot(x, y);
        if (r > R + 3 || r < R - 14) continue;
        const a = Math.atan2(y, x), e = r - radiusAt(a);
        if (e > 1.5 || e <= -4.4) continue;
        const k = hue(a);
        if (e > 0.4 && e <= 1.5) S.dot(c[0] + x, c[1] + y, "#453a78");
        else if (e > -1.1 && e <= 0.4) S.dot(c[0] + x, c[1] + y, RAIN[k]);
        else if (e > -2.4 && e <= -1.1) S.dot(c[0] + x, c[1] + y, PALE[k]);
        else if (e > -4.4 && e <= -2.4 && (x + y) % 2 === 0 && x * 0.5 + y > 6) S.dot(c[0] + x, c[1] + y, PALE[(k + 3) % 8]);
      }
    }
    // 2:1に傾いた帯で球の丸みと奥行きを出す
    for (let i = 0; i < 90; i++) {
      const a = i * Math.PI * 2 / 90, x = Math.round(c[0] + Math.cos(a) * (R - 2)), y = Math.round(c[1] + Math.sin(a) * (R - 2) * 0.42 + 2);
      const front = Math.sin(a) > 0;
      if (!front && i % 3) continue;
      S.dot(x, y, front ? RAIN[hue(a)] : PALE[hue(a)]);
      if (front && i % 2) S.dot(x, y - 1, PALE[hue(a)]);
    }
    for (let i = 0; i < 14; i++) {
      const a = 3.5 + i * 0.075;
      S.dot(Math.round(c[0] + Math.cos(a) * R * 0.76), Math.round(c[1] + Math.sin(a) * R * 0.76), "#ffffff");
      S.dot(Math.round(c[0] + Math.cos(a) * R * 0.7), Math.round(c[1] + Math.sin(a) * R * 0.7), "#d9f4ff");
    }
    const pulse = [0, 0, 1, 1, 2, 2, 1, 1][t % 8];
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph / 2, len = 11 + (k % 2 ? 0 : 3) + pulse;
      for (let r = 7; r <= len; r++) S.dot(Math.round(c[0] + Math.cos(a) * r), Math.round(c[1] + Math.sin(a) * r), "#ffc94a", 1);
    }
    S.ell(0, 0, 33, 5 + pulse * 0.4, 5 + pulse * 0.4, 5 + pulse * 0.4, CORE);
    S.stamp(0, 0, 33, [".yy.", "ywwy", "ywyy", ".yy."], { y: "#fff08a", w: "#ffffff" }, 2);
    for (const [a, d, u] of dents) {
      if (u >= 16) continue;
      const dist = R + (u < 7 ? 8 - u * 0.5 - (u > 4 ? (u - 4) * 0.9 : 0) : 3 + (u - 7) * 0.7);
      const x = Math.round(c[0] + Math.cos(a) * dist), y = Math.round(c[1] + Math.sin(a) * dist);
      for (const [i, row] of [".kkk.", "kwmmk", "kmmmk", "kmmdk", ".kkk."].entries()) {
        for (let j = 0; j < 5; j++) if (row[j] !== ".") S.dot(x - 2 + j, y - 2 + i, { k: "#3a2a5c", w: "#ffffff", m: "#b77cff", d: "#8a5ad0" }[row[j]]);
      }
      const tail = u < 7 ? 1 : -1;
      for (let r = 4; r <= 6; r++) S.dot(Math.round(x + Math.cos(a) * r * tail), Math.round(y + Math.sin(a) * r * tail), "#8a6ad0");
      if (u >= 7 && u < 11) S.spark(Math.round(c[0] + Math.cos(a) * (R + 3)), Math.round(c[1] + Math.sin(a) * (R + 3)), 2, "#ffb6f0");
    }
    if (t % 24 < 8) S.spark(Math.round(c[0] - R * 0.5), Math.round(c[1] - R * 0.5), t % 24 < 4 ? 3 : 2, "#eaf8ff");
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bubble_ward_iso;
},
function(){
const red_sprite_iso = (() => {
  // 雲上の赤いスプライト放電　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 60.02, K = 0.77;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const CLOUD = ramp("#585586", 0.55), CLOUD2 = ramp("#46436e", 0.55), LIT = ramp("#a8a6d8", 0.4), LIT2 = ramp("#8c89bc", 0.4);

  function build(t, S, ph) {
    const on = t < 30, k = t < 4 ? 0.75 + t / 16 : t < 22 ? 1 : (30 - t) / 8;
    const C = t < 22 ? ["#8a1038", "#c41c46", "#f03456", "#ff7080", "#ffc4c8"] : ["#5c0c30", "#7c1238", "#a41c44", "#c83c58", "#e07080"];
    const bright = (t >= 3 && t < 9) || (t >= 14 && t < 17) || (t >= 40 && t < 42);
    const A = bright ? LIT : CLOUD, B = bright ? LIT2 : CLOUD2;
    for (const [x, y, z, r, rz, m] of [[0, 0, 9, 17, 9, A], [-18, 6, 7, 11, 7, B], [18, -6, 7, 11, 7, B], [-7, -15, 8, 11, 7, A], [8, 15, 7, 11, 7, A], [-14, -7, 9, 10, 7, B], [15, 8, 6, 10, 6, B], [-6, 14, 5, 9, 6, B]]) S.ell(x, y, z, r, r, rz, m);
    if (on) {
      const w = 10 + 6 * k, top = 46;
      for (let i = 0; i < 14; i++) {
        const a = i * Math.PI * 2 / 14 + 0.2, ca = Math.cos(a), sa = Math.sin(a);
        const len = (24 - (i % 3) * 4) * (0.45 + 0.55 * k), sw = Math.sin(ph * 6 + i) * 1.4;
        const end = [ca * (w + 6) + sw, sa * (w + 6), top - len];
        S.curve([ca * w * 0.8, sa * w * 0.8, top - 2], [ca * (w + 5), sa * (w + 5), top - 6], end, C[i % 2 ? 2 : 1], 1, i % 2 ? 1 : 2);
        if (i % 2 === 0) S.line([[ca * (w + 3), sa * (w + 3), top - 11], [ca * (w + 9), sa * (w + 9), top - 16]], C[1], 1);
        S.line([end, [end[0], end[1], end[2] - 2]], C[4], 1);
      }
      const red = [ramp(C[1], 0.4), ramp(C[2], 0.4), ramp(C[3], 0.35), ramp(C[4], 0.3)];
      S.ell(0, 0, top, w, w, 7 * (0.6 + 0.4 * k), red[1], (x, y) => {
        const d = Math.hypot(x, y) / w;
        return d < 0.3 ? red[3] : d < 0.58 ? red[2] : d < 0.85 ? red[1] : red[0];
      });
      for (let i = 0; i < 7; i++) {
        const a = i * Math.PI * 2 / 7, r = w * 0.55;
        S.line([[Math.cos(a) * r, Math.sin(a) * r, top + 5], [Math.cos(a) * (r + 3), Math.sin(a) * (r + 3), top + 14 + (i % 2) * 3 - (k > 0.9 ? 0 : 2)]], C[2], 1);
      }
    } else {
      for (let i = 0; i < 9; i++) {
        if ((t + i * 5) % 9 < 4) {
          const a = i * 2.3, p = S.proj(Math.cos(a) * 12, Math.sin(a) * 12, 26 + (i * 7) % 18);
          S.dot(p[0], p[1], "#c41c46"); S.dot(p[0], p[1] + 1, "#8a1038");
        }
      }
      for (const [x, y, z, m] of [[-20, 8, 36, 6], [18, -8, 44, 8]]) {
        const p = S.proj(x, y, z); S.spark(p[0], p[1], t % m < m / 2 ? 1 : 0, "#8c89bc");
      }
    }
    if (bright || t < 3) S.line([[2, 17, 9], [-2, 19, 4], [3, 20, 3], [-1, 22, -5]], "#ffffff", 2);
    if (t >= 14 && t < 17) S.line([[19, 2, 6], [16, 8, 1], [21, 7, -4]], "#fff4a0", 2);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_sprite_iso;
},
function(){
const pet_water_fountain_iso = (() => {
  // ペットの自動給水器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 50.75, K = 0.86;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const BODY = ramp("#cbd8ec", 0.45), MINT = ramp("#4ec3b0", 0.45), WATER = ramp("#63c4ea", 0.4), WHITE = ramp("#e4fbff", 0.25), PINK = ramp("#ff94ac", 0.4), LITE = ramp("#ffd4e0", 0.25), GOLD = ramp("#ffc634", 0.4);

  function build(t, S, ph) {
    S.cyl(0, 0, 0, 12, 24, 27, BODY);
    S.cyl(0, 0, 12, 15, 27.5, 27.5, MINT, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 23 ? null : MINT));
    S.cyl(0, 0, 11, 13.5, 23.5, 23.5, WATER, (x, y) => {
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      for (let k = 0; k < 3; k++) {
        const q = ((t + k * 8) % 24) / 24;
        if (Math.abs(r - 6 - q * 17) < 0.8 && Math.sin(a * 5 + k) > -0.4) return WHITE;
      }
      return WATER;
    });
    S.cyl(0, 0, 13, 27, 4.6, 3.4, BODY);
    const open = Math.sin(ph * 4) > 0 ? 1 : 0;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.5;
      S.ell(Math.cos(a) * (6 + open), Math.sin(a) * (6 + open), 29, 4.2, 4.2, 2.2, PINK);
    }
    S.ell(0, 0, 31, 3.6, 3.6, 2.4, GOLD);
    [0.2, 1.75, 3.4, 4.9].forEach((a, i) => {
      const ca = Math.cos(a), sa = Math.sin(a), w = i % 2 ? 17 : 19;
      const p0 = [ca * 3, sa * 3, 33], p1 = [ca * w * 0.6, sa * w * 0.6, 48], p2 = [ca * w, sa * w, 14];
      S.curve(p0, p1, p2, "#2a8ac4", 2, 2);
      S.curve(p0, p1, p2, "#c8f0ff", 2, 1);
      for (let k = 0; k < 3; k++) {
        const q = ((t + k * 4 + i) % 12) / 12, u = 1 - q;
        const p = S.proj(...[0, 1, 2].map(j => u * u * p0[j] + 2 * u * q * p1[j] + q * q * p2[j]));
        S.dot(p[0], p[1], "#e4fbff"); S.dot(p[0], p[1] + 1, "#ffffff");
      }
    });
    for (let k = 0; k < 3; k++) {
      const p = S.proj((k - 1) * 2, -(k - 1) * 2, 34 + ((t + k * 4) % 12) * 0.6);
      S.dot(p[0], p[1], "#63c4ea"); S.dot(p[0], p[1] - 1, "#e4fbff");
    }
    const glow = Math.floor(t / 6) % 4, P = glow === 1 || glow === 2 ? LITE : PINK;
    // 手前の側面に肉球の飾り
    S.xf(Rz(-Math.PI / 4));
    S.ell(0, 25.6, 4.5, 4.4, 1.8, 3.2, P);
    for (const [x, z] of [[-5.8, 8], [-2.2, 10.4], [2.2, 10.4], [5.8, 8]]) S.ell(x, 26.4, z, 1.7, 1.6, 1.8, P);
    S.xf(null);
    if (glow === 2) { const a = S.proj(8, 30, 6), b = S.proj(30, 4, 8); S.spark(a[0], a[1], 1, "#ff94ac"); S.spark(b[0], b[1], 2, "#ff94ac"); }
    if (t % 16 < 8) { const p = S.proj(-22, 14, 16); S.spark(p[0], p[1], t % 16 < 4 ? 2 : 1, "#d8fff4"); }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pet_water_fountain_iso;
},
function(){
const locked_diary_iso = (() => {
  // 鍵付きの秘密日記帳　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.68, OY = 47.02, K = 0.67;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const PINK = ramp("#ee64a0", 0.45), PINKL = ramp("#ffb8d6", 0.35), PINKD = ramp("#9c3470", 0.45), GOLD = ramp("#eeb42c", 0.45), PAGE = ramp("#f8f0da", 0.3), LINEP = ramp("#c9b896", 0.3);

  // 表紙の上で画面の下向きに尖るハート
  function heart(x, y, s) {
    const u = (x - y) * 0.707 / s, v = -(x + y) * 0.707 / s + 0.15;
    const a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  const pages = (x, y, z) => (Math.floor(z) % 2 ? LINEP : PAGE);

  function build(t, S) {
    const open = t >= 20 && t < 40, by = Math.sin(t * Math.PI / 12);
    const key = (x, y, z, turn) => {
      S.group(() => {
        S.box(x - 1.2, x + 1.2, y, y + 13, z - 1.2, z + 1.2, GOLD);
        S.box(x + 1, x + 4, y + 2, y + 4.5, z - 1, z + 1, GOLD);
        S.box(x + 1, x + 3, y + 6, y + 8, z - 1, z + 1, GOLD);
        const w = Math.max(1.4, Math.abs(Math.cos(turn)) * 5);
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6;
          S.ell(x + Math.cos(a) * w, y + 17 + Math.sin(a) * 4.4, z + Math.sin(turn) * Math.cos(a) * 4.4, 1.6, 1.6, 1.6, GOLD);
        }
      });
    };
    if (!open) {
      S.at(0, 0, by + 1);
      S.box(-22, 20, -18, 18, 0, 3.5, PINK);
      S.box(-20, 18, -16, 16, 3.5, 11, PAGE, pages);
      S.box(-22, -18, -18, 18, 3.5, 11, PINK);
      S.box(-22, 20, -18, 18, 11, 15, PINK, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return PINK;
        if (x < -16) return x < -18 ? PINK : PINKL;
        if ((x > 14 || x < -10) && Math.abs(y) > 12 && (x > 0 ? x - 14 : -10 - x) + Math.abs(y) - 12 > 4) return GOLD;
        return heart(x - 0, y + 1, 7.5) ? (heart(x + 2.4, y - 1.6, 2) ? PAGE : PINKL) : PINK;
      });
      S.box(0, 11, 8, 20.5, 14.5, 16.5, PINKD);
      S.box(0, 11, 18, 20.5, 4, 16.5, PINKD);
      S.chain([[2, 21.5, 8], [2, 21.5, 14], [5.5, 21.5, 16], [9, 21.5, 14], [9, 21.5, 8]], 1.2, 1.2, GOLD);
      S.box(-0.5, 11.5, 20.5, 24, 0, 10, GOLD);
      S.stamp(5.5, 24, 5.5, [".kk.", "kkkk", ".kk.", ".kk.", ".kk."], { k: "#251728" }, 0, 3);
      if (t < 8) key(5.5, 26 + Math.max(0, 8 - t) * 0.9, 4.5, 0);
      else if (t < 20) key(5.5, 24, 4.5, (t - 8) / 12 * Math.PI);
      else key(5.5, 26, 4.5, 0);
      S.xf(null);
      if (t >= 17 && t < 20) { const p = S.proj(12, 24, 14); S.spark(p[0], p[1], 3, "#ffdc5c"); }
    } else {
      const u = t - 20;
      for (const s of [-1, 1]) {
        S.xf(Ry(-s * 0.2), [0, 0, 2]);
        S.box(s > 0 ? 0 : -28, s > 0 ? 28 : 0, -20, 20, 0, 3, PINK);
        S.box(s > 0 ? 0 : -25, s > 0 ? 25 : 0, -17, 17, 3, 6, PAGE, (x, y, z, nx, ny, nz) => {
          if (nz < 0.5) return Math.floor(z) % 2 ? LINEP : PAGE;
          if (s > 0 && heart(x - 13, y + 4, 4.5)) return PINK;
          return Math.abs(x) > 4 && Math.abs(x) < 22 && (y + 20) % 6 < 1.2 && !(s > 0 && y < 5) ? LINEP : PAGE;
        });
      }
      S.xf(null);
      S.box(-1.2, 1.2, -17, 18, 6, 8, PINK);
      S.chain([[0, 17, 7], [0, 22, 4], [0, 25, -1]], 1.7, 1.7, PINK);
      for (let k = 0; k < 7; k++) {
        const q = ((u + k * 3) % 20) / 20, a = -Math.PI * (0.12 + k * 0.125);
        const c = S.proj(0, 0, 10);
        if (q < 0.85) S.spark(Math.round(c[0] + Math.cos(a) * (6 + q * 24)), Math.round(c[1] + Math.sin(a) * (6 + q * 24)), q < 0.5 ? 2 : 1, k % 2 ? "#ffd83c" : "#ff6cb0", "#fff6c0");
      }
      const s = S.proj(0, 0, 24 + Math.min(8, u * 0.8));
      ["......k......", ".....kyk.....", ".....kyk.....", "....kwyyk....", "kkkkwyyyokkkk", "kyyyyyyyyyook", ".kkyyyyyyokk.", "...kyyyyok...", "...kyyoyok...", "..kyokkkoyk..", "..kkk...kkk.."].forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") S.dot(s[0] - 6 + i, s[1] - 5 + j, { k: "#6a3c14", y: "#ffdc3c", w: "#fff6c0", o: "#eea018" }[row[i]]);
      });
    }
    if (t < 16 && t % 8 < 4) { const p = S.proj(10, -18, 24); S.spark(p[0], p[1], 2, "#ff8cbc"); }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return locked_diary_iso;
},
function(){
const street_piano_iso = (() => {
  // 自由に弾ける街角ピアノ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.98, OY = 58.98, K = 0.66;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const BODY = ramp("#30b0a4", 0.45), BODYL = ramp("#58d0bc", 0.4), WOOD = ramp("#a96534"), WOODL = ramp("#c88447"), KEYS = ramp("#eef0fa", 0.25), BLACK = ramp("#322a44"), PRESS = ramp("#ffe068", 0.3);
  const FL = [ramp("#f0526c", 0.35), ramp("#ffb428", 0.35), ramp("#a462e0", 0.35), ramp("#ffffff", 0.25)], YEL = ramp("#ffe25a", 0.3);
  const NOTE = ["#f0526c", "#ffb428", "#a462e0", "#2a9ce0"];

  // 前面に描く花。当たれば色を返す
  function bloom(u, v, cu, cv, r, c) {
    const du = u - cu, dv = v - cv, d = Math.hypot(du, dv);
    if (d < r * 0.34) return YEL;
    return d < r * (0.78 + 0.22 * Math.cos(5 * Math.atan2(du, dv))) ? c : null;
  }

  function build(t, S) {
    S.box(-28, 28, -12, 18, 0, 4, WOOD, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs((y + 40) % 7) < 0.9 ? WOODL : WOOD));
    S.box(-23, 23, -9, 4, 4, 44, BODY, (x, y, z, nx, ny) => {
      if (ny < 0.5) return BODY;
      if (z > 27) {
        return bloom(x, z, -12, 35, 5.5, FL[0]) || bloom(x, z, 1, 33, 5.5, FL[1]) || bloom(x, z, 13.5, 37, 5.5, FL[2]) ||
          (Math.hypot(Math.abs((x + 40) % 9 - 4.5), Math.abs((z + 3) % 8 - 4)) < 1.2 ? KEYS : (x > -19 && x < 19 && z < 42 ? BODYL : BODY));
      }
      if (z < 17) return bloom(x, z, -11, 10, 5, FL[1]) || bloom(x, z, 1, 11, 4.6, FL[3]) || bloom(x, z, 13, 10, 5, FL[0]) || (Math.hypot(Math.abs((x + 40) % 7 - 3.5), Math.abs((z + 1) % 6 - 3)) < 1 ? FL[2] : BODY);
      return BODY;
    });
    S.box(-26, 26, -11, 6, 44, 48, BODYL);
    S.box(-27, 27, 4, 14, 18, 23, WOODL);
    const pressed = [Math.floor(t / 3) * 5 % 13, (Math.floor(t / 4) * 3 + 7) % 13];
    S.box(-24, 24, 4, 13, 23, 25.5, KEYS, (x, y, z, nx, ny) => {
      const i = Math.min(12, Math.max(0, Math.floor((x + 24) / (48 / 13)))), f = (x + 24) % (48 / 13);
      if (y < 8.6 && z > 24 && [0, 1, 3, 4, 5, 7, 8, 10, 11].includes(i) && f > 1.9) return BLACK;
      if (pressed.includes(i)) return PRESS;
      return f < 0.8 ? BLACK : KEYS;
    });
    for (const s of [-1, 1]) {
      S.box(s * 24 - 2.5, s * 24 + 2.5, 9, 13, 4, 18, WOOD);
      S.box(s * 25.5 - 1.8, s * 25.5 + 1.8, 3, 14, 23, 28, WOOD);
    }
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48;
      const p = S.proj([-18, -5, 7, 19][k], -2, 55 + q * 11);
      const x = p[0] + Math.round(2 * Math.sin(q * 9 + k)), y = p[1];
      const rows = k % 2 ? [".kkkk..", ".knnnk.", ".knkknk", ".knk.k.", "kknk...", "knnk...", "knnk...", ".kk...."] : [".kkkkkk", ".knnnnk", ".knkknk", ".knk.nk", "kknkknk", "knnknnk", "knnknnk", ".kk..kk"];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") S.dot(x - 3 + i, y - 4 + j, row[i] === "k" ? "#251728" : NOTE[k]); });
    }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_piano_iso;
},
function(){
const chupacabra_iso = (() => {
  // 赤目のチュパカブラ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.6, OY = 60.25, K = 0.81;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から暗→明の5段階を作る
  function ramp(h, d = 0.55) { const b = rgb(h); return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.56)].map(pack); }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, group = 0, nextId = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = group || ++nextId;
    // 画面上で占める範囲（外接箱の8頂点を投影）
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, near = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2])), q = screen(w);
      if (w[0] + w[1] + w[2] > near) near = w[0] + w[1] + w[2];
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    o.near = near;
    o.xa = Math.max(2, Math.floor(a)); o.ya = Math.max(2, Math.floor(b)); o.xb = Math.min(size - 3, Math.ceil(c)); o.yb = Math.min(size - 3, Math.ceil(d));
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function convex(z0, z1, pts, axis) { // 凸多角形(反時計回り)を押し出した立体
    const pl = [], cs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
      for (const e of [z0, z1]) cs.push(axis === 2 ? [p[0], p[1], e] : [p[0], e, p[1]]);
    }
    if (axis === 2) pl.push(0, 0, 1, z1, 0, 0, -1, -z0); else pl.push(0, 1, 0, z1, 0, -1, 0, -z0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of cs) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    return { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
  // mode 0=面の上の模様（奥は隠れる） 1=輪郭つきの細い部品 2=いちばん手前の光や湯気
  function put(x, y, d, c, mode) { over.push([Math.round(x), Math.round(y), d, ink(c), mode]); }

  const S = {
    K,
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    at(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { add(0, Object.assign(convex(z0, z1, pts, 2), { mat, pat })); }, // 上下に伸びる柱
    fpr(y0, y1, pts, mat, pat) { add(0, Object.assign(convex(y0, y1, pts, 1), { mat, pat })); }, // 前後に伸びる板(x,z)
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・腕・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.9, Math.min(r0, r1) * 0.75)));
      const own = !group;
      if (own) group = ++nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
      if (own) group = 0;
    },
    group(fn) { group = ++nextId; fn(); group = 0; },
    proj(x, y, z) { const s = screen(world(x, y, z)); return [Math.round(s[0]), Math.round(s[1])]; },
    line(pts, c, mode = 0, w = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = world(...pts[k]), b = world(...pts[k + 1]), p = screen(a), q = screen(b);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
        for (let i = 0; i <= n; i++) {
          const u = i / n, d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          put(x, y, d, c, mode);
          if (w > 1) put(x, y + 1, d, c, mode);
        }
      }
    },
    curve(a, b, c, color, mode, w) { // 2次曲線
      const pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([0, 1, 2].map(i => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i])); }
      S.line(pts, color, mode, w);
    },
    stamp(x, y, z, rows, pal, mode = 0, bias = 0) { // 小さな手打ちドット絵を立体の上に置く
      const p = world(x, y, z), s = screen(p), d = p[0] + p[1] + p[2] + bias;
      const x0 = Math.round(s[0]) - (rows[0].length >> 1), y0 = Math.round(s[1]) - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, d, pal[row[i]], mode); });
    },
    dot(x, y, c, mode = 2) { put(x, y, 1e9, c, mode); },
    spark(x, y, r, c, core = "#ffffff") {
      S.dot(x, y, core);
      for (let k = 1; k <= r; k++) { S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c); }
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
    let s = -1e9;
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
      if (D >= 0 && Math.abs(A) > 1e-9) {
        const sq = Math.sqrt(D);
        for (let j = -1; j <= 1; j += 2) {
          const v = (-B + j * sq) / A, z = oz + v * dz;
          if (z < q[2] || z > q[3] || v <= s) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]), l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (Math.abs(dz) > 1e-9) {
        for (let e = 2; e <= 3; e++) {
          const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (q[e] - q[2]);
          if (v > s && x * x + y * y <= r * r) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
        }
      }
      if (s === -1e9) return false;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; group = 0; nextId = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near); // 手前から描き、隠れる画素の計算を省く
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (p.near <= dep[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = d; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[4] !== 1 || o[0] < 2 || o[1] < 2 || o[0] > size - 3 || o[1] > size - 3) continue;
      const i = o[1] * size + o[0];
      if (o[2] < dep[i] - 1.5) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = 999;
    }
    px.fill(0);
    // 手前の部品の縁には濃い線、外周には輪郭線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 8;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const mode of [0, 2]) {
      for (const o of over) {
        if (o[4] !== mode || o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
        const i = o[1] * size + o[0];
        if (mode === 0 && (!col[i] || o[2] < dep[i] - 2.5)) continue;
        px[i] = o[3];
      }
    }
  }

  const SKIN = ramp("#678268", 0.5), BELLY = ramp("#b6c6a0", 0.4), SPINE = ramp("#86549a", 0.5), CLAW = ramp("#e8dcc0", 0.3), EAR = ramp("#a85670", 0.4), RED = ramp("#ee2430", 0.45), MOUTH = flat("#4a0c22"), TONGUE = flat("#e8607c"), SHADOW = flat("#4a3a60");

  function build(t, S) {
    const u = t % 24;
    let jump = 0, squash = 0;
    if (u >= 6 && u < 18) jump = 8 * Math.sin(Math.PI * (u - 6) / 12);
    else if (u >= 3 && u < 6) squash = 2.5;
    else if (u >= 18 && u < 21) squash = 21 - u;
    const z = jump - squash, legs = jump > 1 ? 3 : 0, snarl = u >= 18 || u < 2, glow = u % 8 < 4;
    S.cyl(0, 0, 0, 1, 19 - jump * 0.6, 19 - jump * 0.6, SHADOW);
    const turn = Rz(-0.4);
    S.xf(turn, [0, 0, 0], [0, 0, z]);
    // 背中のとげ
    for (const [x, y, zz, dx, dy, dz] of [[0, -6, 42, 0, -3, 9], [0, -10, 30, 0, -10, 6], [0, -10, 19, 0, -10, 2], [-8, -7, 30, -9, -6, 6], [8, -7, 30, 9, -6, 6], [-9, -7, 20, -10, -6, 3], [9, -7, 20, 10, -6, 3]]) S.chain([[x, y, zz], [x + dx, y + dy, zz + dz]], 3.2, 0.7, SPINE);
    S.chain([[0, -9, 9], [8, -15, 5], [16, -12, 7], [19, -7, 12 - legs]], 3, 1.2, SKIN);
    S.ell(0, -1, 19, 10, 9.5, 12 - squash, SKIN, (x, y, zz) => (y > 3 && Math.abs(x) < 7 ? (Math.abs(zz - 19) < 0.7 || Math.abs(zz - 14) < 0.7 ? SKIN : BELLY) : SKIN));
    for (const s of [-1, 1]) {
      S.ell(s * 11, 0, 11 + legs, 6, 7.5, 7, SKIN);
      S.ell(s * 11, 7, 2.6 + legs * 1.5, 4.6, 6, 2.6, SKIN);
      for (let k = -1; k <= 1; k++) S.ell(s * 11 + k * 3, 13.2, 1.4 + legs * 1.5, 1.1, 1.8, 1.1, CLAW);
      const hz = (jump > 1 ? 14 : 8) + legs;
      S.chain([[s * 8, 3, 24], [s * 9, 10, hz]], 3.2, 2.5, SKIN);
      S.ell(s * 9, 11.5, hz - 1, 3.2, 3.2, 2.6, SKIN);
      for (let k = -1; k <= 1; k++) S.chain([[s * 9 + k * 2, 14, hz - 1], [s * 9 + k * 2.2, 15.5, hz - 3.5]], 1, 0.7, CLAW);
    }
    const Z = 36;
    for (const s of [-1, 1]) {
      const drop = jump > 5 ? 3 : 0;
      const pts = [[s * 6, Z + 3], [s * 12, Z - 3], [s * 25, Z + 14 - drop]];
      S.fpr(-1, 3, s > 0 ? pts : [pts[0], pts[2], pts[1]], SKIN, (x, y, zz, nx, ny) => (ny > 0.5 && s * x > 11 && s * x < 20 && zz > Z + 1 && zz < Z + 9 - drop * 0.5 ? EAR : SKIN));
    }
    S.ell(0, 3, Z, 13, 9.5, 10, SKIN);
    S.ell(0, 9, Z - 5, 8, 5.5, 4.6, BELLY, (x, y, zz, nx, ny) => (ny > 0.3 && Math.abs(x) < 6 && zz < Z - 5 && zz > Z - 7.4 - (snarl ? 2 : 0) ? MOUTH : BELLY));
    if (snarl) S.ell(0, 13.6, Z - 8, 2.4, 1.4, 1, TONGUE);
    S.ell(0, 1.5, Z + 9, 3, 3, 3.5, SPINE);
    for (const s of [-1, 1]) {
      const rows = glow ? [".kkkkk.", "kwwrrrk", "kwryyrk", "krrykyk", "krrykrk", "krryyrk", ".kkkkk."] : [".kkkkk.", "kwwrrrk", "kwrryrk", "krrykrk", "krrykrk", "krrryrk", ".kkkkk."];
      S.stamp(s * 6.2, 12, Z + 1.5, rows, { k: "#251728", r: "#ee2430", w: "#ffffff", y: "#ffb040" }, 0, 6);
      S.line([[s * 11, 10.5, Z + 8], [s * 2.5, 12.5, Z + 5]], "#33463c", 0, 2);
      S.stamp(s * 3, 15, Z - 5, ["w", "w", "c"], { w: "#fffaec", c: "#b8ac90" }, 0, 4);
      if (glow) { const p = S.proj(s * 6.2 + s * 6, 12, Z + 2); S.dot(p[0], p[1], "#ff4a3a"); S.dot(p[0] + s, p[1], "#ff4a3a"); }
    }
    S.stamp(0, 14.4, Z - 2.5, ["d.d"], { d: "#33463c" }, 0, 4);
    S.xf(null);
    if (u >= 18 && u < 22) {
      for (const s of [-1, 1]) { const d = (u - 18) * 2.5; const p = S.proj(s * (18 + d), -s * (8 + d), 2); S.spark(p[0], p[1], 1, "#b8a0c8", "#d8c8e4"); }
    }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chupacabra_iso;
}
]);
