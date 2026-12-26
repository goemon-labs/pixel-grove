window.pixelBatch("5991-iso",[
function(){
const clear_ball_walk_iso = (() => {
  // 水上の透明大玉歩き　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 51, K = 0.815;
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

  const water = ramp("#3b7ad6", 0.45), waterLt = ramp("#67b0f2", 0.45), pool = ramp("#bcc4d6"), suit = ramp("#d02432"), pants = ramp("#2b4a9c"), skin = ramp("#f8c49a", 0.36), hair = ramp("#a86a36"), eye = flat("#251728"), mouth = flat("#a3162a");

  function build(t, ph) {
    const roll = Math.sin(ph) * 5, bob = Math.sin(ph * 2);
    const bx = roll * 0.7, by = -roll * 0.7, bz = 27 + bob, R = 24;
    cyl(0, 0, -5, 0, 29, 29, pool);
    cyl(0, 0, 0, 1.4, 26.5, 26.5, water, (lx, ly) => {
      const d = Math.hypot(lx - bx, ly - by);
      for (let k = 0; k < 2; k++) if (Math.abs(d - 13 - ((t + k * 12) % 24) / 24 * 15) < 1) return waterLt;
      return water;
    });
    // 球の地色（中の子が見えるよう後ろに敷く）
    const c = P(bx, by, bz), r = R * K * 1.02;
    disc(c, r, r, ink("#b4e2ff"));
    // 中の子ども
    const tumble = t >= 22 && t < 38;
    let ang = 0;
    if (tumble) ang = t < 27 ? (t - 21) * 0.3 : t < 32 ? 1.55 : 1.55 - (t - 31) * 0.24;
    const step = tumble ? 0 : Math.sin(ph * 6) * 4;
    xf(Rax(1, 1, 1, ang), [bx, by, bz - 6], [0, 0, 0]);
    const q = (s, f, z) => [bx + f * 0.7 + s * 0.7, by + f * 0.7 - s * 0.7, bz + z];
    for (const g of [-1, 1]) {
      rod(q(g * 3, 0, -8), q(g * 4.4, g * step, -18), 2.8, 2.5, pants);
      ball(...q(g * 4.6, g * step + 1, -18.5), 2.8, eye);
      rod(q(g * 4, 0, -1), q(g * 12, -g * step, -4), 2, 1.8, skin);
      ball(...q(g * 12.6, -g * step, -4.4), 2.3, skin);
    }
    cyl(bx, by, bz - 9, bz + 1, 6, 5, suit);
    ball(bx, by, bz + 9, 8.4, skin, (lx, ly, lz) => lz > bz + 12 || (lx - bx) + (ly - by) < -3 ? hair : skin);
    for (const g of [-1, 1]) {
      const e = P(...q(g * 3.2, 7.6, 9.6));
      dot(e, OUT); dot(e, OUT, 1, 0);
      if (!tumble) { dot(e, OUT, 0, 1); dot(e, OUT, 1, 1); }
    }
    const m = P(...q(0, 8, 5.4));
    dot(m, ink("#a3162a")); dot(m, ink("#a3162a"), 1, 0);
    if (tumble) dot(m, ink("#a3162a"), 0, 1); else dot(m, ink("#a3162a"), -1, 0);
    xf();
    // 透明な膜（縁と光）
    for (let a = 0; a < TAU; a += 0.012) {
      const cs = Math.cos(a), sn = Math.sin(a);
      dot([c[0] + cs * r, c[1] + sn * r], ink("#2b4a9c"));
      dot([c[0] + cs * (r - 1), c[1] + sn * (r - 1)], ink("#3b7ad6"));
      if (a > 3.5 && a < 4.5) { dot([c[0] + cs * (r - 4), c[1] + sn * (r - 4)], WHITE); dot([c[0] + cs * (r - 5), c[1] + sn * (r - 5)], WHITE); }
      if (a > 0.5 && a < 1.1) dot([c[0] + cs * (r - 4), c[1] + sn * (r - 4)], WHITE);
    }
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + Math.sin(ph) * 1.6;
      const p = [c[0] + Math.cos(a) * (r - 2), c[1] + Math.sin(a) * (r - 2)];
      const col = ink(k % 2 ? "#ffd84a" : "#f48aac");
      dot(p, col); dot(p, col, 1, 0); dot(p, col, 0, 1); dot(p, col, 1, 1);
    }
    // 手前の水ぎわ
    for (let a = -0.25; a < 1.85; a += 0.03) dot(P(bx + Math.cos(a) * 13, by + Math.sin(a) * 13, 1.6), ink("#b4e2ff"));
    if (tumble && t < 34) {
      for (let k = 0; k < 6; k++) {
        const u = (t - 22) / 12, a = -0.7 + k * 0.62;
        const d = 17 + u * 9;
        const p = P(bx + Math.cos(a) * d, by + Math.sin(a) * d, 2 + Math.sin(u * Math.PI) * (7 + (k % 3) * 3));
        dot(p, WHITE); dot(p, ink("#67b0f2"), 0, 1); dot(p, WHITE, 1, 0);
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
return clear_ball_walk_iso;
},
function(){
const baby_playpen_iso = (() => {
  // ベビーサークル　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 50, K = 0.634;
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

  const cols = ["#ec3d3c", "#ffd84a", "#6cc450", "#3b7ad6", "#f48aac"].map(c => ramp(c, 0.5));
  const floor = ramp("#f2dcaa", 0.4), floor2 = ramp("#fff6dc", 0.4), rail = ramp("#d09a58"), post = ramp("#a86a36"), knob = ramp("#d02432"), gold = ramp("#eeb02c"), goldDk = ramp("#b87a18"), stripe = ramp("#fff6dc"), white = ramp("#ffffff", 0.3);

  function build(t, ph) {
    const H = 26;
    box(-26, -26, -3, 26, 26, 0, post, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? (Math.abs(lx) > 23 || Math.abs(ly) > 23 ? rail : (Math.floor((lx + 23) / 11.5) + Math.floor((ly + 23) / 11.5)) % 2 ? floor : floor2) : post);
    const fence = (ax, ay, bx, by, n, z, start) => {
      for (let i = 1; i < n; i++) {
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        cyl(x, y, 0, z, 1.6, 1.6, cols[(i + start) % 5]);
      }
      rod([ax, ay, z], [bx, by, z], 2, 2, rail);
      rod([ax, ay, 2.4], [bx, by, 2.4], 1.6, 1.6, post);
    };
    const corner = (x, y, z) => { cyl(x, y, 0, z + 2, 2.8, 2.8, post); ball(x, y, z + 4, 3.4, knob); };
    // 奥の柵
    fence(-24, -24, 24, -24, 8, H, 0);
    fence(-24, -24, -24, 24, 8, H, 2);
    corner(-24, -24, H); corner(24, -24, H - 6); corner(-24, 24, H - 6);
    // 積み木と玉
    const block = (x, y, z, s, mat) => box(x, y, z, x + s, y + s, z + s, mat, (lx, ly, lz, nx, ny, nz) => {
      const u = nx > 0.5 ? ly - y : lx - x, v = nz > 0.5 ? ly - y : lz - z;
      return Math.abs(u - s / 2) < s * 0.22 && Math.abs(v - s / 2) < s * 0.22 ? stripe : mat;
    });
    block(-18, -16, 0, 12, cols[0]);
    block(-18, 0, 0, 11, cols[3]);
    block(-16, -11, 12, 11, cols[1]);
    block(-4, -19, 0, 9, cols[2]);
    const roll = Math.sin(ph) * 7, x = 6 + roll * 0.7, y = 5 - roll * 0.7;
    const a = roll / 5.5;
    xf(Rax(1, 1, 0, a), [x, y, 7]);
    ball(x, y, 7, 7, cols[2], (lx, ly, lz) => Math.abs(lz - 7) < 1.6 ? stripe : lz > 7 ? cols[4] : cols[2]);
    xf();
    // 手前の柵（低くして中を見せる）
    fence(24, -24, 24, 24, 7, H - 9, 1);
    fence(-24, 24, 24, 24, 7, H - 9, 3);
    corner(24, 24, H - 9);
    // 鈴
    const sw = Math.sin(ph * 3) * 4 * (t < 24 ? 1 : 0.4);
    const bx = 27 + 0.4, by = 4 + sw, bz = 8;
    path([[25.6, 4, H - 10], [28, by, bz + 5]], ink("#a3162a"));
    ball(bx + 1, by, bz + 2, 4.2, gold);
    cyl(bx + 1, by, bz - 2.4, bz, 5, 4.4, goldDk);
    ball(bx + 1, by + sw * 0.3, bz - 3.4, 1.6, goldDk);
    dot(P(bx + 4, by + 2, bz + 4), WHITE);
    if (t < 24 && t % 8 < 5) {
      for (const s of [-1, 1]) path([[29, 4 + s * 9, bz + 3], [29, 4 + s * 12, bz - 1]], ink("#eeb02c"));
      spark(P(29, -6, bz + 8), 2, ink("#fff3a0"));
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
return baby_playpen_iso;
},
function(){
const bamboo_sake_iso = (() => {
  // 青竹の筒燗酒　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 42, OY = 49, K = 0.646;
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

  const bamboo = ramp("#6cc450", 0.55), bambooDk = ramp("#329a48"), bambooLt = ramp("#b4ea6c", 0.45), cut = ramp("#f2dcaa", 0.35), hollow = ramp("#d8b072"), sake = ramp("#b4e2ff", 0.3),
    wood = ramp("#a86a36"), woodLt = ramp("#d09a58"), coal = ramp("#3c2c44", 0.4), ash = ramp("#5e6480"), ember = flat("#f0862a"), ember2 = flat("#ffd84a"), flame = ramp("#f0862a", 0.3), flame2 = ramp("#ffd84a", 0.3);

  function build(t, ph) {
    box(-30, -20, -3, 30, 24, 0, woodLt);
    // 炭火の台
    box(-24, 0, 0, -2, 22, 10, wood, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? (Math.min(lx + 24, -2 - lx, ly, 22 - ly) > 3 ? coal : woodLt) : lz > 8 ? woodLt : wood);
    for (let i = 0; i < 9; i++) {
      const x = -20 + (i % 3) * 7, y = 4 + Math.floor(i / 3) * 7;
      const hot = (Math.floor(t / 4) + i * 3) % 4;
      ball(x, y, 11, 3.6, coal, (lx, ly, lz) => Math.sin(lx * 1.7 + i) + Math.sin(ly * 1.9) + Math.sin(lz * 1.3) > 1.2 ? (hot ? ember : ember2) : i % 2 ? coal : ash);
    }
    for (let i = 0; i < 3; i++) {
      const h = 5 + ((t + i * 7) % 12) / 2, x = -7 - i * 5, y = 17 - i * 4;
      cyl(x, y, 11, 11 + h, 2.6, 0.2, flame);
      cyl(x + 1, y + 1, 11, 11 + h * 0.55, 1.6, 0.2, flame2);
    }
    // 斜めの青竹の筒
    const a = [-18, 18, 17], b = [2, -2, 40];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    rod(a, b, 8.6, 8.6, bamboo, (lx, ly, lz) => {
      for (const q of [0.24, 0.66]) {
        if (Math.abs(lz - L * q) < 0.9) return bambooDk;
        if (Math.abs(lz - L * q - 1.8) < 0.9) return bambooLt;
      }
      if (lz > L - 1) { const d = Math.hypot(lx, ly); return d > 6.8 ? bambooLt : d > 3 ? cut : hollow; }
      return bamboo;
    });
    // 竹の猪口
    const cx = 15, cy = -9;
    cyl(cx, cy, 0, 15, 9.4, 10, bamboo, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(lx - cx, ly - cy);
        if (d > 7.8) return cut;
        return Math.abs(d - 2 - (t % 8) * 0.6) < 0.7 ? bambooLt : sake;
      }
      return lz > 10 && lz < 11.4 ? bambooDk : lz > 11.4 && lz < 13 ? bambooLt : bamboo;
    });
    // 注がれる酒
    const sway = Math.sin(ph * 4) * 0.6;
    const s0 = P(5, -5, 40), s1 = P(cx - 1, cy + 1, 15);
    for (let yy = Math.round(s0[1]); yy <= s1[1]; yy++) {
      const u = (yy - s0[1]) / (s1[1] - s0[1]);
      const x = s0[0] + (s1[0] - s0[0]) * Math.sqrt(u) + (u > 0.4 ? sway : 0);
      const c = ink(((yy - t * 2) % 7 + 7) % 7 < 3 ? "#ffffff" : "#b4e2ff");
      dot([x, yy], c); dot([x, yy], c, 1, 0); dot([x, yy], ink("#3b7ad6"), 2, 0); dot([x, yy], ink("#3b7ad6"), -1, 0);
    }
    // 湯気
    const spots = [[-8, 8, 40], [cx + 6, cy - 4, 18], [cx - 2, cy - 8, 20]];
    spots.forEach(([x, y, z], k) => {
      const u = ((t + k * 16) % 48) / 48, o = P(x, y, z);
      for (let i = 0; i < 9; i++) {
        if (i >= 9 - u * 6) continue;
        const yy = o[1] - u * 9 - i, xx = o[0] + Math.sin((i + t * Math.PI / 4) * 0.6 + k) * 1.8;
        dot([xx, yy], ink("#e8eef8")); dot([xx, yy], ink("#8c94ac"), 1, 0);
      }
    });
    if (t % 24 < 8) spark(P(-6, 16, 33), 2, ink("#b4ea6c"));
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
return bamboo_sake_iso;
},
function(){
const rubber_chicken_iso = (() => {
  // 鳴くゴムのニワトリ　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 29, OY = 66, K = 0.856;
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

  const body = ramp("#ffd84a", 0.45), wing = ramp("#eeb02c", 0.45), leg = ramp("#f0862a"), comb = ramp("#d02432"), beak = ramp("#f0862a", 0.45), inside = ramp("#a3162a"), tongue = ramp("#d85484"),
    white = ramp("#ffffff", 0.3), black = flat("#251728"), skin = ramp("#f8c49a", 0.4), sleeve = ramp("#3b7ad6"), cuff = ramp("#b4e2ff", 0.4);

  function build(t, ph) {
    const k = t % 24;
    const sq = k < 4 ? k / 4 : k < 14 ? 1 : k < 18 ? (18 - k) / 4 : 0;
    const jit = sq === 1 && t % 2 ? 0.8 : 0;
    // 脚
    for (const s of [-1, 1]) {
      rod([-1, s * 6, 17], [1, s * 8, 2], 2, 1.6, leg);
      for (const [dx, dy] of [[7, s * 1], [5, s * 6], [6, -s * 3]]) rod([1, s * 8, 1.6], [1 + dx, s * 8 + dy, 1], 1.5, 1, leg);
    }
    // 長い体と首
    ell(-2, 0, 23, 11 - sq, 11 - sq, 12 + sq * 2.6, body);
    chain([[0, 0, 30], [2 + jit, 0, 40], [4 + jit, 0, 49]], 6.4 - sq * 1.6, 6, body);
    const hx = 5 + jit, hz = 53 + sq;
    ball(hx, 0, hz, 10 + sq * 0.8, body);
    // とさか
    ball(hx - 4, 0, hz + 9.5, 3.6, comb); ball(hx + 1, 0, hz + 11.5 + sq, 4, comb); ball(hx + 6, 0, hz + 9, 3.4, comb);
    // くちばし
    const open = sq * 8;
    rod([hx + 7, 0, hz - 1], [hx + 20, 0, hz - 1 + open * 0.3], 5, 0.5, beak);
    if (sq > 0.3) { rod([hx + 7, 0, hz - 4], [hx + 16, 0, hz - 4 - open * 0.3], 3.4, 1.4, inside); ball(hx + 12, 0, hz - 4.5 - open * 0.2, 2, tongue); }
    rod([hx + 6, 0, hz - 5 - open * 0.35], [hx + 16, 0, hz - 4 - open], 3.4, 0.6, leg);
    ell(hx + 6, 0, hz - 12 - open * 0.5, 2.2, 2.6, 4, comb);
    // 飛び出す目
    for (const s of [-1, 1]) {
      const ex = hx + 7 + sq * 5, ey = s * (5.4 + sq * 1.6), ez = hz + 4 + sq * 2;
      if (sq > 0.3) rod([hx + 5, s * 4, hz + 3], [ex, ey, ez], 2.6, 2.6, white);
      ball(ex, ey, ez, 3.8 + sq * 1.4, white);
      ball(ex + 3.2 + sq * 1.2, ey + s * 0.3, ez + 0.2, 1.8, black);
    }
    // 翼
    for (const s of [-1, 1]) ell(-4, s * (11 + sq * 2), 27 + sq * 5, 6, 3, 8, wing);
    // 握る手（手前から横へ腕が伸びる）
    const grip = (1 - sq) * 3;
    for (let i = 0; i < 4; i++) {
      const z = 17 + i * 4.4;
      chain([[12 + grip, -7, z], [11 + grip, 2, z + 0.4], [6 + grip, 9, z + 0.8]], 2.3, 2, skin);
    }
    ell(10 + grip, -10, 23, 5, 6.5, 10.5, skin);
    chain([[8 + grip, -9, 32], [12 + grip, -1, 34]], 2.6, 2.3, skin);
    rod([10 + grip, -14, 22], [10, -20, 20], 6, 6, cuff);
    rod([10, -19, 20], [8, -32, 16], 7, 7.4, sleeve);
    // 音の波
    if (sq > 0.2) {
      for (let n = 0; n < 3; n++) {
        const r = 5 + ((t + n * 3) % 9) * 0.8, c = ink(n === 1 ? "#3b7ad6" : "#f0862a");
        const a0 = P(hx + 17, 0, hz + 2), a1 = P(hx - 2, 12, hz + 6);
        for (let a = -0.75; a <= 0.75; a += 0.09) {
          dot([a0[0] + Math.cos(a - 0.3) * r, a0[1] + Math.sin(a - 0.3) * r], c);
          dot([a1[0] - Math.cos(a + 0.2) * r * 0.7, a1[1] + Math.sin(a + 0.2) * r], c);
        }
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
return rubber_chicken_iso;
},
function(){
const skydiving_iso = (() => {
  // 大空のスカイダイビング　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 60, K = 0.557;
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

  const suit = ramp("#f0862a", 0.5), pants = ramp("#3b7ad6"), helm = ramp("#d02432"), skin = ramp("#f8c49a", 0.36), boot = ramp("#3a3a52"), glove = ramp("#e8eef8", 0.45), strap = ramp("#3a3a52"), goggle = ramp("#67b0f2", 0.45),
    cloud = ramp("#ffffff", 0.24), gores = ["#ec3d3c", "#f0862a", "#ffd84a", "#6cc450", "#3b7ad6"].map(c => ramp(c, 0.45));

  function build(t, ph) {
    let open = 0;
    if (t >= 18 && t < 24) open = (t - 17) / 6;
    else if (t >= 24 && t < 42) open = 1;
    else if (t >= 42) open = Math.max(0, 1 - (t - 41) / 6);
    const hang = Math.min(1, open * 1.4);
    const flut = Math.sin(ph * 12) * 1.6 * (1 - hang), sway = Math.sin(ph * 2) * 3 * hang;
    const mz = 24 - hang * 4 + Math.sin(ph * 4) * 1.2 * (1 - hang);
    // 体は腹ばい（h=0、頭は右下向き）から吊り下がり（h=1）へ起き上がる。f:前後 s:左右 u:上下
    const big = 1.4 - 0.4 * hang;
    const mix3 = (a, b) => {
      const w = [a[0] * big, a[1] * big, a[2] * big], v = [(b[0] + b[1]) * 0.707, (b[0] - b[1]) * 0.707, b[2]];
      return [w[0] + (v[0] - w[0]) * hang + sway * 0.7, w[1] + (v[1] - w[1]) * hang - sway * 0.7, mz + w[2] + (v[2] - w[2]) * hang];
    };
    const chest = mix3([6, 0, 0], [0, 0, 8]), hip = mix3([-7, 0, 0], [0, 0, -4]), head = mix3([16, 0, 4], [2.4, 0, 17]);
    chain([hip, chest], 5.4 * big, 6.2 * big, suit);
    for (const s of [-1, 1]) {
      const hand = mix3([14 + flut * 0.4, s * 18, 3 + flut * s], [1, s * 11, 20]);
      chain([mix3([6, s * 4, 0], [0, s * 6, 9]), mix3([5, s * 14, 0], [0, s * 13, 8]), hand], 3 * big, 2.4 * big, suit);
      ball(hand[0], hand[1], hand[2], 2.9 * big, boot);
      const knee = mix3([-16, s * 8, -0.5], [0, s * 5.4, -12]);
      const foot = mix3([-21, s * 14, 5 - flut * s], [0, s * 7, -20]);
      chain([hip, knee, foot], 3.8 * big, 2.8 * big, pants);
      ball(foot[0], foot[1], foot[2], 3.3 * big, boot);
    }
    ball(head[0], head[1], head[2], 6.8 * big, helm, (lx, ly, lz) => {
      const f = (lx - head[0]) + (ly - head[1]), dz = lz - head[2];
      if (f > 3.6 * big && dz < 3.6 * big && dz > -4.6 * big) return dz > -0.4 * big && dz < 2.8 * big ? goggle : skin;
      return helm;
    });
    const g = P(head[0] + 4.6 * big, head[1] + 3.6 * big, head[2] + 1.2 * big);
    dot(g, WHITE);
    // 傘
    if (open > 0) {
      const w = 8 + open * 15, cz = mz + 45 + open * 3 - (1 - open) * 14;
      const cx = sway * 0.7, cy = -sway * 0.7;
      ell(cx, cy, cz, w, w, 6 + open * 9, gores[0], (lx, ly, lz) => {
        if (lz < cz + Math.abs(Math.sin(Math.atan2(ly - cy, lx - cx) * 5)) * -1.6 + 1.6) return null;
        return gores[((Math.floor((Math.atan2(ly - cy, lx - cx) + Math.PI) / TAU * 10) % 5) + 5) % 5];
      });
      for (const a of [-0.9, 0.2, 1.4, 2.5]) path([[cx + Math.cos(a) * w * 0.96, cy + Math.sin(a) * w * 0.96, cz + 1], [chest[0], chest[1], chest[2] + 4]], ink("#5e6480"));
    }
    // 雲
    const scroll = t < 24 ? t * 2 : 48 + (t - 24) * 2;
    for (const [x, y, off] of [[-28, 20, 8], [18, -30, 32]]) {
      const u = (scroll + off) % 48;
      const s = Math.min(1, Math.min(u, 48 - u) / 9);
      if (s < 0.3) continue;
      const q = 0.5 + s * 0.5, z = -8 + u * 1.25;
      ball(x, y, z, 5.4 * q, cloud); ball(x + 3, y - 3, z + 2, 4.6 * q, cloud); ball(x - 3, y + 3, z - 0.5, 4 * q, cloud);
    }
    // 風の線
    if (open < 0.6) {
      const xs = [[-20, 4], [4, -20], [-4, 18], [18, -4], [-14, -14], [13, 13]];
      for (let k = 0; k < 6; k++) {
        const z = -6 + ((t * 3 + k * 11) % 48);
        path([[xs[k][0], xs[k][1], z], [xs[k][0], xs[k][1], z + 7]], ink("#67b0f2"));
      }
    }
    if (t >= 22 && t < 28) { spark(P(-22, 6, mz + 46), 3, ink("#ffd84a")); spark(P(6, -22, mz + 46), 3, ink("#ffd84a")); }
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
return skydiving_iso;
},
function(){
const ayu_shioyaki_iso = (() => {
  // 串打ちの鮎の塩焼き　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 59, K = 0.761;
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

  const back = ramp("#5e6480", 0.5), side = ramp("#8c94ac", 0.55), silver = ramp("#e8eef8", 0.5), yellow = ramp("#ffd84a", 0.4), fin = ramp("#eeb02c", 0.45), spot = ramp("#3a3a52"),
    coal = ramp("#3c2c44", 0.45), ember = flat("#f0862a"), ember2 = flat("#ffd84a"), red = flat("#d02432"), rim = ramp("#5e6480"), sand = ramp("#bcc4d6"), skewer = ramp("#d09a58"), eyeW = ramp("#ffd84a", 0.3), eye = flat("#251728"), oil = ramp("#ffd84a", 0.3);

  function build(t, ph) {
    // 炭火の皿
    cyl(0, 0, -2, 4, 25, 27, rim, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? (Math.hypot(lx, ly) > 24 ? rim : sand) : rim);
    const coals = [[14, 2], [2, 14], [15, -11], [-11, 15], [12, 13], [-2, -16], [-16, -2], [-13, -13]];
    coals.forEach(([x, y], i) => {
      const hot = (Math.floor(t / 4) + i * 3) % 4;
      ell(x, y, 5.6, 5.4, 5, 3.6, coal, (lx, ly, lz) => Math.sin(lx * 1.3 + i) + Math.sin(ly * 1.5) + Math.sin(lz * 1.9) > 1.25 ? (hot > 1 ? ember : hot ? red : ember2) : coal);
    });
    // 串
    cyl(0, 0, 3, 24, 1.4, 1.4, skewer);
    // 波打つ鮎（画面の左右にうねる）
    const sway = z => Math.sin((z - 16) / 46 * TAU * 1.05) * 7;
    const at = z => [sway(z) * 0.71, -sway(z) * 0.71, z];
    const rad = z => { const u = (60 - z) / 40; return u < 0.25 ? 3 + u * 22 : Math.max(2.2, 8.5 - (u - 0.25) * 8.4); };
    for (let z = 22; z <= 60; z += 2.2) {
      const p = at(z), r = rad(z);
      ell(p[0], p[1], z, r, r, 3.6, silver, (lx, ly, lz) => {
        const s = sway(lz) * 0.71, u = ((lx - s) - (ly + s)) / (rad(Math.max(22, Math.min(60, lz))) * 1.42);
        if (u < -0.45) return ((Math.floor(lx + lz * 2) % 7) + 7) % 7 === 0 ? spot : back;
        if (u < -0.12) return side;
        if (u > 0.08 && u < 0.34 && lz > 30 && lz < 50) return yellow;
        return silver;
      });
    }
    // 尾びれ・背びれ（画面に向けた薄い板）
    const tl = at(23), d = at(42), pf = at(45);
    const lat = v => (v[1] - v[0]) * 0.707;
    xf(Rz(Math.PI / 4));
    const fan = (pts, mat) => prism(pts, -1, 1, 0, mat);
    const ty = lat(tl);
    fan([[ty - 2.5, 25], [ty + 1, 23], [ty - 11, 9], [ty - 6, 19]], fin);
    fan([[ty + 2.5, 25], [ty - 1, 23], [ty + 11, 10], [ty + 6, 20]], fin);
    fan([[lat(d) + 5, 48], [lat(d) + 14, 41], [lat(d) + 5, 37]], fin);
    fan([[lat(pf) - 4, 46], [lat(pf) - 12, 36], [lat(pf) - 4, 41]], fin);
    xf();
    // 顔
    const h = at(55), rr = rad(55);
    const e = [h[0] + rr * 0.66, h[1] + rr * 0.66, 55.5];
    ball(e[0], e[1], e[2], 2.8, eyeW);
    const ep = P(e[0] + 2, e[1] + 2, e[2] + 1.4);
    dot(ep, OUT); dot(ep, OUT, 1, 0); dot(ep, OUT, 0, 1); dot(ep, OUT, 1, 1); dot(ep, WHITE);
    const g = at(50);
    path([[g[0] + 1, g[1] + 10, 53], [g[0] + 6, g[1] + 6, 49], [g[0] + 8, g[1], 50]], ink("#5e6480"));
    // 串の先
    const top = at(60);
    rod([top[0], top[1], 61], [top[0] - 1, top[1] + 1, 68], 1.3, 0.6, skewer);
    const mid = at(33);
    rod([mid[0] + 4, mid[1] + 6, 30], [mid[0] + 9, mid[1] + 10, 34], 1.4, 1.4, skewer);
    // 塩
    const salt = [58, 49, 44, 40, 33, 27, 24, 52, 36];
    salt.forEach((z, i) => {
      const p = at(z), r = rad(z), off = ((i * 5) % 7 - 3) / 4;
      const s = P(p[0] + r * (0.68 + off * 0.3), p[1] + r * (0.68 - off * 0.3), z + 1);
      dot(s, WHITE); dot(s, WHITE, 1, 0);
      if ((t + i * 5) % 24 < 4) spark(s, 2, ink("#fff3a0"));
    });
    // 滴る脂
    const u = (t % 16) / 16, dp = at(31);
    const ox = dp[0] + 8, oy = dp[1] + 4;
    if (u < 0.35) ball(ox, oy, 31 - u * 6, 1.6, oil);
    else ell(ox, oy, 31 - (u - 0.35) * 36, 1.4, 1.4, 2.2, oil);
    // 煙
    for (let k = 0; k < 2; k++) {
      const o = k ? P(16, -12, 8) : P(-12, 16, 8);
      for (let i = 0; i < 34; i++) {
        if ((i + k * 7 - Math.floor(t * 2 / 3) + 96) % 16 > 10) continue;
        const x = o[0] + Math.sin(i * 0.3 - ph * 3 + k * 2) * (1.2 + i * 0.07), y = o[1] - i;
        dot([x, y], ink("#8c94ac")); dot([x, y], ink("#bcc4d6"), 1, 0);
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
return ayu_shioyaki_iso;
},
function(){
const air_cannon_box_iso = (() => {
  // 段ボール空気砲　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 37, OY = 45, K = 0.544;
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

  const card = ramp("#d09a58", 0.5), cardLt = ramp("#d8b072", 0.45), cardDk = ramp("#a86a36"), tape = ramp("#eeb02c", 0.4), label = ramp("#f2dcaa", 0.35), hole = flat("#251728"), holeRim = flat("#4a2418"), ink1 = ramp("#7a4224"),
    skin = ramp("#f8c49a", 0.36), sleeve = ramp("#3b7ad6"), paper = ramp("#e8eef8", 0.4), red = ramp("#ec3d3c"), wood = ramp("#a86a36"), smoke = ramp("#e8eef8", 0.34), mat = ramp("#8c94ac", 0.45);

  function build(t, ph) {
    const hit = t >= 4 && t < 10, squash = hit ? (t < 7 ? 2.4 : 1.2) : 0;
    const fly = t >= 8 ? (t - 8) / 20 : -1;
    let tilt = 0;
    if (t >= 27 && t < 33) tilt = (t - 26) / 6; else if (t >= 33 && t < 40) tilt = 1; else if (t >= 40) tilt = 1 - (t - 39) / 9;
    box(-32, -14, -3, 42, 16, 0, mat);
    // 段ボール箱
    const y1 = 13 - squash;
    box(-28, -13, 0, -2, y1, 27, card, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(ly) < 3 ? tape : Math.abs(ly) < 3.8 ? cardDk : cardLt;
      if (nx > 0.5) {
        const d = Math.hypot(ly, lz - 14);
        if (d < 7) return hole;
        if (d < 8.6) return holeRim;
        return lz > 23 && Math.abs(ly) < 3 ? tape : cardDk;
      }
      if (lx > -23 && lx < -15 && lz > 14 && lz < 23) return label;
      if (Math.abs(lx + 20 - Math.abs(lz - 8) * -0.8) < 0.8 && lz > 4 && lz < 11) return ink1;
      if (lz > 3 && lz < 4.4 && lx > -24 && lx < -12) return ink1;
      return card;
    });
    box(-28, -13, 27, -24, y1, 29, cardLt);
    // 叩く手（手前左の面を叩く）
    const gap = t < 4 ? 9 - t * 2.2 : hit ? 0 : t < 16 ? (t - 10) * 1.3 + 2 : 9;
    const hy = 13 + 3 + Math.max(0, gap) - squash;
    ell(-11, hy, 15, 5.5, 3, 7, skin);
    ball(-7, hy + 0.5, 20, 2.6, skin);
    chain([[-13, hy + 1, 10], [-19, hy + 7, 4]], 3.4, 3.8, sleeve);
    if (hit) for (const q of [[[-2, 14, 25], [3, 15, 29]], [[-2, 15, 15], [4, 17, 15]], [[-17, 14, 27], [-20, 15, 32]]]) { path(q, ink("#d02432")); path(q.map(p => [p[0], p[1], p[2] + 1]), WHITE); }
    // 紙の的
    const px = 34;
    box(px - 4, -5, 0, px + 4, 5, 3, wood);
    xf(Ry(tilt * 1.35), [px, 0, 3]);
    cyl(px, 0, 3, 18, 1.4, 1.4, wood);
    const face = [0.62, 0.78, 0];
    const n = face.map(v => v / Math.hypot(face[0], face[1]));
    rod([px - n[0], -n[1], 24], [px + n[0] * 1.6, n[1] * 1.6, 24], 10, 10, paper, (lx, ly, lz) => {
      const d = Math.hypot(lx, ly);
      return d > 8.8 ? paper : d > 6.2 ? red : d > 3.8 ? paper : d > 1.6 ? red : paper;
    });
    xf();
    // 煙の輪
    if (fly >= 0 && fly <= 1) {
      const x = 2 + fly * 25, R = 6 + fly * 6.5;
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * TAU + fly * 2;
        ball(x, Math.cos(a) * R, 14 + fly * 7 + Math.sin(a) * R, 2.2 + fly * 0.9 + (k % 2) * 0.6, smoke);
      }
    }
    if (t >= 28 && t < 44) {
      const k = (t - 28) / 16;
      for (let i = 0; i < 3; i++) ball(24 + i * 6 - k * 3, -4 + i * 3, 34 + k * 10 - i * 2, 2.8 * (1 - k) + 0.7, smoke);
    }
    if (t >= 27 && t < 34) spark(P(30, 0, 38), 3, ink("#ffd84a"));
    if (t < 4 || t > 34) {
      const k = (t % 12) / 12;
      ball(1 + k * 9, 0, 14 + k * 6, 2.2, smoke);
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
return air_cannon_box_iso;
},
function(){
const crochet_shawl_iso = (() => {
  // かぎ編みの三角ショール　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 60, K = 0.913;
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

  const knit = ramp("#8860bc", 0.52), knitLt = ramp("#bc96e4", 0.5), knitDk = ramp("#563a8c"), petal = ramp("#ffc2d4", 0.4), core = ramp("#33205a"), gold = ramp("#eeb02c", 0.4), gem = ramp("#f48aac", 0.3),
    form = ramp("#f2dcaa", 0.45), wood = ramp("#a86a36"), woodDk = ramp("#7a4224");

  function build(t, ph) {
    // 肩を掛ける台（トルソー）
    cyl(0, 0, 0, 3, 13, 12, woodDk);
    cyl(0, 0, 3, 16, 2.6, 2.6, wood);
    cyl(0, 0, 12, 41, 15.4, 15.6, form);
    ell(0, 0, 41, 15.6, 15.6, 7.8, form);
    cyl(0, 0, 44, 52, 5.4, 5, form);
    ell(0, 0, 53, 6.4, 6.4, 3, wood);
    // 正面（斜め手前）からの角度に応じて下端が上がる三角形の掛け布
    const FRONT = Math.PI / 4;
    const da = (x, y) => Math.abs(Math.atan2(Math.sin(Math.atan2(y, x) - FRONT), Math.cos(Math.atan2(y, x) - FRONT)));
    const low = a => 9 + Math.min(1, a / 1.25) * 34;
    const rad = z => z > 41 ? 17 * Math.sqrt(Math.max(0.12, 1 - Math.pow((z - 41) / 9, 2))) : 17 + (41 - z) * 0.08;
    const knitting = (lx, ly, lz) => {
      const a = da(lx, ly), edge = lz - low(a);
      if (edge < 0 || lz > 44.5 + Math.min(1, a / 0.9) * 4) return null;
      if (lz > 42.5 + Math.min(1, a / 0.9) * 4) return Math.floor(Math.atan2(ly, lx) * 9) % 2 ? knitLt : knit;
      if (edge < 2) return knitLt;
      const s = Math.atan2(Math.sin(Math.atan2(ly, lx) - FRONT), Math.cos(Math.atan2(ly, lx) - FRONT)) * 17;
      const row = Math.floor((lz - 8) / 7.5), u = ((s + (row % 2) * 4.6 + 200) % 9.2) - 4.6, v = ((lz - 8) % 7.5) - 3.75;
      const d = Math.hypot(u, v);
      if (d < 1.1) return core;
      if (d < 3.1 && (Math.abs(u) > 0.7 || Math.abs(v) > 0.7)) return petal;
      return (Math.floor(s + lz) % 4 + 4) % 4 === 0 ? knitDk : knit;
    };
    for (let z = 10; z < 41; z += 31) cyl(0, 0, z, 41, rad(z), rad(41), knit, (lx, ly, lz, nx, ny, nz) => nz > 0.9 ? null : knitting(lx, ly, lz));
    ell(0, 0, 41, 17, 17, 9, knit, (lx, ly, lz) => lz < 41 ? null : knitting(lx, ly, lz));
    // 房（風で順に揺れる）
    const angles = [-1.2, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.2];
    angles.forEach((a, i) => {
      const s = Math.sin(ph * 2 - i * 0.6) * 2.2;
      const z = low(Math.abs(a)) + 0.6, r = rad(Math.min(41, z)) + 0.8;
      const x = Math.cos(a + FRONT) * r, y = Math.sin(a + FRONT) * r;
      const k = [x + s * 0.5 + Math.cos(a + FRONT), y - s * 0.5 + Math.sin(a + FRONT), z - 3];
      rod([x, y, z], k, 0.8, 0.8, knitDk);
      ball(k[0], k[1], k[2], 1.8, knitLt);
      rod(k, [k[0] + s * 0.6, k[1] - s * 0.6, k[2] - 5], 1.1, 2, i % 2 ? knit : knitLt);
    });
    // 留めピン
    const pr = rad(35) + 0.6, px = Math.cos(FRONT) * pr, py = Math.sin(FRONT) * pr;
    rod([px + 5, py - 5, 37], [px - 5, py + 5, 34], 1, 1, gold);
    ball(px + 0.6, py + 0.6, 35.6, 3.6, gold);
    ball(px + 2.8, py + 2.8, 37, 1.8, gem);
    const k = t % 24;
    if (k < 9) spark(P(px + 4, py + 3, 38), k < 3 || k > 5 ? 2 : 4, ink("#fff3a0"));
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
return crochet_shawl_iso;
},
function(){
const patient_lift_iso = (() => {
  // 介護用の移乗リフト　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 59, K = 0.685;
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

  const steel = ramp("#bcc4d6", 0.58), steelDk = ramp("#8c94ac"), blue = ramp("#3b7ad6"), arm = ramp("#67b0f2", 0.55), tire = ramp("#3c2c44", 0.4), black = ramp("#3a3a52"),
    sling = ramp("#1f9490", 0.5), slingLt = ramp("#5cd0bc", 0.45), slingDk = ramp("#125a60"), cushion = ramp("#f48aac", 0.34), cushionLt = ramp("#ffc2d4", 0.34), strap = ramp("#d8b072"), on = flat("#b4ea6c"), off = flat("#329a48"), green = ink("#6cc450");

  function build(t, ph) {
    const up = 0.5 - 0.5 * Math.cos(ph);
    // 車輪付きの脚（左右に開いた二本）
    box(-26, -18, 6, -18, 18, 11, steel);
    for (const s of [-1, 1]) {
      box(-24, s * 15 - 2.6, 6, 28, s * 15 + 2.6, 10, steel);
      for (const x of [-22, 24]) {
        rod([x, s * 15 - 3, 4.6], [x, s * 15 + 3, 4.6], 4.6, 4.6, tire, (a, b, c, nx, ny, nz) => nz > 0.5 && Math.hypot(a, b) < 1.8 ? steel : tire);
        box(x - 2, s * 15 - 2, 7, x + 2, s * 15 + 2, 11.6, steelDk);
      }
    }
    // 支柱と昇降の箱
    box(-27, -5, 10, -17, 5, 22, blue);
    ball(-16.6, 0, 18, 2.2, t % 12 < 7 ? on : off);
    cyl(-22, 0, 20, 52, 4, 4, steel);
    chain([[-24, 0, 52], [-30, 0, 55]], 1.8, 1.8, black);
    rod([-30, -7, 55], [-30, 7, 55], 2, 2, black);
    // 腕
    const px = -22, pz = 50, ex = 10, ez = 46 + up * 15;
    rod([-20, 0, 25], [-8, 0, 34 + up * 5], 3.4, 3.4, blue);
    rod([-9, 0, 34 + up * 5], [-4, 0, 48 + up * 6], 2.4, 2.4, steelDk);
    rod([px, 0, pz], [ex, 0, ez], 3.6, 3.2, arm);
    ball(px, 0, pz, 4.6, steelDk);
    // 吊り金具
    const sw = Math.sin(ph * 2) * 1.4;
    const hx = ex + sw, hz = ez - 8;
    rod([ex, 0, ez], [hx, 0, hz], 1.4, 1.4, steelDk);
    rod([hx, -14, hz - 1], [hx, 14, hz - 1], 1.9, 1.9, steel);
    ball(hx, -14, hz - 1, 2.4, black); ball(hx, 14, hz - 1, 2.4, black);
    // 布の吊り具
    const sz = hz - 19 - Math.sin(ph * 4) * 0.8;
    for (const s of [-1, 1]) {
      path([[hx, s * 14, hz - 2], [hx - 8, s * 11, sz + 2]], ink("#b87a18"));
      path([[hx, s * 14, hz - 2], [hx + 8, s * 11, sz + 2]], ink("#b87a18"));
    }
    ell(hx, 0, sz + 1, 11, 13.6, 10, sling, (lx, ly, lz) => {
      if (lz > sz + 1.4 - Math.abs(ly) * -0.12) return null;
      if (lz > sz - 0.8) return slingLt;
      return Math.abs(ly) > 8.4 ? slingDk : sling;
    });
    // クッション
    const fl = Math.sin(ph * 4);
    ell(hx, 0, sz + 1.8 + fl * 0.8, 8.6, 10.6, 4.6 + fl * 0.5, cushion, (lx, ly, lz) => Math.hypot(lx - hx, ly) < 2 ? cushion : lz > sz + 4.6 + fl ? cushionLt : cushion);
    // 上下の矢印
    const rising = t < 24, o = P(-4, 22, 33);
    const ay = o[1] - (t % 8 < 4 ? 0 : 1) * (rising ? 1 : -1);
    for (let i = 0; i < 4; i++) {
      line([o[0] - i, ay + (rising ? i : -i)], [o[0] + i, ay + (rising ? i : -i)], green);
    }
    line([o[0], ay + (rising ? 4 : -4)], [o[0], ay + (rising ? 8 : -8)], green);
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
return patient_lift_iso;
},
function(){
const velvet_worm_iso = (() => {
  // ビロードのカギムシ　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 36, OY = 49, K = 0.706;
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

  const skin = ramp("#8860bc", 0.52), skinDk = ramp("#563a8c"), skinLt = ramp("#bc96e4", 0.5), blue = ramp("#3b7ad6", 0.55), leaf = ramp("#6cc450"), leafDk = ramp("#329a48"), eye = flat("#251728"), blush = ramp("#d85484");

  function build(t, ph) {
    // 足もとの葉
    ell(0, 0, -1, 36, 19, 2.6, leaf, (lx, ly) => Math.abs(ly) < 1 || Math.abs((Math.abs(ly) * 1.4 + lx + 100) % 11 - 5) < 0.7 ? leafDk : leaf);
    const N2 = 18, spine = [];
    for (let i = 0; i <= N2; i++) {
      const u = i / N2;
      spine.push([-27 + u * 43, Math.sin(u * 6 - 1.2) * 7 + Math.sin(u * 7 - ph * 2) * 1.2, 9 + Math.pow(u, 3) * 14 + Math.sin(u * 7 - ph * 2) * 1.4]);
    }
    const rad = i => 3 + Math.min(1, i / 6) * 4.6;
    const velvet = (lx, ly, lz) => {
      const h = ((Math.floor(lx * 0.9) * 7 + Math.floor(ly * 0.9) * 13 + Math.floor(lz * 0.9) * 5) % 23 + 23) % 23;
      return h === 0 ? skinLt : h === 3 ? blue : h === 7 ? skinDk : skin;
    };
    for (let i = 0; i < N2; i++) {
      rod(spine[i], spine[i + 1], rad(i), rad(i + 1), skin, velvet);
      ball(spine[i + 1][0], spine[i + 1][1], spine[i + 1][2], rad(i + 1), skin, velvet);
    }
    ball(spine[0][0], spine[0][1], spine[0][2], rad(0), skin);
    // 短い脚がたくさん
    for (let i = 1; i <= 15; i += 2) {
      const p = spine[i];
      for (const s of [-1, 1]) {
        const c = ph * 4 - i * 0.9 + (s > 0 ? 0 : Math.PI);
        const fx = p[0] + Math.sin(c) * 2.4, fz = 2.4 + Math.max(0, Math.cos(c)) * 2.6;
        const hip = [p[0], p[1] + s * rad(i) * 0.7, p[2] - rad(i) * 0.4], foot = [fx, p[1] + s * (rad(i) + 3.6), fz];
        rod(hip, foot, 3, 2.1, s > 0 ? skin : skinDk);
        ball(foot[0], foot[1], foot[2], 2.3, skinDk);
      }
    }
    // 頭と触角
    const h = spine[N2], hx = h[0] + 3, hy = h[1], hz = h[2] + 1;
    ball(hx, hy, hz, 9, skin, velvet);
    const w = Math.sin(ph * 3) * 3;
    for (const s of [-1, 1]) {
      chain([[hx + 1, hy + s * 4, hz + 7], [hx + 5 + w * 0.3, hy + s * 8, hz + 15], [hx + 9 + w, hy + s * 11 + w * s * 0.3, hz + 22]], 2, 1.2, skinLt);
      ball(hx + 9 + w, hy + s * 11 + w * s * 0.3, hz + 22, 2.3, skinLt);
      const e = [hx + 6.6, hy + s * 5.2, hz + 3.4];
      ball(e[0], e[1], e[2], 2.7, eye);
      dot(P(e[0] + 2, e[1] + 2, e[2] + 1.6), WHITE);
    }
    ball(hx + 7, hy + 6, hz - 2.6, 1.8, blush);
    path([[hx + 9, hy - 2, hz - 3], [hx + 9.4, hy, hz - 4.4], [hx + 9, hy + 2, hz - 3]], ink("#33205a"));
    // 白い糸
    const k = t % 24;
    if (k >= 4 && k < 18) {
      const len = Math.min(1, (k - 3) / 6), fade = k > 13 ? (k - 13) / 5 : 0;
      const o = P(hx + 9, hy, hz - 3);
      for (let n = 0; n < 2; n++) {
        for (let i = Math.floor(fade * 24); i <= len * 24; i++) {
          const u = i / 24;
          const x = o[0] + u * (n ? 7 : 11), y = o[1] + (n ? 1 : 0.25) * u * 16 + Math.sin(u * 14 + n * 3) * 1.8;
          dot([x, y], WHITE); dot([x, y], ink("#8c94ac"), 0, 1);
        }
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
return velvet_worm_iso;
}
]);
