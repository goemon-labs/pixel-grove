window.pixelBatch("5981-iso",[
function(){
const circus_interior_iso = (() => {
  // サーカス天幕の内部　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 56, K = 0.699;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#c02030", 0.5), cream = ramp("#f2dcaa", 0.5), stage = ramp("#d02432"), sand = ramp("#f2dcaa", 0.45), gold = ramp("#eeb02c", 0.45), seat = ramp("#563a8c"), floor = ramp("#7a4224");
  const skin = ramp("#f8c49a", 0.4), shirts = ["#3b7ad6", "#ffd84a", "#6cc450", "#d85484"].map(c => ramp(c)), suit = ramp("#3b7ad6"), dark = ramp("#3a3a52"), flag = ramp("#ffd84a", 0.35);
  const lampA = flat("#fff3a0");

  function build(t, ph) {
    cyl(0, 0, -3, 0, 33, 33, floor, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? seat : Math.floor(Math.atan2(ly, lx) * 8) % 2 ? gold : red);
    // 奥の半周の縞の幕
    const wallPt = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a0 = (138 + 174 * i / n) * Math.PI / 180, a1 = (138 + 174 * (i + 1) / n) * Math.PI / 180;
      const p = [[Math.cos(a0) * 31, Math.sin(a0) * 31], [Math.cos(a1) * 31, Math.sin(a1) * 31], [Math.cos(a1) * 34, Math.sin(a1) * 34], [Math.cos(a0) * 34, Math.sin(a0) * 34]];
      const m = i % 2 ? red : cream;
      prism(p, 0, 30, 2, m);
      const am = (a0 + a1) / 2;
      rod(wallPt(am, 32, 31), [-4, -4, 56], 3.8, 1, m);
      ball(Math.cos(am) * 31, Math.sin(am) * 31, 30, 3.3, gold);
    }
    // 観客
    for (let i = 0; i < 9; i++) {
      const a = (148 + 154 * i / 8) * Math.PI / 180, hop = (i * 5 + Math.floor(t / 6)) % 4 === 0 ? 1.6 : 0;
      cyl(Math.cos(a) * 28, Math.sin(a) * 28, 0, 6 + hop + (i % 2) * 2, 2.6, 2, shirts[i % 4]);
      ball(Math.cos(a) * 28, Math.sin(a) * 28, 8.4 + hop + (i % 2) * 2, 2.5, skin);
    }
    // 丸い舞台
    cyl(3, 3, 0, 5, 19, 19, stage, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.5) return lz > 3.4 ? gold : stage;
      const d = Math.hypot(lx - 3, ly - 3);
      return d > 16 ? gold : d > 6 && d < 7.6 ? stage : sand;
    });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      dot(P(3 + Math.cos(a) * 19.6, 3 + Math.sin(a) * 19.6, 3), ink((i + Math.floor(t / 4)) % 2 ? "#fff3a0" : "#b87a18"));
    }
    // 交差する光
    const s = Math.sin(ph) * 11;
    const lamps = [[-21, 14, 40, 3 - s, 3 + s, "#fff3a0"], [14, -21, 40, 3 + s, 3 - s, "#b4e2ff"]];
    for (const [x, y, z, tx, ty, c] of lamps) {
      ball(x, y, z, 3, dark);
      const a = P(x, y, z - 2), b = P(tx, ty, 5), code = ink(c);
      for (let yy = Math.round(a[1]) + 2; yy <= b[1]; yy++) {
        const u = (yy - a[1]) / (b[1] - a[1]), mx = a[0] + (b[0] - a[0]) * u, w = 1 + u * 7;
        for (let xx = Math.ceil(mx - w); xx <= mx + w; xx++) if ((xx + yy) % 2 === 0) dot([xx, yy], code);
      }
      for (let i = 0; i < 28; i++) dot(P(tx + Math.cos(i / 28 * TAU) * 5.4, ty + Math.sin(i / 28 * TAU) * 5.4, 5), code);
      spark(P(x, y, z - 1), 1, code);
    }
    // 空中ぶらんこ
    const a = Math.sin(ph) * 0.55, sw = Math.sin(a) * 22;
    const bx = -2 + sw * 0.7, by = -2 - sw * 0.7, bz = 52 - Math.cos(a) * 24;
    path([[-6, 2, 53], [bx - 4, by + 4, bz]], OUT);
    path([[2, -6, 53], [bx + 4, by - 4, bz]], OUT);
    rod([bx - 4.6, by + 4.6, bz], [bx + 4.6, by - 4.6, bz], 1, 1, gold);
    rod([bx - 2.4, by + 2.4, bz], [bx - 1.4, by + 1.4, bz - 5], 1.1, 1.1, skin);
    rod([bx + 2.4, by - 2.4, bz], [bx + 1.4, by - 1.4, bz - 5], 1.1, 1.1, skin);
    ball(bx, by, bz - 5.4, 2.7, skin);
    ell(bx, by, bz - 10.4, 2.8, 2.8, 3.8, suit);
    for (const g of [-1.4, 1.4]) rod([bx + g, by - g, bz - 13], [bx + g - a * 6, by - g + a * 6, bz - 18], 1.4, 1, suit);
    // 旗
    rod([-4, -4, 55], [-4, -4, 66], 0.7, 0.7, dark);
    prism([[-4, 60], [5, 63 + Math.sin(ph * 3) * 1.2], [-4, 66]], -4.7, -3.3, 1, flag);
    if (t % 16 < 6) spark(P(-22, 8, 46), 2, ink("#fff3a0"));
    if ((t + 8) % 16 < 6) spark(P(8, -22, 46), 2, ink("#fff3a0"));
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return circus_interior_iso;
},
function(){
const color_switch_blocks_iso = (() => {
  // 赤青の切替足場　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 47, K = 0.672;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const sets = [["#d02432", "#ff7a64", "#6e0f1e", "#ffc2d4"], ["#3b7ad6", "#67b0f2", "#1c2660", "#b4e2ff"]].map(s => ({ main: ramp(s[0], 0.5), panel: ramp(s[1], 0.45), deep: ramp(s[2]), line: ink(s[1]), dim: ink(s[0]), hi: ink(s[3]) }));
  const metal = ramp("#8c94ac"), dome = ramp("#eeb02c", 0.45), domeDk = ramp("#b87a18"), white = ramp("#ffffff", 0.2);

  function build(t, ph) {
    const redOn = t < 24, k = t % 24;
    const press = k < 3 ? 5 : k < 6 ? 2.5 : 0;
    const block = (cx, cy, c, on) => {
      const bob = on && k < 6 ? (k < 3 ? 3 : 1.5) : 0;
      const x0 = cx - 11, x1 = cx + 11, y0 = cy - 11, y1 = cy + 11, z0 = bob, z1 = 26 + bob;
      if (on) {
        box(x0, y0, z0, x1, y1, z1, c.main, (lx, ly, lz, nx, ny, nz) => {
          const u = nz > 0.5 ? lx - cx : nx > 0.5 ? ly - cy : lx - cx;
          const v = nz > 0.5 ? ly - cy : lz - z0 - 13;
          const a = Math.max(Math.abs(u), Math.abs(v));
          if (Math.abs(Math.abs(u) - 8.2) < 1.3 && Math.abs(Math.abs(v) - 9.4) < 1.6) return white;
          if (a > 11.6 || a > 9.8 && nz > 0.5) return c.deep;
          if (a > 6.6) return c.main;
          return a > 5 ? c.deep : c.panel;
        });
        if (k < 10) spark(P(cx - 7, cy + 6, z1 + 1), k < 5 ? 3 : 2, c.hi);
      } else {
        const q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
        const edges = [[[x1, y0, z0], [x1, y1, z0]], [[x1, y1, z0], [x0, y1, z0]], [[x1, y0, z0], [x1, y0, z1]], [[x1, y1, z0], [x1, y1, z1]], [[x0, y1, z0], [x0, y1, z1]]];
        for (let i = 0; i < 4; i++) edges.push([[...q[i], z1], [...q[(i + 1) % 4], z1]]);
        const march = Math.floor(t / 3);
        for (const [a, b] of edges) {
          const p = P(...a), r = P(...b), n = Math.max(1, Math.round(Math.max(Math.abs(r[0] - p[0]), Math.abs(r[1] - p[1]))));
          for (let i = 0; i <= n; i++) {
            if ((i + march) % 4 >= 2) continue;
            const s = [p[0] + (r[0] - p[0]) * i / n, p[1] + (r[1] - p[1]) * i / n];
            dot(s, c.line); dot(s, c.dim, 0, 1);
          }
        }
      }
    };
    block(-14, 14, sets[0], redOn);
    block(14, -14, sets[1], !redOn);
    // 中央の丸い突起
    cyl(12, 12, 0, 6, 10, 9, metal);
    cyl(12, 12, 6, 9 - press * 0.5, 8.6, 8.6, domeDk);
    ell(12, 12, 9 - press * 0.5, 8, 8, 7.5 - press * 0.7, dome);
    ball(12, 12, 16.4 - press, 2.6, redOn ? sets[0].panel : sets[1].panel);
    if (k < 8) {
      const r = 12 + Math.floor(k / 2);
      for (const a of [-0.3, 0.3, 1.27, 1.87, 3.44, -1.87]) path([[12 + Math.cos(a) * r, 12 + Math.sin(a) * r, 6], [12 + Math.cos(a) * (r + 3), 12 + Math.sin(a) * (r + 3), 8]], ink("#ffd84a"));
    }
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return color_switch_blocks_iso;
},
function(){
const wind_spinner_iso = (() => {
  // 庭の回るきらめき飾り　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 66, K = 0.778;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const gold = ramp("#eeb02c"), copper = ramp("#f0862a"), copper2 = ramp("#a86a36"), bright = ramp("#ffb24a"), base = ramp("#7a4224");
  const hue = [["#ec3d3c", "#ff7a64"], ["#f0862a", "#ffb24a"], ["#ffd84a", "#fff3a0"], ["#6cc450", "#b4ea6c"], ["#3b7ad6", "#b4e2ff"], ["#8860bc", "#bc96e4"]].map(h => [ramp(h[0], 0.45), ramp(h[1], 0.4), ink(h[1])]);

  function build(t, ph) {
    cyl(0, 0, 0, 4, 14, 12, base);
    cyl(0, 0, 4, 6, 7, 5, gold);
    cyl(-4, 0, 4, 46, 2.2, 2.2, gold);
    rod([-4, 0, 44], [2, 0, 44], 2, 2, gold);
    const cz = 46;
    xf(Rz(0.42), [0, 0, cz]);
    const layer = (n, r, rot, curl, mat, w, x, r0) => {
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + rot;
        const pts = [];
        for (let i = 0; i <= 4; i++) {
          const u = i / 4, b = a + curl * u * u, q = r0 + (r - r0) * u;
          pts.push([x + u * u * 3, -Math.cos(b) * q, cz + Math.sin(b) * q]);
        }
        for (let i = 0; i < 4; i++) rod(pts[i], pts[i + 1], 0.8 + w * Math.sin(i / 4 * 2.6 + 0.3), 0.8 + w * Math.sin((i + 1) / 4 * 2.6 + 0.3), mat);
        ball(pts[4][0], pts[4][1], pts[4][2], 1.7, mat);
      }
    };
    layer(10, 28, t / 48 * TAU / 10 * 3, 1.0, copper, 1.6, -1, 17);
    layer(8, 20, -t / 48 * TAU / 8 * 3, -1.1, copper2, 1.3, 4, 8);
    layer(6, 13, t / 48 * TAU / 6 * 4, 1.0, bright, 1.2, 9, 3);
    for (let i = 0; i < 20; i++) rod([-2, Math.cos(i / 20 * TAU) * 17, cz + Math.sin(i / 20 * TAU) * 17], [-2, Math.cos((i + 1) / 20 * TAU) * 17, cz + Math.sin((i + 1) / 20 * TAU) * 17], 1.1, 1.1, gold);
    const c = hue[Math.floor(t / 8) % 6], c2 = hue[(Math.floor(t / 8) + 2) % 6];
    ball(13, 0, cz, 6.5, c[0], (lx, ly, lz) => Math.hypot(lx - 17, ly + 1, lz - cz + 4) < 5 ? c2[0] : lz > cz + 2.5 ? c[1] : c[0]);
    dot(P(17, 3, cz + 4), WHITE); dot(P(17, 3, cz + 4), WHITE, 1, 0);
    spark(P(18, 3, cz + 3), t % 16 < 8 ? 3 : 1, c[2]);
    xf();
    const tips = [[0, 22, 62], [0, -24, 58], [0, -22, 30], [0, 24, 34]];
    const i = Math.floor(t / 12);
    if (t % 12 < 8) spark(P(...tips[i]), t % 12 < 4 ? 2 : 3, ink("#fff3a0"));
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return wind_spinner_iso;
},
function(){
const cabasa_iso = (() => {
  // 玉鎖のカバサ　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 66, K = 0.806;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#a86a36"), woodLt = ramp("#d09a58"), woodDk = ramp("#7a4224"), steel = ramp("#5e6480", 0.55), groove = ramp("#3a3a52"), bead = ramp("#e8eef8", 0.64), beadDk = ramp("#8c94ac", 0.6);

  function build(t, ph) {
    const tw = Math.sin(ph * 2);
    xf(Rx(0.16), [0, 0, 36]);
    cyl(0, 0, 0, 5, 7, 6, woodDk);
    cyl(0, 0, 4, 22, 5, 5.6, wood, (lx, ly, lz) => (lz > 9 && lz < 11) || (lz > 15 && lz < 17) ? woodDk : wood);
    cyl(0, 0, 21, 27, 19, 20, woodDk, (lx, ly, lz, nx, ny, nz) => nz < -0.5 ? woodDk : wood);
    cyl(0, 0, 27, 52, 17, 17, steel, (lx, ly) => {
      const k = ((Math.floor((Math.atan2(ly, lx) - tw * 0.55) * 9) % 3) + 3) % 3;
      return k === 0 ? groove : steel;
    });
    cyl(0, 0, 52, 57, 20, 20, wood, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? (Math.abs(Math.hypot(lx, ly) - 12) < 1.2 ? wood : woodLt) : lz > 55.5 ? woodLt : wood);
    cyl(0, 0, 57, 60, 6, 5, woodDk);
    // 玉の鎖
    for (let row = 0; row < 5; row++) {
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU + tw * 0.55 + row * 0.18;
        if (Math.cos(a - Math.PI / 4) < -0.2) continue;
        const x = Math.cos(a) * 18.4, y = Math.sin(a) * 18.4, z = 30 + row * 4.8;
        ball(x, y, z, 2.3, (k + row) % 2 ? bead : beadDk);
        if ((k + row * 3 + Math.floor(t / 3)) % 11 === 0) spark(P(x + 1.6, y + 1.6, z + 2), 1, WHITE);
      }
    }
    xf();
    const pts = [[-20, 20, 56], [20, -20, 40], [-20, 20, 22], [16, -22, 66]];
    pts.forEach((p, i) => { if ((t + i * 6) % 24 < 8) spark(P(...p), 2, ink("#ffd84a")); });
    // ゆれの線
    if (Math.abs(tw) > 0.4) {
      const s = tw > 0 ? 1 : -1;
      for (let k = 0; k < 2; k++) {
        const c = P(0, 0, 40), x = c[0] + s * (K * (31 + k * 4));
        line([x, c[1] - 6 + k * 2], [x + s * 2, c[1]], ink("#3b7ad6"));
        line([x + s * 2, c[1]], [x, c[1] + 6 - k * 2], ink("#3b7ad6"));
      }
    }
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return cabasa_iso;
},
function(){
const electric_meat_grinder_iso = (() => {
  // 電動ミートミンサー　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 61, K = 0.692;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#bcc4d6", 0.58), steelDk = ramp("#8c94ac"), dark = ramp("#3a3a52"), hole = flat("#251728"), wood = ramp("#a86a36"), woodLt = ramp("#d09a58"),
    meat = ramp("#d02432", 0.45), meat2 = ramp("#ec3d3c", 0.45), fat = ramp("#ffc2d4", 0.4), mince = ramp("#d85484", 0.5), plate = ramp("#e8eef8", 0.45), rim = ramp("#67b0f2"), red = ramp("#ec3d3c");

  function build(t, ph) {
    const push = 3 + 3 * Math.sin(ph * 2);
    // 本体（モーター）
    box(-28, -12, 0, -6, 12, 3, dark);
    box(-27, -11, 3, -7, 11, 27, steel, (lx, ly, lz, nx, ny) => {
      if (ny > 0.5 && lz > 7 && lz < 17 && lx > -23 && lx < -11) return (Math.floor(lz) % 3) === 0 ? dark : steelDk;
      return lz < 6 || lz > 25 ? steelDk : steel;
    });
    cyl(-17, 11, 20, 21, 0.1, 0.1, dark);
    ball(-17, 11.4, 21, 3, red);
    // 横向きの筒と穴の板
    rod([-19, 0, 33], [9, 0, 33], 9.6, 9.6, steel, (lx, ly, lz) => lz > 3 && lz < 6 ? steelDk : steel);
    rod([9, 0, 33], [13, 0, 33], 11.4, 11.4, steelDk, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.5) return steelDk;
      const d = Math.hypot(lx, ly);
      if (d > 9) return steel;
      for (let i = 0; i < 6; i++) if (Math.hypot(lx - Math.cos(i * 1.047) * 5.8, ly - Math.sin(i * 1.047) * 5.8) < 1.7) return hole;
      return d < 1.8 ? hole : steel;
    });
    // 受け皿（上）と肉
    cyl(-7, 0, 40, 44, 5.4, 5.4, steelDk);
    cyl(-7, 0, 44, 50, 6, 15, steel, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? steelDk : lz > 48 ? plate : steel);
    ball(-12, 6, 50.5, 4.6, meat);
    ball(-13, -5, 50.5, 4.2, meat2);
    ball(1, 4, 50 + (push > 3 ? -1 : 0), 4.4, meat2);
    ball(0, -6, 50.5, 3.6, meat);
    ball(-10, 8, 52.5, 1.4, fat);
    // 押し棒
    cyl(-6, -0.5, 48 + push, 62 + push, 3.4, 3.4, wood);
    cyl(-6, -0.5, 62 + push, 64.5 + push, 5.6, 5.6, woodLt);
    // にゅるにゅる出る挽き肉
    [[-5, 37], [0, 31], [5, 36], [-2, 27]].forEach(([y, z], i) => {
      const len = 4 + ((t * (i % 2 ? 1 : 2) + i * 5) % 16) / 16 * 8;
      const pts = [[13, y, z]];
      for (let k = 1; k <= 4; k++) {
        const u = k / 4;
        pts.push([13 + len * u * 0.85, y * (1 + u * 0.15) + Math.sin(k * 1.8 + ph * 2 + i) * 0.8, z - u * u * len * 1.15]);
      }
      chain(pts, 1.6, 1.6, i % 2 ? mince : meat2, (lx, ly, lz) => lz % 4 < 1 ? fat : (i % 2 ? mince : meat2));
    });
    const g = (t % 16) / 16;
    if (g > 0.3) ball(24, 1, 22 - (g - 0.3) * 14, 2, meat2);
    // 皿と積もる肉
    cyl(22, 0, 0, 3, 11, 14, plate, (lx, ly, lz, nx, ny, nz) => nz > 0.5 && Math.abs(Math.hypot(lx - 22, ly) - 11.5) < 1 ? rim : plate);
    ell(22, 0, 4, 9.5, 9.5, 5.5, meat);
    ell(19, 4, 6, 5, 5, 4, mince);
    ell(25, -3, 6, 4.5, 4.5, 4, meat2);
    for (let k = 0; k < 9; k++) ball(16 + (k * 7) % 12, -6 + (k * 5) % 13, 6 + (k * 3) % 4, 1.7, k % 3 ? meat2 : fat);
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return electric_meat_grinder_iso;
},
function(){
const rocket_pencil_iso = (() => {
  // ロケット鉛筆　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 37, OY = 62, K = 0.665;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#ec3d3c"), white = ramp("#e8eef8", 0.4), wood = ramp("#d8b072"), lead = ramp("#3a3a52"), gold = ramp("#eeb02c", 0.5), goldDk = ramp("#b87a18"), mint = ramp("#5cd0bc"), mat = ramp("#563a8c"), mat2 = ramp("#8860bc");

  function build(t, ph) {
    const push = t < 34 ? 0 : Math.min(8, t - 33) / 8 * 9;
    // ひとつの芯の駒（下端 z）
    const piece = (x, y, z) => {
      cyl(x, y, z, z + 7, 5.8, 5.8, red, (lx, ly, lz) => {
        const a = Math.atan2(ly - y, lx - x);
        return lz - z < 1.2 ? mint : a > 0.9 && a < 1.9 ? white : red;
      });
      cyl(x, y, z + 7, z + 11.4, 5.6, 1.4, wood);
      cyl(x, y, z + 11, z + 14.4, 1.9, 0.3, lead);
    };
    box(-15, -15, -3, 15, 15, 0, mat, (lx, ly, lz, nx, ny, nz) => nz > 0.5 && Math.max(Math.abs(lx), Math.abs(ly)) < 12 ? mat2 : mat);
    cyl(0, 0, 0, 3, 10, 10, goldDk);
    cyl(0, 0, 3, 9, 9.4, 9.4, gold, (lx, ly, lz) => Math.floor(Math.atan2(ly, lx) * 5) % 2 ? goldDk : gold);
    for (let k = 4; k >= 1; k--) piece(0, 0, 9 + (4 - k) * 9.6 + push);
    cyl(0, 0, 49, 54, 9.4, 6.4, gold);
    // 透明な筒（地色を後ろに敷き、縁と光だけを描く）
    const a = P(-6.6, 6.6, 9), b = P(-6.6, 6.6, 50), c = P(6.6, -6.6, 50);
    for (let y = Math.round(b[1]); y <= Math.round(a[1]); y++) {
      for (let x = Math.round(b[0]); x <= Math.round(c[0]); x++) under.push([x, y, ink("#b4e2ff")]);
      dot([b[0], y], ink("#3b7ad6")); dot([b[0], y], ink("#67b0f2"), 1, 0); dot([c[0], y], ink("#2b4a9c")); dot([c[0], y], ink("#67b0f2"), -1, 0);
    }
    line([b[0] + 3, b[1] + 3], [b[0] + 3, a[1] - 3], WHITE);
    // 先の駒を抜いて後ろへ差し込む
    if (t < 8) piece(0, 0, 47);
    else if (t < 14) {
      piece(0, 0, 47 + (t - 7) * 2);
      path([[-8, 8, 62], [-11, 11, 66]], ink("#3b7ad6")); path([[8, -8, 62], [11, -11, 66]], ink("#3b7ad6"));
    } else if (t < 27) {
      const u = (t - 14) / 13, s = u * 17 + Math.sin(u * Math.PI) * 9;
      const z = 61 * (1 - u) + Math.sin(u * Math.PI) * 4;
      piece(s, -s * 0.6, z);
      for (let k = 1; k < 4; k++) dot(P(s - k, -s * 0.6 + k * 0.6, z + 13 + k * 3), ink("#67b0f2"));
    } else if (t < 34) {
      // 台のわきから口金へ横に差し込む
      const s = 17 * (1 - (t - 27) / 7);
      piece(s, -s * 0.6, 0);
    } else piece(0, 0, 47 - 9.6 + push);
    if (t >= 40) spark(P(0, 0, 65), t < 44 ? 3 : 2, ink("#ffd84a"));
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return rocket_pencil_iso;
},
function(){
const boarding_bridge_iso = (() => {
  // 空港の搭乗橋　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 41, OY = 51, K = 0.581;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const hull = ramp("#e8eef8", 0.5), blue = ramp("#3b7ad6"), glass = ramp("#2b4a9c"), glassHi = ramp("#b4e2ff", 0.4), wall = ramp("#bcc4d6", 0.55), roof = ramp("#8c94ac"),
    bellow = ramp("#5e6480"), bellow2 = ramp("#3a3a52"), leg = ramp("#8c94ac"), tire = ramp("#3c2c44", 0.4), yellow = ramp("#eeb02c"), green = ramp("#b4ea6c", 0.35), off = ramp("#b87a18"), tarmac = ramp("#5e6480", 0.4), mark = ramp("#ffd84a", 0.3);

  function build(t, ph) {
    const ext = 4.5 - 4.5 * Math.cos(ph);
    const docked = ext >= 7.5;
    box(-33, -24, -3, 33, 17, 0, tarmac, (lx, ly, lz, nx, ny, nz) => nz > 0.5 && ((Math.abs(ly - 1) < 1.2 && lx > -20) || Math.abs(lx + 16) < 1) ? mark : tarmac);
    // 機体（胴の一部）と扉
    const body = (y, z) => {
      if (Math.abs(z - 17) < 2.4) return blue;
      if (y > -8 && y < 10 && z > 20 && z < 39) return y > -6.5 && y < 8.5 && z < 37.5 ? (y > -1 && y < 3 && z > 29 && z < 34 ? glass : hull) : bellow2;
      if (z > 27 && z < 31 && (((y + 40) % 7) < 3.5)) return glass;
      return hull;
    };
    // 筒の部品座標：lz が奥行き方向、lx/ly が断面
    rod([-28, -20, 24], [-28, 15, 24], 13, 13, hull, (lx, ly, lz) => body(lz - 20, 24 + HZ[0] * lx + HZ[1] * ly));
    ell(-28, -20, 24, 13, 8, 13, hull, (lx, ly, lz) => Math.abs(lz - 17) < 2.4 ? blue : hull);
    ell(-28, 15, 24, 13, 9, 13, hull, (lx, ly, lz) => Math.abs(lz - 17) < 2.4 ? blue : lz > 27 && lz < 32 && ly > 19 ? glass : hull);
    box(-34, -8, 0, -30, -4, 12, leg);
    rod([-32, -9, 5], [-32, -3, 5], 5, 5, tire);
    // 通路
    const room = (x0, x1, z0, z1, wx) => {
      box(x0, -8, z0, x1, 10, z1, wall, (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.5) return Math.abs(ly - 1) < 7 ? roof : wall;
        if (lz < z0 + 4) return blue;
        if (ny > 0.5 && lz > z0 + 8 && lz < z1 - 3) {
          const u = ((lx - wx) % 8 + 8) % 8;
          if (u < 5.6 && lx > x0 + 1 && lx < x1 - 1) return lz > z1 - 6 ? glassHi : glass;
        }
        return wall;
      });
    };
    room(8 - ext, 27, 21, 38, 4);
    room(-3 - ext, 13 - ext, 20, 39, 4 - ext);
    // 蛇腹
    const x0 = Math.max(-15.5, -10 - ext), x1 = -3 - ext;
    const w = (x1 - x0) / 6;
    for (let i = 0; i < 6; i++) {
      const g = i % 2 ? 0 : 1.6;
      box(x0 + i * w, -8.4 - g, 19.4 - g, x0 + (i + 1) * w + 0.05, 10.4 + g, 39.6 + g, i % 2 ? bellow2 : bellow);
    }
    // 脚と車輪
    const lx = 18 - ext;
    for (const y of [-6, 8]) cyl(lx, y, 6, 22, 2.4, 2.4, leg);
    box(lx - 3, -9, 6, lx + 3, 11, 10, yellow);
    for (const y of [-12, 11]) rod([lx, y, 5], [lx, y + 4, 5], 5, 5, tire, (a, b, lz, nx, ny, nz) => nz > 0.5 && Math.hypot(a, b) < 2 ? hull : tire);
    box(23, -5, 0, 27, 7, 21, leg, (a, b, z) => (z % 5) < 1 ? bellow : leg);
    // 灯
    box(-ext, -1, 39, 3 - ext, 2, 43, bellow);
    ball(1.5 - ext, 0.5, 45, 3.4, docked ? green : off);
    if (docked && t % 8 < 5) spark(P(1.5 - ext, 0.5, 46), 4, ink("#b4ea6c"));
    for (let i = 0; i < 4; i++) ball(5 + i * 6, 9, 39, 1.2, (i + Math.floor(t / 4)) % 4 === 0 ? mark : off);
  }
  const HZ = axisZ();
  // 奥行き方向の筒で「高さ」が部品座標のどの向きかを求める
  function axisZ() {
    const w = [0, 1, 0], h = [0, 0, 1];
    const u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    return [u[2], v[2]];
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return boarding_bridge_iso;
},
function(){
const gremlin_iso = (() => {
  // 機械を壊すグレムリン　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 38, OY = 61, K = 0.692;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#329a48", 0.55), skinLt = ramp("#6cc450", 0.55), skinDk = ramp("#1f6b3c"), pink = ramp("#d85484"), eye = ramp("#ffd84a", 0.3), black = flat("#251728"), white = ramp("#fff6dc", 0.25),
    mouth = flat("#6e0f1e"), vest = ramp("#7a4224"), belt = ramp("#d09a58"), steel = ramp("#bcc4d6", 0.55), handle = ramp("#d02432"), gear = ramp("#eeb02c"), gearDk = ramp("#b87a18");

  function build(t, ph) {
    const bob = Math.sin(ph * 2) * 1.2, pull = 3 + 3 * Math.sin(ph), flap = Math.sin(ph * 2) * 3;
    const turn = Rz(0.42);
    xf(turn);
    // 足
    for (const s of [-1, 1]) {
      chain([[-1, s * 6, 13], [2, s * 10, 8], [1, s * 10, 4]], 4, 3, skin);
      ell(4, s * 10.5, 2.6, 6.5, 4.6, 2.6, skinLt);
    }
    // 胴
    ell(0, 0, 18 + bob, 9.5, 11, 11, skin, (lx, ly, lz) => lz < 12 + bob ? belt : lx > 2 && Math.abs(ly) < 5 ? (lz < 22 + bob ? belt : vest) : vest);
    // 頭
    const hz = 39 + bob;
    for (const s of [-1, 1]) {
      const tip = [-12, s * 30, hz + 9 + flap];
      rod([-4, s * 11, hz + 1], tip, 7.4, 0.4, skin);
      rod([-1, s * 13, hz + 1.5], [-7, s * 26, hz + 7 + flap * 0.8], 4.2, 0.4, pink);
    }
    ell(0, 0, hz, 14, 15, 13.5, skin, (lx, ly, lz) => {
      const dz = lz - hz;
      if (lx > 7 && dz < -2.5 && dz > -10 && Math.abs(ly) < 10 - (dz < -7 ? 3 : 0)) return mouth;
      return dz > 9 ? skinLt : skin;
    });
    // とさか毛
    for (const [x, y, h] of [[2, -3, 9], [1, 2, 11], [-3, 5, 7]]) rod([x, y, hz + 11], [x + 2, y + 1, hz + 11 + h], 2.6, 0.3, skinDk);
    // 目・まゆ・鼻
    const blink = t % 24 > 21;
    for (const s of [-1, 1]) {
      if (blink) rod([13, s * 9, hz + 3], [13.6, s * 2.5, hz + 3], 1, 1, black);
      else {
        ball(12.4, s * 6, hz + 3, 5, eye);
        ball(16.6, s * 5.4, hz + 2.6, 2.1, black);
        dot(P(19, s * 5.4 + 0.8, hz + 4), WHITE);
      }
      rod([13.5, s * 11, hz + 11], [16, s * 2, hz + 7], 1.4, 1.4, skinDk);
    }
    rod([13, 0, hz], [18, 0, hz - 1.5], 2.2, 0.8, skinLt);
    for (let i = -2; i <= 2; i++) rod([12.6 - Math.abs(i), i * 3.6, hz - 2.4], [13 - Math.abs(i), i * 3.6, hz - 6], 1.6, 0.2, white);
    for (let i = -1; i <= 1; i++) rod([11.4 - Math.abs(i), i * 3.8 + 1.8, hz - 10], [12 - Math.abs(i), i * 3.8 + 1.8, hz - 7], 1.4, 0.2, white);
    // 左手にねじ回し（画面左）
    chain([[0, 9, 24 + bob], [5, 16, 20], [10, 17, 22]], 3.2, 2.6, skin);
    ball(10.5, 17, 22, 3.6, skinLt);
    rod([11, 17, 17], [11, 17, 29], 3, 3, handle);
    rod([11, 17, 29], [10, 19, 40], 1, 1, steel);
    // 引き抜く歯車（画面右）
    const gx = 9 + pull * 0.6, gy = -18 - pull, gz = 20 + pull;
    chain([[0, -9, 24 + bob], [6, -14, 19], [gx - 2, gy + 5, gz - 1]], 3.2, 2.6, skin);
    ball(gx, gy + 6, gz - 1, 3.6, skinLt);
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + ph;
      rod([gx, gy, gz], [gx, gy + Math.cos(a) * 9.5, gz + Math.sin(a) * 9.5], 2.2, 1.6, gearDk);
    }
    rod([gx - 1.6, gy, gz], [gx + 1.8, gy, gz], 7, 7, gear, (lx, ly, lz) => Math.hypot(lx, ly) < 2.2 ? black : Math.hypot(lx, ly) > 5.4 ? gearDk : gear);
    xf();
    // 火花
    for (let k = 0; k < 6; k++) {
      const u = ((t + k * 2) % 12) / 12, a = -2.6 + k * 0.62, r = 4 + u * 10;
      const o = P(8, -22, 14);
      const x = o[0] + Math.cos(a) * r * 0.8, y = o[1] + Math.sin(a) * r * 0.6 + u * u * 7;
      const c = ink(u < 0.3 ? "#ffffff" : u < 0.65 ? "#ffd84a" : "#f0862a");
      dot([x, y], c); dot([x - Math.cos(a), y - Math.sin(a)], ink("#f0862a"));
    }
    if (t % 12 < 6) spark(P(9, -20, 17), 3, ink("#ffd84a"));
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return gremlin_iso;
},
function(){
const cartographer_iso = (() => {
  // 地図を描く製図師　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 37, OY = 59, K = 0.652;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const coat = ramp("#2b4a9c", 0.55), coatLt = ramp("#3b7ad6"), shirt = ramp("#fff6dc"), gold = ramp("#ffd84a", 0.4), skin = ramp("#f8c49a", 0.4), hair = ramp("#7a4224"), cap = ramp("#d02432"), capBand = ramp("#b87a18"),
    wood = ramp("#a86a36"), woodDk = ramp("#7a4224"), paper = ramp("#f2dcaa", 0.45), paperEdge = ramp("#d8b072"), quill = ramp("#e8eef8", 0.4), steel = ramp("#eeb02c"), lens = ramp("#b4e2ff", 0.3), eye = flat("#251728"), lip = flat("#a3162a");

  function build(t, ph) {
    const bob = t % 24 < 12 ? 0 : 1;
    // 椅子と長い上着
    box(-30, -9, 0, -20, 9, 10, woodDk);
    cyl(-19, 0, 0, 30 + bob, 14, 8.4, coat, (lx, ly, lz) => lx > -19 && Math.abs(ly) < 1.2 ? gold : ly > 8 ? coatLt : coat);
    ell(-19, 0, 28 + bob, 9, 12, 6, coat, (lx, ly, lz) => lx > -15 && Math.abs(ly) < (lz - 22 - bob) * 0.55 ? shirt : coat);
    // 頭・髪・帽子
    const hz = 43 + bob;
    ball(-19, 0, hz, 10.6, skin, (lx, ly, lz) => lx < -17 || lz > hz + 6.5 || (Math.abs(ly) > 8.6 && lz > hz - 3) ? hair : skin);
    for (const s of [-1, 1]) {
      ell(-20, s * 9.6, hz - 2, 4.5, 3.4, 7, hair);
      const e = [-8.6, s * 4.4, hz + 1];
      const ring = [];
      for (let i = 0; i <= 12; i++) ring.push([e[0] + 0.6, e[1] + Math.cos(i / 12 * TAU) * 3.6, e[2] + Math.sin(i / 12 * TAU) * 3.6]);
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) dot(P(...e), ink("#b4e2ff"), x, y);
      if (t % 48 < 45) { dot(P(...e), OUT); dot(P(...e), OUT, 1, 0); dot(P(...e), OUT, 0, 1); dot(P(...e), OUT, 1, 1); }
      else { dot(P(...e), OUT, -1, 1); dot(P(...e), OUT, 0, 1); dot(P(...e), OUT, 1, 1); }
      path(ring, ink("#3c2c44"));
    }
    path([[-8, -0.8, hz + 1.5], [-8, 0.8, hz + 1.5]], ink("#3c2c44"));
    path([[-9, -2, hz - 5], [-9, 2, hz - 5]], ink("#a3162a"));
    ell(-19, 0, hz + 9, 11.6, 11.6, 4.6, cap, (lx, ly, lz) => lz < hz + 8 ? capBand : cap);
    chain([[-18, -7, hz + 12], [-17, -14, hz + 17], [-18, -19, hz + 18]], 2, 0.8, quill);
    // 机と紙
    for (const [x, y] of [[-6, -25], [-6, 23], [16, -25], [16, 23]]) box(x, y, 0, x + 3, y + 3, 17, woodDk);
    box(-9, -28, 17, 21, 29, 21, wood);
    box(-6, -23, 21, 18, 23, 22, paper, (lx, ly, lz, nx, ny, nz) => nz > 0.5 && (lx < -4.6 || lx > 16.6 || Math.abs(ly) > 21.4) ? paperEdge : paper);
    // 海岸線を引く
    const coast = [[10, 20], [6, 17], [9, 14], [4, 11], [8, 7], [13, 5], [11, 1], [15, -2], [8, -5], [11, -8]];
    const prog = Math.min(1, t / 40) * (coast.length - 1);
    for (let i = 0; i < coast.length - 1; i++) {
      const u = Math.min(1, prog - i), a = coast[i], b = coast[i + 1];
      path([[a[0], a[1], 22.2], [b[0], b[1], 22.2]], ink("#d8b072"));
      if (u > 0) path([[a[0], a[1], 22.2], [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 22.2]], ink("#2b4a9c"));
    }
    for (const [x, y] of [[0, -10], [0.8, -10.8], [-0.8, -10.8], [0, -11.6]]) dot(P(x, y, 22.2), ink("#ec3d3c"));
    const i = Math.min(coast.length - 2, Math.floor(prog)), u = prog - i;
    let x = coast[i][0] + (coast[i + 1][0] - coast[i][0]) * u, y = coast[i][1] + (coast[i + 1][1] - coast[i][1]) * u, z = 22.5;
    if (t > 40) {
      const k = (t - 40) / 8;
      x = 11 + (10 - 11) * k; y = -8 + 28 * k; z = 22.5 + Math.sin(k * Math.PI) * 6;
    }
    // 羽根ペンの腕
    chain([[-18, 10, 30 + bob], [-6, 20, 27], [x - 4, y + 2, z + 8]], 3.8, 2.8, coatLt);
    ball(x - 2.5, y + 1, z + 6.5, 2.8, skin);
    rod([x, y, z], [x - 3, y + 1, z + 7], 0.5, 0.8, woodDk);
    chain([[x - 3, y + 1, z + 7], [x - 6, y + 3, z + 14], [x - 10, y + 4, z + 19]], 2, 0.6, quill);
    // 分割器を持つ腕
    const spread = 4 + 2.5 * Math.sin(ph * 2);
    rod([6, -16, 36], [6, -16 + spread, 22], 1, 0.5, steel);
    rod([6, -16, 36], [6, -16 - spread, 22], 1, 0.5, steel);
    ball(6, -16, 36.5, 2.2, gold);
    chain([[-18, -10, 30 + bob], [-7, -18, 31], [3, -17, 36]], 3.8, 2.8, coat);
    ball(5, -16, 37.5, 3, skin);
    if (t % 16 < 6) spark(P(6, -16, 39), 2, ink("#fff3a0"));
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return cartographer_iso;
},
function(){
const puffed_cheeks_iso = (() => {
  // ぷくっと膨れた頬　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 29, OY = 57, K = 0.659;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#f8c49a", 0.36), skinDk = ramp("#e0986c"), blush = ramp("#f48aac", 0.3), hair = ramp("#a86a36"), hairHi = ramp("#d09a58"), shirt = ramp("#3b7ad6"), collar = ramp("#ffffff", 0.3),
    mouth = flat("#a3162a"), brow = flat("#4a2418"), air = ramp("#ffffff", 0.22), red = ink("#ec3d3c");

  function build(t, ph) {
    let puff = 1 + 0.05 * Math.sin(ph * 4), fx = 0, poke = -1, leak = false;
    if (t >= 10 && t < 18) poke = (t - 9) / 9; else if (t >= 18 && t < 30) poke = 1; else if (t >= 30 && t < 36) poke = 1 - (t - 29) / 7;
    if (t >= 18 && t < 32) { puff = 1 - (t - 17) * 0.07; leak = true; } else if (t >= 32) puff = (t - 31) / 16;
    puff = Math.max(0.05, Math.min(1.06, puff));
    const cr = 6 + 5.5 * puff;
    const turn = Rz(0.62);
    xf(turn);
    // 肩と首
    ell(-2, 0, -4, 14, 23, 10, shirt, (lx, ly, lz) => lx > 4 && lz > -1 && Math.abs(ly) < (lz + 6) ? collar : shirt);
    cyl(0, 0, 2, 12, 8, 8, skinDk);
    // 顔
    const cz = 29;
    ell(0, 0, cz, 19, 20, 21, skin, (lx, ly, lz) => {
      const front = lx - Math.abs(ly) * 0.25;
      if (lz > cz + 8 + Math.abs(((ly + 40) % 9) - 4.5) * 1.1 || front < 4 && lz > cz - 6 || front < -4) return hair;
      return skin;
    });
    ell(-3, 0, cz + 8, 19.5, 21.5, 17, hair, (lx, ly, lz) => {
      if (lz < cz + 9 + Math.abs(((ly + 40) % 9) - 4.5) * 1.1 && lx > 0) return null;
      if (lz < cz + 2 && lx > -9) return null;
      return Math.abs(lz - cz - 18 - Math.sin(ly * 0.3)) < 1.3 ? hairHi : hair;
    });
    // ふくらむ頬
    for (const s of [-1, 1]) {
      const push = s < 0 && poke === 1 ? 1.5 : 0;
      ball(10.5 + puff * 3 - push, s * (9.5 + puff * 2.4), cz - 7, cr, skin, (lx, ly, lz) => Math.hypot(ly - s * (11 + puff * 2.4), lz - cz + 7) < cr * 0.62 && lx > 12 ? blush : skin);
    }
    // すねた目と眉
    for (const s of [-1, 1]) {
      path([[18.6, s * 10, cz + 3], [19.6, s * 3.6, cz + 3]], OUT);
      path([[18.6, s * 10, cz + 2], [19.6, s * 3.6, cz + 2]], OUT);
      for (const dz of [1, 0]) { dot(P(19.4, s * 6.4, cz + dz), OUT); dot(P(19.4, s * 5, cz + dz), OUT); }
      dot(P(19.4, s * 6.4, cz + 1), WHITE);
      path([[18, s * 11, cz + 8], [19.6, s * 3, cz + 5.4]], ink("#4a2418"));
      path([[18, s * 11, cz + 7], [19.6, s * 3, cz + 4.4]], ink("#4a2418"));
    }
    dot(P(20, 0, cz - 2), ink("#b06a4a")); dot(P(20, 0, cz - 2), ink("#b06a4a"), 1, 0);
    if (leak) { ball(19.6, 0, cz - 9, 2.6, mouth); }
    else path([[18.8, -3, cz - 10], [19.8, 0, cz - 8], [18.8, 3, cz - 10]], ink("#a3162a"));
    // 漏れる息
    if (leak) {
      for (let k = 0; k < 3; k++) {
        const u = ((t - 18 + k * 3) % 9) / 9;
        ball(25 + u * 11, 2 + u * 9 + (k - 1) * 3, cz - 11 - u * 9, 1.6 + u * 2.6, air);
      }
    }
    // つつく指
    if (poke >= 0) {
      const off = (1 - poke) * 14;
      const tip = [16, -(18 + cr * 0.62 + off), cz - 6];
      rod([17, -35 - off * 0.5, cz - 10], tip, 3.6, 2.8, skin);
      ball(tip[0], tip[1], tip[2], 2.8, skin);
      ball(17, -35 - off * 0.5, cz - 11, 5, skinDk);
      if (t >= 18 && t < 24) spark(P(18, -23, cz + 3), 2, ink("#ffd84a"));
    }
    xf();
    // ぷんすか印
    if (t < 14 || t > 40) {
      const s = t % 8 < 4 ? 0 : 1, c = P(-6, -25, 49);
      for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = c[0] + d[0] * (2 + s), y = c[1] + d[1] * (2 + s);
        line([x, y], [x + d[0] * 2, y], red);
        line([x, y], [x, y + d[1] * 2], red);
      }
    }
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return puffed_cheeks_iso;
}
]);
