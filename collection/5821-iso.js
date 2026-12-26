window.pixelBatch("5821-iso",[
function(){
const pecking_hens_iso = (() => {
  // つつきニワトリの板　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 32.32, OY = 60.8, K = 0.64;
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

  const WOOD = ramp("#c07c3c", 0.5), WOODL = ramp("#dca058", 0.45), WOODD = ramp("#9c5c2c", 0.45), RED = ramp("#e03838", 0.5), BEAK = ramp("#ffa818", 0.4), SEED = ramp("#ffe058", 0.35);
  const HEN = [ramp("#f4e8d8", 0.4), ramp("#d87c30", 0.5), ramp("#fcc830", 0.45)], WING = [ramp("#dcc8b4", 0.45), ramp("#b45824", 0.45), ramp("#d8a420", 0.45)];

  function build(t, S, ph) {
    const a = ph * 2;
    const bx = Math.cos(a) * 11, by = Math.sin(a) * 11;
    const hens = [[-4, -16, 2.36, 0], [16, 8, -0.8, 1], [-15, 8, -0.4, 2]];
    const peck = hens.map((h, i) => Math.max(0, Math.cos(a - i * Math.PI * 2 / 3)));
    // 吊り玉と糸
    S.ell(bx, by, 8, 8, 8, 7.8, RED);
    S.cyl(bx, by, 15, 17.5, 1.8, 1.8, WOODL);
    for (const [x, y] of hens) S.line([[x * 1.5, y * 1.5, 36], [bx, by, 16]], "#f0e0c0", 1);
    // 板と持ち手
    S.box(21, 39, -26, -18, 36, 40.5, WOOD);
    S.cyl(0, 0, 35, 40, 27, 27, WOOD, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return Math.abs(z - 37.5) < 0.6 ? WOODD : WOOD;
      const r = Math.hypot(x, y);
      return Math.abs(r - 23) < 0.8 || Math.abs(r - 8) < 0.6 ? WOODD : WOODL;
    });
    for (const [x, y] of [[-1, 2], [3, 4], [5, -1], [-4, 6], [0, 7], [1, -2]]) S.ell(x, y, 40.5, 1.3, 1.3, 1, SEED);
    hens.forEach(([x, y, dir, c], i) => {
      const P = HEN[c], p = peck[i] > 0.55 ? (peck[i] - 0.55) / 0.45 : 0;
      const d = [Math.cos(dir), Math.sin(dir)], n = [-d[1], d[0]];
      const at = (f, s, z) => [x + d[0] * f + n[0] * s, y + d[1] * f + n[1] * s, z + 13];
      for (const s of [-2.4, 2.4]) S.chain([at(0, s, 27), at(0, s, 31)], 1, 1, BEAK);
      S.ell(...at(-1, 0, 35), 7.2, 7.2, 5.8, P);
      for (const s of [-1, 1]) S.ell(...at(-1.5, s * 5.6, 35.5), 3.8, 3.8, 3, WING[c]);
      for (const s of [-2.6, 0, 2.6]) S.chain([at(-6, s * 0.4, 36), at(-11, s, 44 - p * -3 - Math.abs(s))], 2.4, 1.5, WING[c]);
      const hf = 6 + p * 4.5, hz = 44 - p * 12;
      S.chain([at(3, 0, 37), at(hf, 0, hz)], 3.2, 3, P);
      const head = at(hf, 0, hz);
      S.ell(...head, 4.4, 4.4, 4.2, P);
      for (const [f, z, r] of [[-1.6, 4.4, 1.7], [0.8, 4.8, 1.9]]) S.ell(...at(hf + f, 0, hz + z), r, r, r, RED);
      S.chain([at(hf + 4, 0, hz - 0.4), at(hf + 7.6, 0, hz - 1.6 - p)], 1.8, 0.8, BEAK);
      S.ell(...at(hf + 3.4, 0, hz - 3), 1.3, 1.3, 1.8, RED);
      for (const s of [-1, 1]) S.stamp(...at(hf + 2, s * 3.6, hz + 0.8), ["kk", "kk"], { k: "#251728" }, 0, 3);
      if (p > 0.85) { const q = S.proj(...at(hf + 9, 3, 30)); S.spark(q[0], q[1], 1, "#ffe058"); }
    });
    for (let k = 1; k <= 3; k++) {
      const q = S.proj(Math.cos(a - k * 0.35) * 11, Math.sin(a - k * 0.35) * 11, 2);
      S.dot(q[0], q[1], "#c8a888"); S.dot(q[0] + 1, q[1], "#c8a888");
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
return pecking_hens_iso;
},
function(){
const jai_alai_iso = (() => {
  // 曲がった籠のハイアライ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55.34, K = 0.59;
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

  const WALL = ramp("#388c6c", 0.5), WALLD = ramp("#287058", 0.45), LINEW = ramp("#f4f8ff", 0.25), FLOOR = ramp("#cc9460", 0.45), FLOORD = ramp("#a87048", 0.4), SKIN = ramp("#e8ac7c", 0.4), SHIRT = ramp("#f4f8ff", 0.35), RED = ramp("#e84848", 0.5), HAIR = ramp("#4a2818", 0.5), CANE = ramp("#c4842c", 0.55), CANED = ramp("#985c1c", 0.45), BALL = ramp("#fffae8", 0.35);

  function build(t, S) {
    const u = t % 16;
    const fly = u < 8 ? u / 8 : (16 - u) / 8;
    const swing = u < 2 ? 1 : u < 4 ? 0.6 : u > 13 ? (u - 13) / 3 * -0.6 : 0;
    S.box(-24, 24, -33, 33, 0, 3, FLOOR, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(y + 2) < 0.9 || Math.abs(x + 19) < 0.8) ? LINEW : Math.floor((x + 60) / 6) % 2 ? FLOORD : FLOOR));
    // 正面の壁（奥側）
    S.box(-24, 24, -33, -27, 3, 52, WALL, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(z - 14) < 1.2 ? LINEW : ny > 0.5 && z > 45 && z < 47 ? LINEW : nx > 0.5 ? WALLD : WALL));
    const lx = swing * 2;
    const cx = -3, cy = 14 - lx;
    for (const s of [-1, 1]) {
      S.chain([[cx + s * 3.4, cy, 19], [cx + s * 5, cy - s * 5, 6]], 3.6, 2.8, SHIRT);
      S.ell(cx + s * 5.2, cy - s * 5 - 1.6, 5, 3.4, 5, 2.4, SHIRT);
    }
    S.ell(cx, cy, 28, 7.4, 6, 11, RED, (x, y, z) => (z < 21 ? SHIRT : Math.abs((x - cx) - (z - 29) * 0.55) < 1.2 ? SHIRT : RED));
    S.ell(cx, cy, 45, 7.6, 7.6, 7.6, SKIN, (x, y, z) => ((x - cx) - (y - cy) * 0.4 < -0.5 || z > 49 ? HAIR : SKIN));
    S.ell(cx, cy, 50.5, 8.2, 8.2, 4, RED);
    S.ell(cx + 7, cy - 2, 49, 4.4, 4.4, 1.2, RED);
    S.stamp(cx + 7, cy + 2.2, 45.5, ["wk", "kk", "kk"], { k: "#251728", w: "#ffffff" }, 0, 14);
    S.stamp(cx + 6.6, cy + 1.4, 41.4, ["mm"], { m: "#8c3830" }, 0, 14);
    S.chain([[cx - 6, cy, 34], [cx - 13, cy + 4, 27 + swing * 4]], 3, 2.4, SKIN);
    // 振り上げる右腕と曲がった籠
    const hand = [cx + 11, cy - 5 - swing * 3, 34 + swing * 7];
    S.chain([[cx + 6, cy, 35], hand], 3.2, 2.6, SKIN);
    S.chain([[cx + 6, cy, 35], [cx + 8, cy - 2, 35]], 3.8, 3.6, RED);
    const k = Math.max(0, swing);
    const basket = [hand, [hand[0] + 2, hand[1] - 6, hand[2] + 1], [hand[0] + 4, hand[1] - 12, hand[2] + 5 + k * 3], [hand[0] + 5, hand[1] - 14, hand[2] + 12 + k * 4], [hand[0] + 4, hand[1] - 11, hand[2] + 17 + k * 4]];
    S.group(() => {
      S.chain(basket.slice(0, 3), 3.4, 3.8, CANE, (x, y, z) => ((Math.floor(y * 0.7 + z * 0.3) + 90) % 3 === 0 ? CANED : CANE));
      S.chain(basket.slice(2), 3.8, 1.4, CANE, (x, y, z) => ((Math.floor(z * 0.7) + 90) % 3 === 0 ? CANED : CANE));
    });
    const tip = [basket[3][0] - 1, basket[3][1] + 1, basket[3][2] - 2];
    const wall = [8, -25, 34];
    const hold = u < 1 || u > 15;
    const pos = hold ? tip : [0, 1, 2].map(i => tip[i] + (wall[i] - tip[i]) * fly);
    if (u >= 8) pos[2] += Math.sin((1 - fly) * Math.PI) * 9;
    S.ell(pos[0], pos[1], pos[2], 3, 3, 3, BALL);
    if (u > 1 && u !== 8) {
      const dir = u < 8 ? 1 : -1;
      for (let j = 1; j <= 3; j++) {
        const p = S.proj(pos[0], pos[1] + dir * j * 3.6, pos[2] - j * 0.6);
        S.dot(p[0], p[1], "#e8dcb8"); S.dot(p[0] + 1, p[1], "#c8b890");
      }
    }
    if (u >= 8 && u < 11) {
      const c = S.proj(8, -26.5, 34);
      for (let j = 0; j < 8; j++) {
        const an = j * Math.PI / 4, d = 4 + (u - 8) * 2;
        S.dot(Math.round(c[0] + Math.cos(an) * d), Math.round(c[1] + Math.sin(an) * d), "#ffe058");
        S.dot(Math.round(c[0] + Math.cos(an) * (d + 1)), Math.round(c[1] + Math.sin(an) * (d + 1)), "#ffb428");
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
return jai_alai_iso;
},
function(){
const kulfi_iso = (() => {
  // 棒つき濃厚クルフィ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.62, OY = 62, K = 0.88;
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

  const ICE = ramp("#f4d688", 0.35), ICED = ramp("#e4bc68", 0.35), ICEL = ramp("#ffeaac", 0.25), PIST = ramp("#8cc040", 0.5), PISTD = ramp("#5c9428", 0.45), SAF = ramp("#e88830", 0.4), STICK = ramp("#dcac6c", 0.5), PLATE = ramp("#9cc4e0", 0.45), PLATEL = ramp("#e4f4fc", 0.3);
  const NUTS = [[0.9, 46], [0.2, 40], [1.5, 36], [2.3, 42], [0.6, 30], [1.9, 27], [-0.2, 24], [1.1, 20], [2.6, 31], [2.2, 17], [0.2, 15], [-0.5, 33], [1.3, 52], [2.9, 22]];

  function build(t, S, ph) {
    const by = Math.round(Math.sin(ph * 2)) * 1.2;
    S.cyl(0, 0, 0, 2.6, 18, 21, PLATE, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 16.5 ? PLATEL : PLATE));
    // 棒を手前に、先を奥へ寝かせて立てる
    const M = mul(Rz(0.12), Rx(0.92)), O = [0, 14, 17 + by];
    S.xf(M, null, O);
    S.box(-3, 3, -2, 2, -17, 8, STICK);
    const wp = (x, y, z) => [0, 1, 2].map(i => M[i * 3] * x + M[i * 3 + 1] * y + M[i * 3 + 2] * z + O[i]);
    const surface = (x, y, z) => {
      const a = Math.atan2(y, x), r = Math.hypot(x, y);
      for (const [na, nz] of NUTS) {
        const da = Math.atan2(Math.sin(a - na), Math.cos(a - na)) * r;
        if (Math.abs(da) < 1.9 && Math.abs(z - nz) < 1.3) return da < 0 ? PIST : PISTD;
      }
      if ((Math.round(x * 2) * 7 + Math.round(z * 2) * 11) % 53 === 0) return SAF;
      return Math.sin(a * 6) > 0.9 ? ICED : ICE;
    };
    S.group(() => {
      S.ell(0, 0, 9, 11.4, 9.6, 5, ICE, surface);
      S.cyl(0, 0, 9, 48, 11.4, 4.4, ICE, surface);
      S.ell(0, 0, 48, 4.6, 4.6, 5, ICE, surface);
    });
    S.cyl(0, 0, 6, 9, 10.4, 11.8, ICED);
    const u = t % 48, slide = u < 24 ? u / 24 : 1;
    S.xf(null);
    const lip = wp(-10, 0, 9), tipPos = [lip[0], lip[1] + 1, lip[2] - 4 - (u < 30 ? slide * 3 : 0)];
    if (u < 30) S.chain([lip, tipPos], 1.6, 1.7 + slide, ICEL);
    else S.chain([lip, [lip[0], lip[1] + 0.5, lip[2] - 3]], 1.6, 1.2, ICEL);
    if (u >= 30) {
      const q = (u - 30) / 12;
      if (q < 1) {
        const z = tipPos[2] - q * q * (tipPos[2] - 4);
        S.ell(tipPos[0], tipPos[1], z, 2.2, 2.2, 2.8, ICEL);
        S.cyl(tipPos[0], tipPos[1], z + 1.5, z + 5, 1.6, 0, ICEL);
      } else S.ell(tipPos[0], tipPos[1], 2.8, 3.4 + (u - 42) * 0.5, 3.4 + (u - 42) * 0.5, 0.9, ICEL);
    }
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48, side = k % 2 ? 1 : -1;
      const base = S.proj(0, -4, 8 + q * 34);
      const x = base[0] + side * Math.round(19 + Math.sin(q * Math.PI) * 3), y = base[1];
      const len = 4 + Math.round(Math.sin(q * Math.PI) * 7);
      for (let j = 0; j < len; j++) {
        const sx = x + Math.round(2.2 * Math.sin((y - j) * 0.55 + k));
        S.dot(sx, y - j, "#78b4e4"); S.dot(sx + 1, y - j, j % 3 ? "#b4e0fc" : "#5c9cd0");
      }
    }
    if (t % 24 < 8) { const p = S.proj(-14, 6, 52); S.spark(p[0], p[1], t % 24 < 4 ? 3 : 2, "#8cd0ff"); }
    if ((t + 12) % 24 < 8) { const p = S.proj(16, -10, 52); S.spark(p[0], p[1], 2, "#8cd0ff"); }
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
return kulfi_iso;
},
function(){
const clouded_leopard_iso = (() => {
  // 雲模様のウンピョウ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53.09, K = 0.77;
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

  const FUR = ramp("#d4ac64", 0.5), PALE = ramp("#fcf4dc", 0.35), SPOT = ramp("#98683a", 0.45), INKS = ramp("#3a2420", 0.3), BARK = ramp("#8c5c34", 0.55), BARKL = ramp("#ac7c48", 0.45), LEAF = ramp("#50ac44", 0.5), MOUTH = flat("#6c1c34"), TONGUE = flat("#f0748c");
  const CLOUDS = [[-6, -2, 33, 5.4], [6, 8, 31, 5], [9, -4, 37, 5.6], [18, 6, 30, 4.6], [-2, 10, 26, 4], [19, -5, 30, 4.6], [1, -9, 31, 5]];

  const coat = (x, y, z) => {
    if (z < 21) return PALE;
    for (const [cx, cy, cz, r] of CLOUDS) {
      const dx = x - cx, dy = y - cy, dz = z - cz;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + Math.sin(dx * 1.3) * 0.6 + Math.sin(dz * 1.5) * 0.5;
      if (d < r - 1.6) return SPOT;
      if (d < r && dx - dz * 0.4 < 2.5) return INKS;
    }
    return FUR;
  };

  function build(t, S, ph) {
    const sway = Math.sin(ph * 2), breathe = 0.7 + 0.7 * Math.sin(ph * 3);
    const yawn = t >= 18 && t < 34 ? Math.min(1, Math.min(t - 17, 34 - t) / 5) : 0;
    const bark = (x, y, z) => (Math.sin(x * 0.5 + Math.floor(z) * 2) > 0.82 ? BARKL : BARK);
    S.chain([[-34, 0, 15], [34, 0, 15]], 5.6, 4.8, BARK, bark);
    S.chain([[-26, 0, 13], [-30, 6, 3]], 2.8, 1.4, BARK);
    S.chain([[27, 0, 16], [32, -5, 28]], 2.4, 1.2, BARK);
    for (const [x, y, z] of [[-31, 8, 3], [33, -6, 30], [31, 7, 15], [-37, -6, 9]]) {
      S.ell(x, y, z, 4.2, 3.4, 2, LEAF);
      S.ell(x + 3, y + 3, z - 1.6, 3.4, 2.8, 1.6, LEAF);
    }
    // 胴と尾
    S.group(() => {
      S.ell(5, -1, 27 + breathe * 0.4, 18, 11, 10 + breathe * 0.5, FUR, coat);
      S.ell(16, 0, 26, 9.5, 11.5, 9, FUR, coat);
    });
    const tail = [];
    for (let k = 0; k <= 7; k++) {
      const q = k / 7;
      tail.push([21 + Math.sin(q * 2.4) * 8 + sway * 5 * q * q, 2 + Math.sin(q * 1.7) * 10, 27 - q * q * 28]);
    }
    S.chain(tail, 3.8, 3.8, FUR, (x, y, z) => (z < 3 || ((z + 60) % 6.4 < 2.2 && z < 20) ? INKS : FUR));
    // 垂らした前脚
    S.chain([[1, 7, 24], [-2, 11, 19], [-2, 11.5, 12]], 4, 3.2, FUR, coat);
    S.ell(-2, 12.4, 10.5, 3.8, 3.8, 2.8, PALE);
    const hx = -18, hz = 31 + yawn * 2.4;
    for (const s of [-1, 1]) {
      S.ell(hx + s * 9.6, 2, hz + 9, 4.6, 3, 4.8, FUR, (x, y, z) => (y > 3.4 && Math.hypot(x - hx - s * 9.6, z - hz - 9) < 2.6 ? INKS : FUR));
    }
    S.ell(hx, 4, hz, 13, 10, 11, FUR, (x, y, z) => {
      const u = x - hx, v = z - hz;
      if (y > 6 && v > 5 && (Math.abs(Math.abs(u) - 2.6) < 0.8 || (Math.abs(u) < 0.6 && v > 7))) return INKS;
      if (Math.abs(u) > 8.5 && (Math.abs(v + 1) < 0.8 || Math.abs(v + 4.5) < 0.8)) return INKS;
      return FUR;
    });
    S.ell(hx, 12.2, hz - 4.6, 6.8, 3.6, 4.2 + yawn * 2.4, PALE, (x, y, z) => {
      if (yawn > 0) {
        const d = Math.hypot((x - hx) / (2.4 + yawn * 2), (z - hz + 6.4 + yawn * 1.4) / (0.8 + yawn * 2.8));
        if (d < 1) return z < hz - 7.4 - yawn * 2 ? TONGUE : MOUTH;
      }
      return PALE;
    });
    for (const s of [-1, 1]) {
      if (yawn > 0.3 || (t >= 42 && t < 45)) S.stamp(hx + s * 5.6, 14.6, hz + 1, ["k...k", ".kkk."], { k: "#251728" }, 0, 7);
      else S.stamp(hx + s * 5.6, 14.6, hz + 1, [".kkk.", "kwkyk", "kykyk", "kyoyk", ".kkk."], { k: "#251728", y: "#e8b428", o: "#c4861c", w: "#ffffff" }, 0, 7);
      S.line([[hx + s * 5, 15.5, hz - 4], [hx + s * 13, 14, hz - 3]], "#fffaf0", 0);
      S.line([[hx + s * 5, 15.5, hz - 6], [hx + s * 12, 14, hz - 8]], "#fffaf0", 0);
      if (yawn > 0.6) S.stamp(hx + s * 2.6, 16, hz - 5, ["w", "w"], { w: "#ffffff" }, 0, 5);
    }
    S.stamp(hx, 16.4, hz - 2.4, ["ppppp", ".ppp."], { p: "#d46c74" }, 0, 5);
    if (!yawn) S.stamp(hx, 16, hz - 5.6, ["..k..", "kk.kk"], { k: "#3a2420" }, 0, 5);
    S.chain([[-9, 8, 24], [-18, 13, 20.5]], 4.2, 3.4, FUR);
    S.ell(-19, 13.6, 20, 4.6, 4, 3, PALE);
    if (yawn > 0.6) { const p = S.proj(-4, -2, 52); S.dot(p[0], p[1], "#8ca8e0"); S.dot(p[0] + 1, p[1] - 1, "#8ca8e0"); S.spark(p[0] + 4, p[1] - 4, 1, "#8ca8e0", "#c8dcff"); }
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
return clouded_leopard_iso;
},
function(){
const weapon_wheel_iso = (() => {
  // 武器の円形選択盤　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.36, OY = 46.72, K = 0.64;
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

  const BASE = ramp("#465088", 0.45), BASED = ramp("#323a68", 0.4), HOT = ramp("#ffc830", 0.45), HOTD = ramp("#e89c14", 0.4), GOLD = ramp("#eeb42c", 0.5), STEEL = ramp("#c4cede", 0.45), WOOD = ramp("#c47c38", 0.5), ORB = ramp("#8c54e8", 0.5), BOMB = ramp("#46415c", 0.6), RED = ramp("#ff6c60", 0.4), GEM = ramp("#2a86cc", 0.45);
  // 画面の上・右・下・左の順
  const ANG = [-3 * Math.PI / 4, -Math.PI / 4, Math.PI / 4, 3 * Math.PI / 4];

  function build(t, S) {
    const sel = Math.floor(t / 12) % 4, u = t % 12;
    const pop = u < 1 ? 1 : u < 2 ? 3 : u < 10 ? 2 : 1;
    S.cyl(0, 0, 0, 5, 33, 33, BASED, (x, y, z, nx, ny, nz) => (nz > 0.5 || Math.abs(z - 2.5) > 1 ? BASED : GOLD));
    for (let i = 0; i < 4; i++) {
      const a = ANG[i], on = i === sel;
      const ox = on ? Math.cos(a) * pop * 1.7 : 0, oy = on ? Math.sin(a) * pop * 1.7 : 0, oz = on ? pop * 2.4 : 0;
      const pts = [[ox + Math.cos(a) * 2, oy + Math.sin(a) * 2]];
      for (let k = 0; k <= 6; k++) { const b = a - 0.76 + k * 1.52 / 6; pts.push([ox + Math.cos(b) * 32, oy + Math.sin(b) * 32]); }
      const C = on ? HOT : BASE, D = on ? HOTD : BASED;
      S.vpr(3, 9 + oz, pts, C, (x, y, z, nx, ny, nz) => {
        const r = Math.hypot(x - ox, y - oy);
        if (nz < 0.5) return r > 30 ? GOLD : D;
        return r > 29 ? GOLD : r > 27.6 ? D : C;
      });
      const X = ox + Math.cos(a) * 21.5, Y = oy + Math.sin(a) * 21.5, Z = 9 + oz;
      // 画面の右方向(e)と奥方向(f)を基準に小道具を組む
      const at = (e, f, h) => [X + (e - f) * 0.74, Y + (-e - f) * 0.74, Z + h * 1.15];
      const bar = (p, q, r0, r1, m) => S.chain([at(...p), at(...q)], r0, r1, m);
      if (i === 0) {
        bar([-2, -2, 2], [8, 7, 2], 2.4, 1.1, STEEL);
        S.line([at(-1, -1, 4.6), at(7, 6, 3.8)], "#ffffff", 0);
        bar([-6, 1, 2.4], [1, -6, 2.4], 1.4, 1.4, GOLD);
        bar([-3, -3, 2], [-7, -7, 2], 1.3, 1.3, WOOD);
        S.ell(...at(-7.6, -7.6, 2), 1.8, 1.8, 1.8, GOLD);
      } else if (i === 1) {
        S.chain([at(-3, 9, 2), at(3, 6, 3), at(5.5, 0, 3.4), at(3, -6, 3), at(-3, -9, 2)], 1.5, 1.5, WOOD);
        S.line([at(-3, 9, 2.4), at(-3, -9, 2.4)], "#f4f8ff", 1);
        bar([-8, 0, 3.8], [8, 0, 3.8], 1, 1, STEEL);
        S.ell(...at(9, 0, 3.8), 2, 2, 1.6, STEEL);
        for (const f of [-1.8, 1.8]) S.ell(...at(-7.6, f, 3.8), 1.6, 1.6, 1.2, RED);
      } else if (i === 2) {
        bar([-9, -3, 2], [2, 1, 3], 1.5, 1.5, WOOD);
        S.chain([at(1, -2, 3), at(3, -3, 5), at(8, 0, 6), at(8, 4, 5)], 1.2, 1.2, GOLD);
        S.ell(...at(4, 1.6, 5.4), 5, 5, 5, ORB);
        const p = S.proj(...at(3, 1.6, 9)); S.dot(p[0], p[1], "#ffffff"); S.dot(p[0] - 1, p[1] + 1, "#f4e8ff");
      } else {
        S.ell(...at(-1, -1, 6), 6.4, 6.4, 6.4, BOMB);
        S.ell(...at(2.6, 0, 11.6), 2.4, 2.4, 2, STEEL);
        S.line([at(3, 0, 13), at(5, 0, 16), at(8, 0, 15)], "#e4a458", 1);
        const p = S.proj(...at(8.4, 0, 15)); S.spark(p[0], p[1], t % 4 < 2 ? 2 : 1, "#ff8c18", "#fff6a0");
        const q = S.proj(...at(-4, -1, 10.5)); S.dot(q[0], q[1], "#ffffff"); S.dot(q[0] + 1, q[1], "#c8c4e0");
      }
      if (on && u > 1) { const p = S.proj(ox + Math.cos(a + 0.5) * 29, oy + Math.sin(a + 0.5) * 29, 15 + oz); S.spark(p[0], p[1], u % 4 < 2 ? 2 : 1, "#fff09a"); }
    }
    S.cyl(0, 0, 9, 14, 8.6, 7.4, GOLD);
    S.ell(0, 0, 14, 5, 5, 3.4, GEM);
    const g = S.proj(-1, 1, 18); S.dot(g[0], g[1], "#ffffff"); S.dot(g[0] + 1, g[1], "#cdefff");
    const a = ANG[sel];
    S.vpr(12, 15.6, [[Math.cos(a) * 13, Math.sin(a) * 13], [Math.cos(a + 0.5) * 7, Math.sin(a + 0.5) * 7], [Math.cos(a - 0.5) * 7, Math.sin(a - 0.5) * 7]].reverse(), ramp("#fff6ae", 0.3));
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
return weapon_wheel_iso;
},
function(){
const ornate_scabbard_iso = (() => {
  // 宝石を散らした剣の鞘　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], dots = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const one = c => (Array.isArray(c) ? c[2] : c);
  const S = {
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい（局所zが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const ang = Math.acos(Math.max(-1, Math.min(1, d[2] / l)));
      let M = Math.hypot(d[0], d[1]) < 1e-6 ? (d[2] < 0 ? Rx(Math.PI) : [1, 0, 0, 0, 1, 0, 0, 0, 1]) : Rax(-d[1], d[0], 0, ang);
      let t = a;
      const om = curM, ot = curT;
      if (om) {
        t = [om[0] * a[0] + om[1] * a[1] + om[2] * a[2] + ot[0], om[3] * a[0] + om[4] * a[1] + om[5] * a[2] + ot[1], om[6] * a[0] + om[7] * a[1] + om[8] * a[2] + ot[2]];
        M = mul(om, M);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    world(x, y, z) {
      if (!curM) return [x, y, z];
      const m = curM, t = curT;
      return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
    },
    dot(x, y, z, c, ox, oy) { // 奥行き判定つきの1点
      const w = S.world(x, y, z);
      dots.push([Math.round(OX + K * (w[0] - w[1])) + (ox || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (oy || 0), w[0] + w[1] + w[2], one(c)]);
    },
    on(x, y, z, c, ox, oy) { S.dot(x + 1.2, y + 1.2, z + 1.2, c, ox, oy); }, // 表面の模様用（画面位置は同じで少し手前）
    line(a, b, c) { // 奥行き判定つきの細い線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.6));
      for (let k = 0; k <= n; k++) S.dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n, c);
    },
    pix(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, one(c), one(c)]); },
    glint(x, y, z, r, c1, c2) { const q = S.proj(x, y, z); S.spark(q[0], q[1], r, c1, c2); },
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, one(c1 || WHITE), one(c2 || c1 || WHITE)]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function render(t) {
    prims = []; sparks = []; dots = []; curM = null; curT = null; tNow = t;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[2]) px[i] = q[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 65;
  K = 1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = p => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  const tone = (...h) => h.map(c => flat(c)[0]); // 色を直接指定する5段階

const blue = tone("#111a42", "#17245a", "#1f3478", "#27428f", "#3154a8"), gold = tone("#6e3a12", "#a8621a", "#dc9a26", "#f0b432", "#ffd860"), goldHi = tone("#a8621a", "#dc9a26", "#ffcb3d", "#ffdf66", "#fff09a"), dark = flat("#17204e");
const gem = ramp("#cc2b34"), gemLit = ramp("#ff6a58", 0.4), tas = ramp("#cc2b34"), tas2 = ramp("#931a30"), cord = ramp("#f5841f");
const white = flat("#ffffff"), pink = flat("#ffb0bc"), pale = flat("#fff09a");
function build(f, S) {
  const a = 0.74, c = Math.cos(a), s = Math.sin(a), CZ = 27;
  const W = (x, y, z) => [x, y * c + z * s, CZ - y * s + z * c];
  S.xf(Rx(-a), [0, 0, 0], [0, 0, CZ]);
  // 鞘の本体（唐草は上面に走る）
  S.box(0, 0, 0, 6.5, 27, 3, blue, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) {
      const w = 4 * Math.sin(y * 0.42);
      if (Math.abs(x - w) < 0.6) return goldHi;
      if (Math.abs(x + w) < 0.8 && Math.abs(Math.cos(y * 0.42)) < 0.3) return gold;
      if (Math.abs(x) > 5.9) return gold;
    }
    return blue;
  });
  S.ell(0, 27, 0, 5, 5, 3, gold);
  // 金具
  S.box(0, -25.5, 0, 7.8, 3, 4, gold);
  S.box(0, -5, 0, 7.4, 1.6, 3.7, gold);
  S.box(0, 23, 0, 7.4, 3.6, 3.7, gold);
  S.box(0, -28.2, 0.4, 4.5, 1, 2.4, dark);
  const lit = Math.floor(f / 12) % 4;
  [-18, -11, 4, 13].forEach((y, k) => {
    S.ell(0, y, 3, 3.8, 3.8, 1.2, gold);
    S.ell(0, y, 3.6, 2.7, 2.7, 2.4, k === lit ? gemLit : gem);
    S.dot(-0.8, y - 0.8, 6.4, k === lit ? white : pink);
  });
  S.xf(null);
  const gy = [-18, -11, 4, 13][lit], g = W(0, gy, 6);
  S.glint(g[0] - 1, g[1], g[2], f % 12 > 2 && f % 12 < 9 ? 3 : 2, white, pale);
  // 下げ緒と房
  const sw = Math.sin(f / N * TAU) * 2.5, k = W(7.5, -5, 0);
  S.chain([k, [k[0] + 6, k[1] + 1, k[2] - 1], [k[0] + 9 + sw * 0.5, k[1] + 2, k[2] - 11]], 1.3, 1.3, cord);
  S.chain([k, [k[0] + 2 + sw * 0.3, k[1] + 3, k[2] - 10]], 1.2, 1.2, cord);
  S.ell(k[0], k[1], k[2], 2.6, 2.6, 2.6, gem);
  const tx = k[0] + 9 + sw * 0.5, ty = k[1] + 2, tz = k[2] - 13;
  S.cyl(tx + sw * 0.6, ty, tz - 12, tz, 4.6, 2, tas, (x, y) => (Math.floor(Math.atan2(y - ty, x - tx) * 4) & 1) ? tas2 : tas);
  S.ell(tx, ty, tz, 2.8, 2.8, 2.6, gold);
}

  const cache = []; // 描いたコマは使い回す
  return function(frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return ornate_scabbard_iso;
},
function(){
const emergency_stop_iso = (() => {
  // 赤い非常停止ボタン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], dots = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const one = c => (Array.isArray(c) ? c[2] : c);
  const S = {
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい（局所zが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const ang = Math.acos(Math.max(-1, Math.min(1, d[2] / l)));
      let M = Math.hypot(d[0], d[1]) < 1e-6 ? (d[2] < 0 ? Rx(Math.PI) : [1, 0, 0, 0, 1, 0, 0, 0, 1]) : Rax(-d[1], d[0], 0, ang);
      let t = a;
      const om = curM, ot = curT;
      if (om) {
        t = [om[0] * a[0] + om[1] * a[1] + om[2] * a[2] + ot[0], om[3] * a[0] + om[4] * a[1] + om[5] * a[2] + ot[1], om[6] * a[0] + om[7] * a[1] + om[8] * a[2] + ot[2]];
        M = mul(om, M);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    world(x, y, z) {
      if (!curM) return [x, y, z];
      const m = curM, t = curT;
      return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
    },
    dot(x, y, z, c, ox, oy) { // 奥行き判定つきの1点
      const w = S.world(x, y, z);
      dots.push([Math.round(OX + K * (w[0] - w[1])) + (ox || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (oy || 0), w[0] + w[1] + w[2], one(c)]);
    },
    on(x, y, z, c, ox, oy) { S.dot(x + 1.2, y + 1.2, z + 1.2, c, ox, oy); }, // 表面の模様用（画面位置は同じで少し手前）
    line(a, b, c) { // 奥行き判定つきの細い線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.6));
      for (let k = 0; k <= n; k++) S.dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n, c);
    },
    pix(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, one(c), one(c)]); },
    glint(x, y, z, r, c1, c2) { const q = S.proj(x, y, z); S.spark(q[0], q[1], r, c1, c2); },
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, one(c1 || WHITE), one(c2 || c1 || WHITE)]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function render(t) {
    prims = []; sparks = []; dots = []; curM = null; curT = null; tNow = t;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[2]) px[i] = q[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 54;
  K = 1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = p => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  const tone = (...h) => h.map(c => flat(c)[0]); // 色を直接指定する5段階

const yel = ramp("#ffcb3d", 0.5), hazard = ramp("#2e3146"), steel = ramp("#868ea8"), steelD = ramp("#565c76");
const red = ramp("#cc2b34"), redHi = ramp("#ee4a3e", 0.45), redDim = ramp("#931a30"), cream = flat("#fff4d8");
const lineR = flat("#ee4a3e"), lineD = flat("#cc2b34"), starC = flat("#ffcb3d"), white = flat("#ffffff");
function build(f, S) {
  let dy = 0;
  if (f >= 8 && f < 12) dy = 7 * ease(span(f, 7, 11));
  else if (f >= 12 && f < 34) dy = 7;
  else if (f === 34) dy = 3;
  else if (f === 35) dy = -2;
  else if (f === 36) dy = -3;
  else if (f === 37) dy = -2;
  else if (f === 38) dy = 1;
  const held = f >= 11 && f < 34;
  S.box(0, 0, 7, 17, 17, 7, yel, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) {
      const u = nx > 0.5 ? y : x;
      if (z > 3 && z < 10) return mod(u + z, 8) < 4 ? hazard : yel;
    } else if (Math.abs(Math.abs(x) - 13.5) < 1.8 && Math.abs(Math.abs(y) - 13.5) < 1.8) return steel;
    return yel;
  });
  S.cyl(0, 0, 14, 17, 14, 14, steelD);
  const glow = held && f % 6 < 3;
  const ringM = held ? (glow ? redHi : red) : redDim;
  S.cyl(0, 0, 17, 18.2, 12.5, 12.5, steel, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 9 ? ringM : steel));
  S.cyl(0, 0, 18, 29 - dy, 6, 6, steel);
  const cz = 31 - dy;
  S.cyl(0, 0, cz - 4, cz, 11.5, 14.5, redDim);
  const turn = f >= 24 && f < 34 ? ease(span(f, 24, 33)) * Math.PI : 0;
  S.ell(0, 0, cz, 14.5, 14.5, 9.5, red, (x, y, z) => {
    if (z < cz - 0.2) return null;
    const rr = Math.hypot(x, y);
    if (rr > 7.2 && rr < 10) {
      const a = mod(Math.atan2(y, x) - turn - 0.3, Math.PI);
      if (a < 2) return cream;
    }
    if (rr > 5 && rr < 12.5) {
      const a = mod(Math.atan2(y, x) - turn - 2.3, Math.PI);
      if (a < 0.55 && Math.abs(rr - 8.6) < 3.8 - a * 7) return cream;
    }
    return red;
  });
  S.dot(-9, -5, cz + 7.6, white); S.dot(-8, -6, cz + 7.6, white); S.dot(-9, -6, cz + 7.6, white);
  if (held) {
    const r = f % 6 < 3 ? 0 : 2;
    for (const [x, y, ux, uy] of [[16, 36, -1, 0], [64, 36, 1, 0], [19, 25, -1, -1], [61, 25, 1, -1]]) {
      for (let k = 0; k < 4; k++) {
        const qx = x + ux * (k + r - 1), qy = y + uy * (k + r - 1);
        S.pix(qx, qy, lineR); S.pix(qx, qy + 1, lineD);
      }
    }
  }
  if (f >= 35 && f < 42) {
    const r = f - 34;
    for (const [x, y, ux] of [[20, 18, -1], [60, 18, 1]]) S.spark(x + ux * (r >> 1), y - (r >> 1), r < 4 ? 3 : 2, starC);
  }
}

  const cache = []; // 描いたコマは使い回す
  return function(frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return emergency_stop_iso;
},
function(){
const snowy_bus_stop_iso = (() => {
  // 雪夜の待合小屋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], dots = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const one = c => (Array.isArray(c) ? c[2] : c);
  const S = {
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい（局所zが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const ang = Math.acos(Math.max(-1, Math.min(1, d[2] / l)));
      let M = Math.hypot(d[0], d[1]) < 1e-6 ? (d[2] < 0 ? Rx(Math.PI) : [1, 0, 0, 0, 1, 0, 0, 0, 1]) : Rax(-d[1], d[0], 0, ang);
      let t = a;
      const om = curM, ot = curT;
      if (om) {
        t = [om[0] * a[0] + om[1] * a[1] + om[2] * a[2] + ot[0], om[3] * a[0] + om[4] * a[1] + om[5] * a[2] + ot[1], om[6] * a[0] + om[7] * a[1] + om[8] * a[2] + ot[2]];
        M = mul(om, M);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    world(x, y, z) {
      if (!curM) return [x, y, z];
      const m = curM, t = curT;
      return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
    },
    dot(x, y, z, c, ox, oy) { // 奥行き判定つきの1点
      const w = S.world(x, y, z);
      dots.push([Math.round(OX + K * (w[0] - w[1])) + (ox || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (oy || 0), w[0] + w[1] + w[2], one(c)]);
    },
    on(x, y, z, c, ox, oy) { S.dot(x + 1.2, y + 1.2, z + 1.2, c, ox, oy); }, // 表面の模様用（画面位置は同じで少し手前）
    line(a, b, c) { // 奥行き判定つきの細い線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.6));
      for (let k = 0; k <= n; k++) S.dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n, c);
    },
    pix(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, one(c), one(c)]); },
    glint(x, y, z, r, c1, c2) { const q = S.proj(x, y, z); S.spark(q[0], q[1], r, c1, c2); },
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, one(c1 || WHITE), one(c2 || c1 || WHITE)]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function render(t) {
    prims = []; sparks = []; dots = []; curM = null; curT = null; tNow = t;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[2]) px[i] = q[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 54;
  K = 1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = p => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  const tone = (...h) => h.map(c => flat(c)[0]); // 色を直接指定する5段階

const snow = ramp("#dfe6f4", 0.45), snowS = ramp("#b8c4e0", 0.5), soil = ramp("#3a4470"), road = ramp("#565c76");
const wood = ramp("#8e5028"), woodD = ramp("#663420"), woodL = ramp("#b87438"), iron = ramp("#565c76"), roofM = ramp("#931a30");
const lamp = flat("#ffcb3d"), lampHi = flat("#fff09a"), white = flat("#ffffff"), ice = flat("#9ed4ff"), blu = flat("#4f9aea");
const car = ramp("#2f62c4"), glass = ramp("#17204e");
function build(f, S) {
  const t = f / N;
  S.box(0, 0, 3, 17, 17, 3, soil, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return x > 6.5 ? road : snow;
    return z > 3.6 ? (x > 6.5 ? road : snow) : soil;
  });
  // 遠くから近づく車
  const cy = -24 + 48 * t, inside = (x, y) => Math.abs(y) < 17.5;
  const cut = m => (x, y) => (inside(x, y) ? m : null);
  S.box(12, cy, 8.6, 3.6, 5.5, 2.4, car, cut(car));
  S.box(12, cy - 1, 12.4, 3.2, 3, 1.6, car, (x, y, z, nx, ny, nz) => (!inside(x, y) ? null : nz > 0.5 ? snow : glass));
  if (cy + 6 < 17 && cy + 5 > -17) {
    for (const sx of [9.8, 14.2]) S.ell(sx, cy + 5.5, 8.6, 1.5, 1.2, 1.5, [lamp, lamp, lampHi, lampHi, white].map(c => c[0]));
    for (let k = 1; k < 7; k++) {
      const by = cy + 6 + k * 1.6;
      if (by < 16.5) { S.dot(12 - k * 0.5, by, 6.2, lamp); S.dot(12 + k * 0.5, by, 6.2, lampHi); }
    }
  }
  // 待合所：奥の壁と左の壁、手前は開いている
  const plank = (u, m) => (mod(u, 5) < 1 ? woodD : m);
  S.box(-5, -12, 18, 10, 1.5, 12, wood, x => plank(x, wood));
  S.box(-14, -5, 18, 1.5, 8.5, 12, wood, (x, y) => plank(y, wood));
  S.box(-14, 3, 18, 1.6, 1.6, 12, woodL);
  S.box(4, 3, 18, 1.6, 1.6, 12, woodL);
  S.box(4, -12, 18, 1.6, 1.6, 12, woodL);
  S.box(-7, -7.5, 12, 8, 3, 1.2, woodL);
  S.box(-13, -7.5, 9, 1, 2, 3, woodD);
  S.box(-1, -7.5, 9, 1, 2, 3, woodD);
  const th = 0.8 * Math.sin(t * TAU - 1.2);
  S.box(-5, -4.5, 31.4, 12.5, 11.5, 1.4, roofM);
  S.box(-5, -4.5, 34 + th * 0.5, 11.5, 10.5, 1.6 + th * 0.5, snow);
  S.ell(-10, -7, 35.5 + th, 6, 6, 3.6, snow);
  S.ell(-1, -3, 35.5 + th, 7, 7, 4, snow);
  for (let x = -14; x <= 6; x += 5) S.ell(x, 6.6, 32.4, 2.6, 1.8, 1.8, snow);
  // 一本の灯り
  S.cyl(1, 13, 6, 30, 1.3, 1.1, iron);
  S.ell(1, 13, 6.5, 3.5, 3.5, 2, snowS);
  S.box(1, 13, 32.5, 2.8, 2.8, 3, [lamp[0], lamp[0], lamp[0], lampHi[0], white[0]]);
  S.cyl(1, 13, 35.5, 39, 4.8, 0.5, iron);
  S.ell(1, 13, 38.4, 2.2, 2.2, 1.6, snow);
  const fl = f % 16 < 8 ? 0 : 1, q = S.proj(1, 13, 32);
  for (const [a, b] of [[-7 - fl, 0], [7 + fl, 0], [-6, 5], [6, 5], [0, 8 + fl]]) S.pix(q[0] + a, q[1] + b, lamp);
  for (let k = -8; k <= 8; k++) for (let j = -8; j <= 8; j++) {
    const d = Math.hypot(k, j);
    if (d < 8 && d > 2 && mod(k + j, 3) === 0) S.dot(1 + k, 13 + j, 6.2, lampHi);
  }
  // 大粒の雪
  for (let k = 0; k < 14; k++) {
    const y = 5 + Math.round(mod(k * 17 + f * (k % 3 === 0 ? 2 : 1), 48) * 1.4);
    const x = 8 + mod(k * 23, 63) + Math.round(1.6 * Math.sin(t * TAU + k));
    S.pix(x, y, white);
    if (k % 2 === 0) { S.pix(x - 1, y, ice); S.pix(x + 1, y, ice); S.pix(x, y - 1, ice); S.pix(x, y + 1, blu); }
    else { S.pix(x + 1, y, ice); S.pix(x, y + 1, ice); }
  }
}

  const cache = []; // 描いたコマは使い回す
  return function(frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return snowy_bus_stop_iso;
},
function(){
const rolling_log_iso = (() => {
  // くるくる回る丸太足場　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], dots = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const one = c => (Array.isArray(c) ? c[2] : c);
  const S = {
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい（局所zが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const ang = Math.acos(Math.max(-1, Math.min(1, d[2] / l)));
      let M = Math.hypot(d[0], d[1]) < 1e-6 ? (d[2] < 0 ? Rx(Math.PI) : [1, 0, 0, 0, 1, 0, 0, 0, 1]) : Rax(-d[1], d[0], 0, ang);
      let t = a;
      const om = curM, ot = curT;
      if (om) {
        t = [om[0] * a[0] + om[1] * a[1] + om[2] * a[2] + ot[0], om[3] * a[0] + om[4] * a[1] + om[5] * a[2] + ot[1], om[6] * a[0] + om[7] * a[1] + om[8] * a[2] + ot[2]];
        M = mul(om, M);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    world(x, y, z) {
      if (!curM) return [x, y, z];
      const m = curM, t = curT;
      return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
    },
    dot(x, y, z, c, ox, oy) { // 奥行き判定つきの1点
      const w = S.world(x, y, z);
      dots.push([Math.round(OX + K * (w[0] - w[1])) + (ox || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (oy || 0), w[0] + w[1] + w[2], one(c)]);
    },
    on(x, y, z, c, ox, oy) { S.dot(x + 1.2, y + 1.2, z + 1.2, c, ox, oy); }, // 表面の模様用（画面位置は同じで少し手前）
    line(a, b, c) { // 奥行き判定つきの細い線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.6));
      for (let k = 0; k <= n; k++) S.dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n, c);
    },
    pix(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, one(c), one(c)]); },
    glint(x, y, z, r, c1, c2) { const q = S.proj(x, y, z); S.spark(q[0], q[1], r, c1, c2); },
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, one(c1 || WHITE), one(c2 || c1 || WHITE)]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function render(t) {
    prims = []; sparks = []; dots = []; curM = null; curT = null; tNow = t;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[2]) px[i] = q[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 50;
  K = 1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = p => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  const tone = (...h) => h.map(c => flat(c)[0]); // 色を直接指定する5段階

const water = ramp("#2f62c4"), waterL = ramp("#4f9aea", 0.5), deep = ramp("#223a86");
const bark = ramp("#8e5028"), barkD = ramp("#663420"), barkL = ramp("#b87438"), groove = ramp("#3e2018");
const woodEnd = ramp("#dea05a", 0.4), ringC = ramp("#b87438", 0.4), moss = ramp("#5fb84a");
const white = flat("#ffffff"), ice = flat("#9ed4ff"), blu = flat("#4f9aea");
function build(f, S) {
  const t = f / N, roll = t * TAU, bob = Math.sin(t * TAU * 2);
  S.box(0, 0, 3, 19, 16, 3, deep, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return z > 4.4 ? waterL : z > 2 ? water : deep;
    const d = Math.abs(y) - 9.5 - Math.sin(x * 0.55 + roll * 2) * 1.3;
    if (Math.abs(x) < 20 && d < 1 && d > -1.2) return white;
    if (Math.abs(x) < 21 && d < 2.6 && d > -3) return waterL;
    const w = mod(y * 3 + Math.floor((x + f * 0.5) / 6) * 7, 23);
    return w < 2 && mod(x + f * 0.5, 6) < 4 ? waterL : water;
  });
  const z = 15 + bob, L = 36;
  S.rod([-18, 0, z], [18, 0, z], 11.5, 11.5, bark, (x, y, lz, nx, ny, nz) => {
    const r = Math.hypot(x, y), a = Math.atan2(y, x) - roll;
    if (Math.abs(nz) > 0.9 && lz > L - 0.5) {
      if (r > 9.6) return barkD;
      for (let k = 0; k < 3; k++) {
        const d = mod(a - k * TAU / 3 + Math.PI, TAU) - Math.PI;
        if (Math.abs(d) * r < 0.8 && r > 1 && r < (k ? 6 : 9)) return groove;
      }
      if (r < 1.6) return groove;
      return (r > 3 && r < 4.3) || (r > 6.3 && r < 7.6) ? ringC : woodEnd;
    }
    const jag = Math.sin(lz * 0.55) * 0.16 + Math.sin(lz * 0.23 + 2) * 0.12;
    const u = mod((a + jag) / (TAU / 10), 1);
    const kd = mod(a - 1, TAU) - Math.PI;
    const knot = Math.hypot(kd * 11, (lz - 23) * 0.8);
    if (knot < 1.6) return groove;
    if (knot < 3.6) return barkD;
    if (lz > 5 && lz < 13 && Math.abs(mod(a - 3.6, TAU) - Math.PI) < 0.28) return moss;
    return u < 0.22 ? barkD : u < 0.42 ? barkL : bark;
  });
  for (let k = 0; k < 12; k++) {
    const p = mod(f + k * 5, 16) / 16, side = k % 2 ? 1 : -1;
    const x = -16 + (k * 13) % 33, y = side * (11 + p * 5), h = 6 + Math.sin(p * Math.PI) * (5 + (k % 3) * 3);
    S.dot(x, y, h, ice); S.dot(x, y, h + 1, white);
    if (k % 3 === 0) { S.dot(x, y, h, blu, 1, 0); S.dot(x, y, h - 1, blu); }
  }
}

  const cache = []; // 描いたコマは使い回す
  return function(frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return rolling_log_iso;
},
function(){
const garden_gnome_iso = (() => {
  // 庭の小人の置き物　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], dots = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const one = c => (Array.isArray(c) ? c[2] : c);
  const S = {
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい（局所zが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const ang = Math.acos(Math.max(-1, Math.min(1, d[2] / l)));
      let M = Math.hypot(d[0], d[1]) < 1e-6 ? (d[2] < 0 ? Rx(Math.PI) : [1, 0, 0, 0, 1, 0, 0, 0, 1]) : Rax(-d[1], d[0], 0, ang);
      let t = a;
      const om = curM, ot = curT;
      if (om) {
        t = [om[0] * a[0] + om[1] * a[1] + om[2] * a[2] + ot[0], om[3] * a[0] + om[4] * a[1] + om[5] * a[2] + ot[1], om[6] * a[0] + om[7] * a[1] + om[8] * a[2] + ot[2]];
        M = mul(om, M);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    world(x, y, z) {
      if (!curM) return [x, y, z];
      const m = curM, t = curT;
      return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
    },
    dot(x, y, z, c, ox, oy) { // 奥行き判定つきの1点
      const w = S.world(x, y, z);
      dots.push([Math.round(OX + K * (w[0] - w[1])) + (ox || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (oy || 0), w[0] + w[1] + w[2], one(c)]);
    },
    on(x, y, z, c, ox, oy) { S.dot(x + 1.2, y + 1.2, z + 1.2, c, ox, oy); }, // 表面の模様用（画面位置は同じで少し手前）
    line(a, b, c) { // 奥行き判定つきの細い線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.6));
      for (let k = 0; k <= n; k++) S.dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n, c);
    },
    pix(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, one(c), one(c)]); },
    glint(x, y, z, r, c1, c2) { const q = S.proj(x, y, z); S.spark(q[0], q[1], r, c1, c2); },
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, one(c1 || WHITE), one(c2 || c1 || WHITE)]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function render(t) {
    prims = []; sparks = []; dots = []; curM = null; curT = null; tNow = t;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[2]) px[i] = q[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 38, OY = 62;
  K = 1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = p => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  const tone = (...h) => h.map(c => flat(c)[0]); // 色を直接指定する5段階

const stone = ramp("#868ea8"), stoneL = ramp("#b8c0d4"), boot = ramp("#8e5028"), coat = ramp("#2f62c4"), belt = ramp("#663420");
const skin = ramp("#f5b886", 0.4), beard = ramp("#e4e9f4", 0.42), beardS = ramp("#c4cce0", 0.45), hat = ramp("#cc2b34");
const nose = ramp("#e8708c", 0.4), eye = flat("#251728"), white = flat("#ffffff"), cheek = flat("#e8708c");
const gold = ramp("#dc9a26"), glowA = flat("#ffcb3d"), glowB = flat("#fff09a");
function build(f, S) {
  const t = f / N;
  const tilt = 0.24 * (ease(span(f, 6, 14)) - ease(span(f, 28, 36)));
  S.cyl(0, 0, 0, 4, 18, 17, stone, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 15 ? stoneL : stone));
  S.ell(-5.5, 6, 6, 4.5, 7, 3.4, boot);
  S.ell(5.5, 6, 6, 4.5, 7, 3.4, boot);
  S.cyl(0, 0, 6, 25, 12, 7.5, coat);
  S.cyl(0, 0, 11, 14, 11.2, 10.4, belt, (x, y) => (y > 6 && Math.abs(x) < 3 ? gold : belt));
  S.rod([-8, 0, 23], [-12.5, 4, 14], 3.4, 3, coat);
  S.ell(-13, 4.5, 13, 3, 3, 3, skin);
  S.xf(Ry(tilt), [0, 0, 24]);
  S.ell(0, 0, 31, 9, 8.5, 8, skin);
  S.cyl(0, 4.5, 14, 26, 1, 8, beard, (x, y, z) => (mod(x * 2 + z * 0.5, 7) < 1.2 ? beardS : beard));
  S.ell(0, 4.5, 26, 8.5, 5.5, 4, beard);
  S.ell(-3.2, 8.4, 28.4, 3.8, 2.4, 2, beard);
  S.ell(3.2, 8.4, 28.4, 3.8, 2.4, 2, beard);
  S.ell(0, 9.6, 31, 2.6, 2.4, 2.4, nose);
  const blink = f === 40 || f === 41;
  for (const sx of [-4.5, 3.5]) {
    if (blink) { for (let k = 0; k < 3; k++) S.on(sx + k - 0.5, 8, 33, eye); }
    else {
      for (let j = 0; j < 3; j++) { S.on(sx, 8, 32 + j, eye); S.on(sx + 1, 8, 32 + j, eye); }
      S.on(sx, 8, 34, white);
    }
  }
  S.cyl(0, -3, 36.5, 39, 10.5, 10, hat);
  S.cyl(0, -3, 38.5, 47, 8, 4.6, hat);
  S.rod([0, -3, 46], [4, -4, 53], 4.6, 2.2, hat);
  S.ell(4.2, -4, 53.5, 2.4, 2.4, 2.4, hat);
  S.xf(null);
  // ランプ
  const glow = 0.5 + 0.5 * Math.sin(t * TAU * 3);
  S.rod([8, 0, 23], [15, 4, 21], 3.4, 3, coat);
  S.ell(15.5, 4.5, 21, 3, 3, 3, skin);
  S.line([16, 5, 20], [17, 6, 17], eye);
  const m = glow > 0.6 ? [glowA[0], glowA[0], glowB[0], white[0], white[0]] : glow > 0.25 ? [glowA[0], glowA[0], glowB[0], glowB[0], white[0]] : gold.map((c, i) => (i < 2 ? c : glowA[0]));
  S.cyl(17, 6, 15.5, 17, 5.4, 4, gold);
  S.box(17, 6, 11, 3.5, 3.5, 4.5, m, (x, y) => (Math.abs(x - 17) > 2.7 && Math.abs(y - 6) > 2.7 ? gold : m));
  S.box(17, 6, 5.6, 4.4, 4.4, 1.2, gold);
  if (glow > 0.55) {
    const q = S.proj(17, 6, 11);
    for (const [x, y] of [[10, 0], [-9, 2], [9, -8], [8, 9], [-7, 10]]) S.pix(q[0] + x, q[1] + y, glowA);
    S.glint(19, 2, 20, 2, glowB, glowA);
  }
  if (f >= 16 && f < 28) S.spark(17, 15 + ((f >> 2) & 1), f % 4 < 2 ? 3 : 2, glowA);
}

  const cache = []; // 描いたコマは使い回す
  return function(frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return garden_gnome_iso;
}
]);
