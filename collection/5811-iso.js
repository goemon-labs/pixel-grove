window.pixelBatch("5811-iso",[
function(){
const midwife_iso = (() => {
  // 赤子を抱く助産師　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37.98, OY = 62.28, K = 0.81;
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

  const ROSE = ramp("#f2a8b8", 0.45), ROSED = ramp("#d8849a", 0.45), SKIN = ramp("#f8c8a0", 0.35), BSKIN = ramp("#ffcab0", 0.3), HAIR = ramp("#6c3e2e", 0.55), CLOTH = ramp("#eef3fc", 0.3), FOLD = ramp("#aab4d0", 0.3), WHITE = ramp("#ffffff", 0.2);

  function build(t, S, ph) {
    const rock = 2.4 * Math.sin(ph * 2), tilt = Math.sin(ph * 2);
    const turn = Rz(-0.55);
    S.xf(turn);
    S.cyl(0, -1, 0, 26, 17, 9, ROSE, (x, y, z) => (z < 2.5 ? ROSED : (Math.abs(x) < 0.8 || Math.abs(Math.abs(x) - 8) < 0.7) && z < 13 && y > 0 ? ROSED : ROSE));
    for (const s of [-1, 1]) S.ell(s * 8, 14, 2, 4.5, 6, 2.6, HAIR);
    S.ell(0, -1, 27, 10.5, 8, 9, ROSE, (x, y, z) => (y > 4 && z > 30 && Math.abs(x) < (z - 29) * 0.7 ? CLOTH : ROSE));
    const hx = rock * 0.35;
    S.ell(hx, 0, 46, 13, 11.5, 12, HAIR);
    S.ell(hx, -3, 60, 6.5, 6.5, 5, HAIR);
    S.ell(hx, 3.5, 44.5, 11, 10, 10.5, SKIN, (x, y, z) => (z > 50.5 - Math.abs(x - hx - 2) * 0.35 || (Math.abs(x - hx) > 9.6 && z > 42) ? HAIR : SKIN));
    S.ell(hx, -1.5, 55, 5.5, 3, 1.6, ROSE);
    for (const s of [-1, 1]) {
      S.stamp(hx + s * 4.6, 13.2, 45.5, [".kkk.", "k...k"], { k: "#251728" }, 0, 7);
      S.stamp(hx + s * 6.8, 12.4, 42, ["ppp"], { p: "#ff9c96" }, 0, 6);
    }
    S.stamp(hx, 13.8, 40.5, ["r.r", ".r."], { r: "#a8404a" }, 0, 6);
    const bx = rock, bz = 24 + Math.abs(tilt);
    for (const s of [-1, 1]) S.chain([[s * 10, 0, 31], [s * 15, 7, 24 - s * tilt]], 4.6, 4, ROSE);
    S.ell(bx + 2, 11, bz - tilt, 14, 6.5, 6, CLOTH, (x, y, z) => (Math.abs(z - bz + tilt - (x - bx) * 0.3) < 0.7 || Math.abs(z - bz + tilt + (x - bx - 8) * 0.5 + 2) < 0.7 ? FOLD : CLOTH));
    S.ell(bx + 14, 11, bz - 2, 5, 4, 4, CLOTH);
    S.ell(bx - 10, 12, bz + 3 + tilt, 7.4, 7, 7.2, CLOTH);
    S.ell(bx - 9.5, 15, bz + 3.5 + tilt, 5.2, 5, 5.2, BSKIN);
    const fz = bz + 3.5 + tilt;
    for (const s of [-1, 1]) S.stamp(bx - 9.5 + s * 2.3, 20, fz + 0.5, ["kk"], { k: "#251728" }, 0, 5);
    S.stamp(bx - 9.5, 20.2, fz - 2, ["m"], { m: "#b8485a" }, 0, 5);
    const wave = [0, 1, 2, 3, 2, 1][Math.floor(t / 4) % 6];
    S.chain([[bx - 1, 16, bz + 2], [bx + wave * 0.5, 19, bz + 6 + wave * 1.3]], 1.7, 2, BSKIN);
    S.chain([[-15, 7, 24 + tilt], [bx - 7, 17, bz - 4]], 4, 3.2, ROSE);
    S.chain([[15, 7, 24 - tilt], [bx + 8, 17, bz - 3 - tilt]], 4, 3.2, ROSE);
    S.ell(bx - 4.5, 18, bz - 4, 3.6, 3.2, 2.8, SKIN);
    S.ell(bx + 5.5, 18, bz - 3 - tilt, 3.6, 3.2, 2.8, SKIN);
    S.xf(null);
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const p = S.proj(...[[-20, 8, 0], [14, -18, 0], [22, -8, 0]][k].slice(0, 2), 26 + q * 26);
      const x = p[0] + Math.round(2 * Math.sin(q * 7)), y = p[1];
      [".h.h.", "hwhhh", "hhhhh", ".hhh.", "..h.."].forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] !== ".") S.dot(x - 2 + i, y - 2 + j, row[i] === "w" ? "#ffd8e0" : "#ff7c9c"); });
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
return midwife_iso;
},
function(){
const toyama_medicine_box_iso = (() => {
  // 置き薬の柳行李　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37.24, OY = 60.01, K = 0.69;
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

  const CANE = ramp("#d9a851", 0.5), CANEM = ramp("#bb8438", 0.5), CANED = ramp("#946029", 0.45), RIM = ramp("#efca78", 0.45), STRAP = ramp("#7c54a0", 0.5), GOLD = ramp("#e8a818", 0.45), IN = ramp("#6e431c", 0.4);
  const PAPER = [ramp("#dc3a40", 0.4), ramp("#2e86c8", 0.4), ramp("#f0ac18", 0.4), ramp("#3ca458", 0.4), ramp("#f4efe0", 0.3)], CREAM = ramp("#fff6e0", 0.2);

  // 藤の網代模様
  const weave = (x, y, z, nx) => {
    const u = Math.abs(nx) > 0.5 ? y : x;
    const a = Math.floor((u + 60) / 3.4), b = Math.floor((z + 1) / 2.6);
    if ((z + 1) % 2.6 < 0.8) return CANED;
    return (a + b) % 2 ? CANE : CANEM;
  };

  function build(t, S, ph) {
    const u = (t + 18) % 48;
    const lift = u < 8 ? 0 : u < 14 ? (u - 8) * 2 : u < 36 ? 12 : u < 42 ? (42 - u) * 2 : 0;
    const tier = (z0, z1) => {
      S.box(-21, 21, -15, 15, z0, z1 - 2.5, CANE, weave);
      S.box(-22, 22, -16, 16, z1 - 2.5, z1, RIM, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x) < 19.5 && Math.abs(y) < 13.5 ? IN : RIM));
    };
    tier(0, 13);
    tier(13, 26);
    for (const z of [0, 13]) S.box(-4, 4, 15, 16.6, z, z + 11, STRAP);
    S.box(-6, 6, 15.4, 18, 9.5, 15, GOLD);
    if (lift > 1) {
      [[-15, -6, 0, 0], [-5, -8, 3, 1], [6, -6, 0, 2], [15, -7, 2, 3], [-11, 5, 1, 3], [1, 6, 2, 4], [12, 5, 0, 1]].forEach(([x, y, dz, c]) => {
        const top = 24 + lift * 0.85 + dz - 2;
        S.box(x - 4.4, x + 4.4, y - 3, y + 3, 20, top, PAPER[c], (lx, ly, lz, nx, ny) => (ny > 0.5 && Math.abs(lx - x) < 2.4 && lz > top - 7 && lz < top - 2 ? (Math.abs(lx - x) < 0.8 || Math.abs(lz - top + 4.5) < 0.7 ? (c === 4 ? PAPER[0] : PAPER[c]) : (c === 4 ? CREAM : CREAM)) : PAPER[c]));
      });
    }
    // ふた（後ろを軸に開く）
    const a = lift / 12;
    S.at(0, -a * 8, 26 + lift * 1.6);
    S.box(-21, 21, -15, 15, 0, 7, CANE, weave);
    S.box(-22.5, 22.5, -16.5, 16.5, 7, 10, RIM, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x) < 20 && Math.abs(y) < 14 ? weave(x, y, y, 0) : RIM));
    S.box(-4, 4, -16.8, 17, 10, 11.4, STRAP);
    S.box(-4, 4, 15, 17, 0, 10, STRAP);
    S.xf(null);
    const q = (t % 16) / 16, bh = Math.sin(q * Math.PI) * 11, sq = q < 0.1 || q > 0.9 ? 1.2 : 0;
    const bz = 7 + bh - sq * 0.5;
    S.ell(27, 9, bz, 7.5 + sq, 7.5 + sq, 7.5 - sq, PAPER[4], (x, y, z) => {
      const k = Math.floor((Math.atan2(y - 9, x - 27) + ph + 7) / (Math.PI / 4)) % 4;
      return z > bz + 6 ? GOLD : [PAPER[0], PAPER[4], PAPER[1], PAPER[2]][k];
    });
    if (lift >= 10) {
      const p = t % 8 < 4 ? S.proj(-22, -4, 60) : S.proj(8, -18, 62);
      S.spark(p[0], p[1], 2, t % 8 < 4 ? "#ffd852" : "#ff8a7a");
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
return toyama_medicine_box_iso;
},
function(){
const soot_brush_iso = (() => {
  // 煙突すす払いブラシ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35.26, OY = 59.71, K = 0.73;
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

  const ROD = ramp("#c49248", 0.5), GRIP = ramp("#b84428", 0.45), CORE = ramp("#3a3248", 0.55), HUB = ramp("#e0ac38", 0.45), SOOT = ramp("#5e576e", 0.5), SOOT2 = ramp("#433d50", 0.5);
  const BR = ["#120e1a", "#241e2e", "#3a3248", "#5c5270", "#8a7ea0"];

  function build(t, S, ph) {
    const by = 7 * Math.sin(ph * 2);
    const c = [10 + 2 * Math.sin(ph * 2 - 1), -10 - 2 * Math.sin(ph * 2 - 1), 40 + by];
    const base = [-18, 18, 0];
    const mid = [-12 - by * 0.5, 12 + by * 0.5, 30 + by * 0.4];
    const pts = [];
    for (let k = 0; k <= 8; k++) { const q = k / 8, u = 1 - q; pts.push([0, 1, 2].map(i => u * u * base[i] + 2 * u * q * mid[i] + q * q * c[i])); }
    S.chain(pts, 1.8, 1.8, ROD);
    S.chain([pts[0], pts[2].map((v, i) => (v + pts[1][i]) / 2)], 3.2, 3.2, GRIP);
    // 立体に広がる剛毛
    const n = 84;
    for (let i = 0; i < n; i++) {
      const h = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - h * h), a = i * 2.39996 + ph * 2;
      const d = [Math.cos(a) * r, Math.sin(a) * r, h];
      const len = 17 + (i % 3) * 1.6;
      const tip = [c[0] + d[0] * len, c[1] + d[1] * len, c[2] + d[2] * len * 0.9];
      const front = d[0] + d[1] + d[2];
      const shadeIdx = front < -0.3 ? 0 : d[2] > 0.4 ? 3 : d[1] > 0.3 ? 2 : 1;
      S.line([[c[0] + d[0] * 8, c[1] + d[1] * 8, c[2] + d[2] * 8], tip], BR[shadeIdx], 1, i % 2 ? 2 : 1);
      if (d[2] > 0.55 && front > 0.6 && i % 3 === 0) S.line([[c[0] + d[0] * 11, c[1] + d[1] * 11, c[2] + d[2] * 11], [c[0] + d[0] * 15, c[1] + d[1] * 15, c[2] + d[2] * 14]], BR[4], 0);
    }
    S.ell(c[0], c[1], c[2], 11, 11, 11, CORE, (x, y, z) => (Math.sin((x - c[0]) * 1.4 + (z - c[2]) * 0.9 + ph * 4) > 0.6 ? SOOT2 : CORE));
    S.ell(c[0] + 7.5, c[1] + 7.5, c[2] + 6, 3.6, 3.6, 3.6, HUB);
    for (const [x, y, off, s] of [[16, -2, 0, 1], [8, 12, 12, 0.85], [22, -14, 24, 0.95], [18, 8, 36, 1.1]]) {
      const q = ((t + off) % 48) / 48, r = (2.5 + Math.sin(q * Math.PI) * 4) * s;
      const px0 = x + 2 * Math.sin(q * 5), pz = 24 - q * 20;
      // 縁をまばらにして、もわっとした煙にする
      const s0 = S.proj(px0, y, pz), R = r * S.K * 1.25;
      const blobs = [[0, 0, R], [R * 0.95, 1, R * 0.7], [-R * 0.9, 2, R * 0.65], [R * 0.2, -R * 0.6, R * 0.6]];
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -14; dx <= 14; dx++) {
          let best = 9, hi = false;
          for (const [bx, by2, br] of blobs) {
            const d = Math.sqrt((dx - bx) * (dx - bx) + (dy - by2) * (dy - by2)) / br;
            if (d < best) { best = d; hi = dy - by2 < -br * 0.3 && dx - bx < br * 0.2; }
          }
          if (best > 1.12 || (best > 0.82 && (dx + dy + 64) % 2)) continue;
          S.dot(s0[0] + dx, s0[1] + dy, hi ? "#8e86a0" : best > 0.62 ? "#433d50" : "#5e576e");
        }
      }
    }
    for (let k = 0; k < 10; k++) {
      const q = ((t * 2 + k * 11) % 48) / 48;
      const p = S.proj(2 + (k * 13) % 24, -8 + (k * 7) % 22, 34 - q * 34);
      S.dot(p[0], p[1], "#433d50"); if (k % 3 === 0) S.dot(p[0] + 1, p[1], "#5e576e");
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
return soot_brush_iso;
},
function(){
const mosaic_tiles_iso = (() => {
  // 色とりどりのモザイク片　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 39.01, K = 0.66;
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

  const SETS = { t: ramp("#26b4ae", 0.45), g: ramp("#f4bc2c", 0.45), w: ramp("#eef1fc", 0.35), b: ramp("#3a86da", 0.45) };
  const MORTAR = ramp("#4c4268", 0.45), GROUT = ramp("#2e2644", 0.4);
  const ART = ["..twt..", ".twwwt.", "twwgwwt", "wwgggww", "twwgwwt", "btwwwtb", ".btwtb."];
  const HEAP = [[26, -18, 0], [27, -9, 0], [28, 1, 0], [27, 11, 0], [25, 21, 0], [17, 26, 0], [7, 27, 0], [-3, 28, 0], [-13, 26, 0], [27, -4, 3.6], [26, 17, 3.6], [2, 27, 3.6], [-8, 27, 3.6], [22, 25, 0], [13, 29, 0], [31, 6, 0]];

  function build(t, S) {
    const tile = (x, y, z, c, yaw, h) => {
      S.xf(Rz(yaw || 0), null, [x, y, z]);
      S.box(-2.5, 2.5, -2.5, 2.5, 0, h || 1.5, c);
      S.xf(null);
    };
    S.box(-25.5, 25.5, -25.5, 25.5, 0, 2, MORTAR, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs((x + 25.2) % 7.2 - 3.6) > 2.9 || Math.abs((y + 25.2) % 7.2 - 3.6) > 2.9) ? GROUT : MORTAR));
    const cells = [];
    ART.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] !== ".") cells.push([i, j, row[i]]); });
    const cols = ["t", "g", "w", "b", "t", "w"];
    HEAP.forEach(([x, y, z], i) => tile(x + 7, y + 7, z, SETS[cols[(i * 5 + 1) % 6]], (i % 5 - 2) * 0.22, 3.6));
    const n = cells.length;
    cells.forEach(([i, j, c], k) => {
      const order = (k * 17) % n;
      let p = 1;
      if (t >= 30 && t < 36) p = 1 - Math.max(0, Math.min(1, (t - 30 - order / n * 2) / 4));
      else if (t >= 36) p = Math.max(0, Math.min(1, (t - 36 - order / n * 6) / 5));
      // 画面に対して花が正立するよう、列は右下・行は左下へ並べる
      const tx = (i - 3) * 7.2, ty = (j - 3) * 7.2;
      const h = HEAP[order % HEAP.length];
      if (p >= 1) tile(tx, ty, 2, SETS[c]);
      else if (p > 0) tile(h[0] + (tx - h[0]) * p, h[1] + (ty - h[1]) * p, 2 + Math.sin(p * Math.PI) * 16, SETS[c], (1 - p) * 1.4);
    });
    if (t < 30) {
      const d = (t * 4) % 120 - 60;
      for (let v = -22; v <= 22; v++) {
        const x = d + v * 0.4;
        if (x > -22 && x < 22) S.line([[x, v, 5.7], [x + 1.6, v, 5.7]], "#ffffff", 0);
      }
      const p = t % 12 < 6 ? S.proj(-24, 4, 18) : S.proj(14, -22, 14);
      S.spark(p[0], p[1], t % 12 % 6 < 3 ? 3 : 2, t % 12 < 6 ? "#ffd84a" : "#4ad8d0");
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
return mosaic_tiles_iso;
},
function(){
const straddle_carrier_iso = (() => {
  // 港の門形荷役車　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 59.5, K = 0.78;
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

  const YEL = ramp("#fcbc1c", 0.5), YELD = ramp("#d8920c", 0.5), BLUE = ramp("#2e78cc", 0.5), BLUED = ramp("#1f54a0", 0.45), STEEL = ramp("#8c96ac"), TIRE = ramp("#2a2636", 0.5), GLASS = ramp("#56a4ee", 0.35), WHITE = ramp("#f0f4fc", 0.3), ORANGE = ramp("#ff9a1c", 0.3), BLACK = ramp("#251728", 0.2);

  function build(t, S, ph) {
    const lift = 5 * Math.sin(ph), blink = Math.floor(t / 3) % 2 === 0;
    const hazard = (x, y, z) => (z < 22 && (Math.floor((x + y + z) / 3) % 2 + 2) % 2 === 0 ? BLACK : YEL);
    for (const x of [-15, 15]) {
      S.box(x - 3.2, x + 3.2, -23, 23, 7, 12, YEL);
      for (const y of [-17, -7, 7, 17]) {
        S.xf(Ry(Math.PI / 2), null, [x - 3, y, 5]);
        S.cyl(0, 0, 0, 6, 4.8, 4.8, TIRE, (lx, ly, lz, nx, ny, nz) => {
          if (nz < 0.5) return TIRE;
          const r = Math.hypot(lx, ly), a = Math.atan2(ly, lx) - ph * 6;
          return r < 1 ? BLACK : r < 3 ? (Math.abs(Math.sin(a)) < 0.3 ? BLACK : STEEL) : TIRE;
        });
        S.xf(null);
      }
      for (const y of [-15, 15]) S.box(x - 2.4, x + 2.4, y - 2.4, y + 2.4, 12, 45, YEL, hazard);
      S.box(x - 3, x + 3, -19, 19, 45, 50, YEL);
    }
    for (const y of [-16, 16]) S.box(-18, 18, y - 2.6, y + 2.6, 45.5, 49.5, YELD);
    const z = 17 + lift;
    for (const y of [-10, 10]) for (const x of [-7, 7]) S.line([[x, y, z + 19], [x, y, 47]], "#5e6880", 1);
    S.box(-9, 9, -13, 13, z + 17, z + 20, STEEL);
    S.box(-10, 10, -15, 15, z, z + 17, BLUE, (x, y, zz, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs((y + 30) % 5) < 1 ? BLUED : BLUE;
      if (zz > z + 15 || zz < z + 2) return BLUED;
      if (nx > 0.5) return Math.abs(y) < 6 && zz > z + 5 && zz < z + 12 ? (Math.abs(zz - z - 9.5) < 0.8 && Math.abs(y) < 4 ? BLUE : Math.abs(zz - z - 7) < 0.8 && Math.abs(y) < 3 ? ORANGE : WHITE) : ((y + 30) % 5 < 2 ? BLUED : BLUE);
      return (x + 30) % 5 < 2 ? BLUED : BLUE;
    });
    S.box(6, 19, 6, 19, 50, 62, YEL, (x, y, zz, nx, ny, nz) => (nz < 0.5 && zz > 53 && zz < 59.5 && (nx > 0.5 ? y > 8 && y < 17 : x > 8 && x < 17) ? (Math.abs((nx > 0.5 ? y : x) + zz - 68) < 1 ? WHITE : GLASS) : YEL));
    S.box(-12, -8, -10, -6, 50, 52, STEEL);
    S.ell(-10, -8, 53.5, 2.8, 2.8, 3.2, blink ? ORANGE : ramp("#b85408", 0.4));
    if (blink) {
      const p = S.proj(-10, -8, 54);
      for (const [a, b] of [[-4, 0], [-5, 0], [-3, -2], [4, 0], [5, 0], [3, -2], [0, -4], [0, -5]]) S.dot(p[0] + a, p[1] + b, "#ff9a1c");
      S.dot(p[0], p[1] - 1, "#fff6c0");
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
return straddle_carrier_iso;
},
function(){
const roundhouse_shed_iso = (() => {
  // 扇形の機関車庫　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55.36, K = 0.64;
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

  const BRICK = ramp("#b25036", 0.5), BRICKL = ramp("#d06c46", 0.45), MORTAR = ramp("#8e3a2a", 0.45), ROOF = ramp("#4c6690", 0.5), ROOFD = ramp("#34486a", 0.45), STONE = ramp("#d4ced8", 0.4), DOOR = flat("#1a1226"), WOOD = ramp("#8a5a30"), SMOKE = ramp("#dce0ee", 0.25), YEL = ramp("#ffe45a", 0.3), OFF = ramp("#8a8098", 0.4);
  const LOCO = [ramp("#42405a", 0.55), ramp("#bc2c38", 0.5), ramp("#22806a", 0.5)];

  function build(t, S, ph) {
    const lit = Math.floor(t / 12) % 4;
    S.vpr(0, 3, [[-36, -2], [-2, -36], [14, -30], [30, -6], [22, 22], [-6, 30], [-30, 14]], STONE);
    const order = [0, 1, 2];
    for (const i of order) {
      const a = -Math.PI / 4 + (i - 1) * 0.7, M = Rz(a);
      const d = [-Math.sin(a), Math.cos(a)];
      const o = [15 - d[0] * 36, 15 - d[1] * 36, 3];
      const at = (x, y, z) => [M[0] * x + M[1] * y + o[0], M[3] * x + M[4] * y + o[1], z + o[2]];
      S.xf(M, null, o);
      S.box(-9.6, 9.6, -9, 7, 0, 27, BRICK, (x, y, z, nx, ny) => {
        if (ny > 0.5) {
          const r = Math.hypot(x, z - 15);
          if ((z <= 15 && Math.abs(x) < 6.6) || (z > 15 && r < 6.6)) return DOOR;
          if ((z <= 15 && Math.abs(x) < 8.6) || (z > 15 && r < 8.6)) return STONE;
        }
        const u = Math.abs(nx) > 0.5 ? y : x, row = Math.floor(z / 3.2);
        if (z % 3.2 < 0.8 || (u + 60 + (row % 2) * 3) % 6 < 0.8) return MORTAR;
        return (Math.floor((u + 60) / 6) * 5 + row * 3) % 7 < 2 ? BRICKL : BRICK;
      });
      S.fpr(-10, 8.4, [[-11, 27], [11, 27], [5, 34], [-5, 34]], ROOF, (x, y, z, nx, ny, nz) => (ny > 0.5 ? (Math.hypot(x, z - 30) < 2.4 ? STONE : ROOFD) : nz > 0.2 && (y + 40) % 4 < 1 ? ROOFD : ROOF));
      S.box(-2.6, 2.6, -5, 0, 33, 40, BRICKL);
      S.box(-3.4, 3.4, -6, 1, 39, 41.5, STONE);
      // 扉口からのぞく機関車の顔
      const L = LOCO[i], on = lit === i || lit === 3;
      S.xf(mul(M, Rx(-Math.PI / 2)), null, at(0, 6, 9));
      S.cyl(0, 0, 0, 6, 5.4, 5.4, L, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y) > 4 ? (i === 1 ? YEL : STONE) : Math.hypot(x, y + 1) < 2.2 ? (on ? YEL : OFF) : L) : L));
      S.xf(M, null, o);
      S.box(-2, 2, 7, 10, 14, 18, L);
      S.box(-6.4, 6.4, 7, 12, 2, 5, LOCO[1]);
      S.xf(null);
      for (const x of [-4.5, 4.5]) S.line([at(x, 9, 0.2), at(x, 24, 0.2)], "#5c6478", 0);
      for (const y of [13, 17, 21]) S.line([at(-6, y, 0.2), at(6, y, 0.2)], "#8a5a30", 0);
      if (on) {
        const p = S.proj(...at(0, 12.4, 8));
        S.stamp(...at(0, 12.4, 8), [".w.", "wyw", ".w."], { w: "#ffd23c", y: "#ffffff" }, 0, 6);
        for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + ph * 2; S.dot(Math.round(p[0] + Math.cos(an) * 4), Math.round(p[1] + Math.sin(an) * 4), "#ffd23c"); }
      }
      const q = ((t + i * 8) % 24) / 24, r = 2 + q * 2.6;
      const s = at(0, -2.5, 44 + q * 6);
      S.group(() => {
        S.ell(s[0], s[1], s[2], r, r, r * 0.85, SMOKE);
        S.ell(s[0] + r * 0.9, s[1] - r * 0.9, s[2] + 1, r * 0.7, r * 0.7, r * 0.6, SMOKE);
      });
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
return roundhouse_shed_iso;
},
function(){
const cat_whiskers_iso = (() => {
  // ぴんと伸びる猫ひげ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 42.56, OY = 59.35, K = 0.73;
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

  const FUR = ramp("#ee9c40", 0.45), FURD = ramp("#cc7a2c", 0.45), WHITE = ramp("#fbf5ee", 0.3), PINK = ramp("#ff96a0", 0.4);

  function build(t, S, ph) {
    const tw = t % 12 < 3 && t % 24 < 15 ? 1.3 : 0, blink = t >= 36 && t < 39;
    const turn = Rz(-0.55);
    S.xf(turn);
    S.ell(0, -8, 8, 13, 12, 9, FUR, (x, y) => (y > -2 && Math.abs(x) < 7 ? WHITE : FUR));
    for (const s of [-1, 1]) {
      const pts = [[s * 3, 40], [s * 18, 30], [s * 17, 54]];
      S.fpr(-6, 0, s > 0 ? pts : [pts[0], pts[2], pts[1]], FUR, (x, y, z, nx, ny) => {
        const u = s * x;
        return ny > 0.5 && u > 9 && u < 15.6 && z < 49 && z > 36 && z - 40 < (u - 9) * 1.9 ? PINK : FUR;
      });
    }
    S.ell(0, 0, 29, 19, 15, 17, FUR, (x, y, z) => {
      if (z > 37 && y > 0 && (Math.abs(x) < 1.1 || (Math.abs(Math.abs(x) - 5.6) < 1 && z < 43))) return FURD;
      if (Math.abs(x) > 13.5 && y > 0 && (Math.abs(z - 27) < 1 || Math.abs(z - 21) < 1)) return FURD;
      return y > 6 && z < 41 && Math.abs(x) < 2.2 + (41 - z) * 0.28 ? WHITE : FUR;
    });
    for (const s of [-1, 1]) S.ell(s * 6.4, 13, 22 + tw * 0.5, 8, 6.4, 6.4, WHITE);
    S.ell(0, 11, 17, 6, 5, 4, WHITE);
    const eye = [".kkkkk.", "kwwgkgk", "kwwkkgk", "kggkkgk", "kggkkGk", "kGgkkGk", ".kkkkk."];
    const wide = t % 48 > 20 && t % 48 < 32;
    const eyeW = [".kkkkk.", "kwwkkkk", "kwwkkgk", "kgkkkkk", "kgkkkGk", "kGkkkGk", ".kkkkk."];
    for (const s of [-1, 1]) {
      if (blink) S.stamp(s * 9, 15.6, 33, ["k.....k", ".kkkkk."], { k: "#251728" }, 0, 7);
      else S.stamp(s * 9, 15.6, 33, wide ? eyeW : eye, { k: "#251728", g: "#b0dc40", G: "#7cb028", w: "#ffffff" }, 0, 7);
    }
    S.ell(0, 18.4, 26 + tw, 3.8, 2.4, 2.6, PINK);
    S.ell(0, 19, 24 + tw, 1.8, 1.6, 2, PINK);
    S.line([[0, 20, 22.4 + tw], [0, 19, 19]], "#8a4a50", 0);
    S.line([[0, 19, 19], [-3, 18.5, 17.5], [-5.4, 18, 19]], "#8a4a50", 0);
    S.line([[0, 19, 19], [3, 18.5, 17.5], [5.4, 18, 19]], "#8a4a50", 0);
    for (const s of [-1, 1]) {
      for (const [x, z] of [[5, 24], [8, 23], [6, 21], [9, 20]]) S.stamp(s * x, 19, z + tw * 0.5, ["d"], { d: "#7a4a48" }, 0, 6);
      [[25, 34], [22, 22], [19, 10]].forEach(([z0, z1], i) => {
        const bend = 3 * Math.sin(ph * 3 - i * 1.4);
        const a = [s * 9, 18, z0 + tw], b = [s * 21, 19, z0 + 6 - i * 2 + bend * 0.3], c = [s * 34, 12, z1 + bend];
        S.curve([a[0], a[1], a[2] - 1.4], [b[0], b[1], b[2] - 1.4], [c[0], c[1], c[2] - 1.4], "#8a6474", 2);
        S.curve(a, b, c, "#ffffff", 2);
      });
      const wz = Math.sin(ph * 2);
      S.curve([s * 8, 13, 39.6], [s * 12, 16, 48.6], [s * 20, 12, 47.6 + wz], "#8a6474", 2);
      S.curve([s * 8, 13, 41], [s * 12, 16, 50], [s * 20, 12, 49 + wz], "#ffffff", 2);
    }
    S.xf(null);
    if (t % 24 < 6) { const p = S.proj(20, -14, 44); S.spark(p[0], p[1], 2, "#ffd692"); }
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
return cat_whiskers_iso;
},
function(){
const snow_angel_iso = (() => {
  // 雪の上の天使の跡　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.32, OY = 54.19, K = 0.66;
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

  const SNOW = ramp("#eef4ff", 0.3), SNOWD = ramp("#c8d8f0", 0.3), DENT = ramp("#94b0e0", 0.3), DENTD = ramp("#6484bc", 0.3), RED = ramp("#e43c3c", 0.5), NAVY = ramp("#2e3a74", 0.5), BOOT = ramp("#84502c", 0.45), TEAL = ramp("#20a078", 0.45), CUFF = ramp("#fff4dc", 0.25), SKIN = ramp("#ffd4b0", 0.3), YEL = ramp("#ffc828", 0.4), HAIR = ramp("#6c3c24", 0.45);

  function build(t, S, ph) {
    const sw = 0.5 - 0.5 * Math.cos(ph * 3);
    const u = (t + 18) % 48, made = u < 16 ? u / 16 : 1, fade = u >= 42;
    const turn = Rz(-0.18);
    S.xf(turn);
    // 子は頭を奥(-y)に向けて仰向け。雪の上面に跡を描く
    S.vpr(0, 6, [[-20, -30], [20, -30], [30, -18], [30, 22], [20, 32], [-20, 32], [-30, 22], [-30, -18]], SNOW, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z < 2 ? SNOWD : SNOW;
      if (!fade) {
        const dx = Math.abs(x), dy = y + 6, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        if (dx > 4 && r < 26 && r > 8 && a >= 0.55 - 1.45 * made && a <= 0.55) return r > 23.5 || a > 0.5 || a < 0.62 - 1.45 * made ? DENTD : DENT;
        const w = 3 + (y - 5) * (0.28 + 0.34 * made);
        if (y > 5 && y < 29 && dx < w) return dx > w - 1.6 || y > 27.4 ? DENTD : DENT;
      }
      return (Math.round(x) * 5 + Math.round(y) * 11) % 41 === 0 ? SNOWD : SNOW;
    });
    const armA = 0.55 - 1.3 * sw, legA = 0.12 + 0.36 * sw;
    for (const s of [-1, 1]) {
      const fx = s * (4 + Math.sin(legA) * 15), fy = 8 + Math.cos(legA) * 13;
      S.chain([[s * 4, 6, 9], [fx, fy, 9]], 3.8, 3.3, NAVY);
      S.ell(fx + s * Math.sin(legA) * 2, fy + 2, 9.5, 3.8, 4.4, 3.6, BOOT);
      const hx = s * (7 + Math.cos(armA) * 17), hy = -6 + Math.sin(armA) * 17;
      S.chain([[s * 6, -6, 10], [hx - s * Math.cos(armA) * 3, hy - Math.sin(armA) * 3, 9]], 3.8, 3.2, RED);
      S.ell(hx - s * Math.cos(armA) * 2.4, hy - Math.sin(armA) * 2.4, 9, 3.2, 3.2, 3, CUFF);
      S.ell(hx, hy, 9, 3.4, 3.4, 3, TEAL);
    }
    S.ell(0, 1, 10, 9, 12, 5.4, RED, (x, y, z) => (y > 7 && y < 9.6 ? CUFF : Math.abs(x) < 0.8 && y < 7 ? ramp("#8c1428") : RED));
    for (const y of [-3, 2]) S.ell(2.4, y, 15.4, 1.4, 1.4, 1, YEL);
    S.ell(0, -9.5, 11, 7.5, 3, 4.6, YEL);
    S.ell(0, -18, 12, 10.5, 9.5, 8.5, RED);
    S.ell(0, -16.5, 14.5, 8.2, 7.8, 7, CUFF);
    S.ell(0, -15.8, 16, 7, 6.8, 6.4, SKIN, (x, y, z) => (y < -19.5 + Math.abs(x + 1) * 0.3 ? HAIR : SKIN));
    for (const s of [-1, 1]) {
      S.stamp(s * 3, -14.5, 22.4, sw > 0.55 ? [".k.", "k.k"] : ["kk", "kk"], { k: "#251728" }, 0, 7);
      S.stamp(s * 4.6, -11.5, 21, ["pp"], { p: "#ff8c88" }, 0, 6);
    }
    S.stamp(0, -10.5, 21.5, ["r.r", ".r."], { r: "#a83848" }, 0, 6);
    S.ell(0, -29, 12, 3.6, 3.6, 3.6, CUFF);
    S.xf(null);
    for (let k = 0; k < (fade ? 18 : 7); k++) {
      const x = -26 + (k * 17) % 53, y = -24 + (k * 29) % 47, z = 46 - ((k * 23 + t) % 48) * 0.8;
      const p = S.proj(x, y, z);
      S.dot(p[0], p[1], "#8cacdc"); if (k % 3 === 0) { S.dot(p[0] + 1, p[1], "#ffffff"); S.dot(p[0], p[1] + 1, "#8cacdc"); }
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
return snow_angel_iso;
},
function(){
const loft_bed_iso = (() => {
  // はしご付きロフトベッド　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 58.7, K = 0.65;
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

  const WOOD = ramp("#e4c49c", 0.45), WOODD = ramp("#c8a07c", 0.45), BLUE = ramp("#5a8cd8", 0.5), SHEET = ramp("#e4eaf6", 0.3), PILLOW = ramp("#f4ccd8", 0.3), SKIN = ramp("#ffd4b0", 0.3), HAIR = ramp("#6c3e28", 0.5), LAMP = ramp("#ffb844", 0.35), GLOW = ramp("#fff6b0", 0.2), RED = ramp("#e05860", 0.45), GREEN = ramp("#48a870", 0.45), METAL = ramp("#8a92aa"), STAR = "#ffe880";

  function build(t, S, ph) {
    const br = 1.6 + 1.6 * Math.sin(ph * 2);
    const flick = [0, 0, 1, 0, 1, 1, 0, 0][t % 8];
    S.box(-30, 30, -18, 18, 0, 1.6, ramp("#a88cc8", 0.45), (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) > 26 || Math.abs(y) > 14) ? ramp("#d8c4ec", 0.3) : ramp("#a88cc8", 0.45)));
    for (const x of [-27, 27]) for (const y of [-15, 13]) S.box(x - 2.2, x + 2.2, y - 2.2, y + 2.2, 0, y < 0 ? 56 : 52, WOOD);
    // 下の小机・灯り・本・椅子
    S.box(-24, 2, -2, 12, 14, 17, WOOD);
    for (const x of [-22, 0]) for (const y of [0, 10]) S.box(x - 1.2, x + 1.2, y - 1.2, y + 1.2, 1, 14, WOODD);
    S.cyl(-15, 5, 17, 18.5, 4.4, 4, METAL);
    S.box(-16, -14, 4, 6, 18, 24, WOODD);
    S.cyl(-15, 5, 23 + flick * 0.6, 31 + flick * 0.6, 8.6 + flick * 0.6, 3.6, LAMP, (x, y, z) => (z < 25 + flick * 0.6 ? GLOW : LAMP));
    S.box(-7, 1, 2, 8, 17, 19.5, RED);
    S.box(-6, 1, 3, 8, 19.5, 22, GREEN);
    S.cyl(-10, 19, 8, 10.5, 5.6, 5.6, BLUE);
    S.cyl(-10, 19, 1, 8, 2, 1.6, WOODD);
    for (let k = 0; k < 6; k++) { const p = S.proj(-25 + k * 4, 12, 22 - flick - (k % 2) * 2); if (k !== 2 && k !== 3) { S.dot(p[0], p[1], "#ffc830"); S.dot(p[0] + 1, p[1], "#ffe078"); } }
    // 寝台
    S.at(0, 0, 10);
    S.box(-29, 29, -17, 15, 28, 33, WOOD, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(z - 30.5) < 0.6 && Math.abs(x) < 22 ? WOODD : WOOD));
    S.box(-26, 26, -14, 12, 33, 36.5, SHEET);
    S.ell(-18, -2, 37.5, 7.5, 10, 3.2, PILLOW);
    S.ell(-18, 0, 41.5, 6, 6, 5.4, SKIN, (x, y, z) => (z > 43.5 || x < -20.5 ? HAIR : SKIN));
    S.stamp(-17, 6, 42, ["kk.kk"], { k: "#251728" }, 0, 6);
    S.stamp(-14.5, 6, 40, ["p"], { p: "#ff9490" }, 0, 6);
    const duvet = (x, y, z) => {
      if (x < -7.4) return SHEET;
      const stars = [[1, -4], [13, 2], [20, -7], [6, 7], [18, 9]];
      for (const [a, b] of stars) if (Math.abs(x - a) + Math.abs(y - b) < 2.3) return ramp("#ffd040", 0.3);
      return BLUE;
    };
    S.group(() => {
      S.box(-11, 27, -15, 14, 33, 38 + br * 0.4, BLUE, duvet);
      S.ell(7, -1, 37, 17, 12, 4.5 + br * 1.1, BLUE, duvet);
    });
    // 柵とはしご
    S.box(-13, 27, 13, 15, 41, 43.4, WOOD);
    for (const x of [-12, 6]) S.box(x - 1, x + 1, 13, 15, 33, 41, WOOD);
    S.xf(null);
    for (const x of [13, 24]) S.chain([[x, 23, 2], [x, 15, 55]], 1.7, 1.7, WOOD);
    for (let i = 0; i < 5; i++) { const z = 8 + i * 8.5; S.box(13, 24, 21.4 - i * 1.3, 23.6 - i * 1.3, z, z + 2.2, WOODD); }
    const u = (t % 24) / 24;
    const p = S.proj(-16 + u * 9, -5, 63 + u * 8), n = u > 0.5 ? 5 : 4;
    for (let i = 0; i < n; i++) {
      for (const [x, y] of [[i, -n + 1], [n - 1 - i, -n + 1 + i], [i, 0]]) { S.dot(p[0] + x, p[1] + y, "#8c74e8"); }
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
return loft_bed_iso;
},
function(){
const dandelion_coffee_iso = (() => {
  // たんぽぽの根の珈琲　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 34.4, OY = 58.1, K = 0.8;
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

  const CER = ramp("#d8b890", 0.45), CERL = ramp("#f6e4c4", 0.35), GLAZE = ramp("#3c8c84", 0.5), COF = ramp("#623018", 0.55), COFL = ramp("#8c4c24", 0.45), COAST = ramp("#a86c3c", 0.45), COASTD = ramp("#845230", 0.4), LEAF = ramp("#4cac40", 0.5), LEAFD = ramp("#2c8434", 0.45), YEL = ramp("#ffd420", 0.4), YELD = ramp("#f0a810", 0.4), YELL = ramp("#ffee60", 0.3), ROOT = ramp("#bc8c58", 0.5);

  function build(t, S, ph) {
    S.cyl(-4, -4, 0, 4, 21, 21, COAST, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x + 4, y + 4);
      return nz > 0.5 && (Math.abs(r - 18) < 0.8 || Math.abs(r - 9) < 0.6) ? COASTD : COAST;
    });
    S.chain([[8, -15, 29], [16, -21, 29], [18, -23, 21], [14, -20, 14], [7, -14, 13]], 2.8, 2.8, CER);
    S.cyl(-4, -4, 4, 9, 11.5, 15, GLAZE);
    S.cyl(-4, -4, 9, 34, 15, 15.6, CER, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x + 4, y + 4) < 13 ? null : CERL;
      const a = Math.atan2(y + 4, x + 4);
      if (z < 17) return Math.abs(z - 13) < 1.6 && Math.abs((a * 3.2 + 20) % 1 - 0.5) < 0.18 ? CERL : GLAZE;
      if (z < 19) return CERL;
      return (Math.round(x) * 7 + Math.round(y) * 5 + Math.round(z) * 13) % 37 === 0 ? COAST : CER;
    });
    S.cyl(-4, -4, 27, 31.5, 13.4, 13.4, COF, (x, y) => {
      const r = Math.hypot(x + 4, y + 4);
      return r > 10 && r < 12.2 && x - y < -4 ? COFL : COF;
    });
    const b = S.proj(-7 + (t % 12 < 6 ? 0 : 1.6), -1, 32);
    S.dot(b[0], b[1], "#c08048", 0); S.dot(b[0] + 1, b[1], "#c08048", 0);
    // 根
    S.chain([[0, 24, 3], [10, 20, 3], [18, 15, 2.4]], 3, 1.2, ROOT, (x, y) => (Math.floor(x + y) % 5 === 0 ? COASTD : ROOT));
    S.chain([[6, 22, 3], [10, 27, 1.6]], 1.4, 0.7, ROOT);
    S.chain([[12, 19, 3], [17, 21, 1.4]], 1.2, 0.6, ROOT);
    // 葉と花
    for (const [dx, dy, len] of [[1, 0.2, 14], [-0.2, 1, 11], [0.3, -1, 12]]) {
      S.chain([[18, 6, 2.5], [18 + dx * len * 0.55, 6 + dy * len * 0.55, 4], [18 + dx * len, 6 + dy * len, 2]], 3.2, 1, LEAF, (x, y) => (Math.abs((x - 18) * dy - (y - 6) * dx) < 0.8 ? LEAFD : LEAF));
    }
    const sway = Math.sin(ph * 2) * 1.6, fx = 23 + sway, fy = 3 - sway;
    S.chain([[20, 6, 2], [24, 6, 10], [fx, fy, 17]], 1.5, 1.4, LEAF);
    const petals = (x, y) => {
      const r = Math.hypot(x - fx, y - fy), a = Math.atan2(y - fy, x - fx);
      if (r > 7.4 + 3.2 * Math.abs(Math.cos(a * 6))) return null;
      return r > 4 && Math.sin(a * 12) > 0.35 ? YELD : YEL;
    };
    S.cyl(fx, fy, 16, 19, 10.6, 10.6, YEL, petals);
    S.ell(fx, fy, 19, 5.4, 5.4, 3.2, YEL, (x, y) => ((Math.round(x) * 3 + Math.round(y) * 5) % 7 === 0 ? YELD : YEL));
    S.ell(fx - 1, fy - 1, 21.4, 2.4, 2.4, 1.6, YELL);
    for (let k = 0; k < 3; k++) {
      const s = S.proj(-9 + k * 5, -1 - k * 4, 35);
      for (let j = 0; j < 16; j++) {
        const y = s[1] - j, x = s[0] + Math.round(2.2 * Math.sin(y * 0.45 + ph * 2 + k * 2));
        if ((y * 2 + t + k * 9 + 240) % 24 < 15 && j < 16 - (k % 2) * 3) { S.dot(x, y, "#b8a8b4"); S.dot(x + 1, y, "#eee4ec"); }
      }
    }
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const s = S.proj(14 - q * 26 + Math.sin(q * 9 + k) * 4 + k * 3, 4 - q * 2 - k * 3, 26 + q * 30);
      const x = s[0], y = s[1];
      for (const [a, b2] of [[-2, -1], [2, -1], [0, -3], [-1, -2], [1, -2], [-2, -3], [2, -3]]) S.dot(x + a, y + b2, "#8c94bc");
      S.dot(x, y - 1, "#ffffff"); S.dot(x, y - 2, "#ffffff"); S.dot(x, y, "#c8ccdc"); S.dot(x, y + 1, "#8c6c48"); S.dot(x, y + 2, "#8c6c48");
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
return dandelion_coffee_iso;
}
]);
