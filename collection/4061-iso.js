window.pixelBatch("4061-iso",[
function(){
const moroccan_mint_tea_iso = (() => {
  // モロッコミントティー　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 55;
  const silver = R5("#4c5478", "#7c88ac", "#aebcd8", "#dce6f8", "#ffffff");
  const gold = R5("#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a");
  const teal = R5("#083440", "#0c4c5c", "#12788a", "#22a8ac", "#6ce0d0");
  const tea = R5("#8a3c08", "#c4660c", "#ee9418", "#ffbc3c");
  const glass = R5("#6888b4", "#9cc0e4", "#d4ecfc", "#ffffff");
  const leafc = R5("#0c3c20", "#14533a", "#238a48", "#4cbc54", "#92e470");
  const red = flat("#e8405a"), foam = flat("#fff4c8");

  function build(t, S, ph) {
    // 銀の盆
    S.cyl(0, 0, 0, 3, 23, 24.5, silver, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return silver;
      const r = Math.hypot(x, y);
      return r > 21.5 ? silver.slice(1).concat(silver[4]) : r > 19.5 ? silver.slice(0, 4).concat(silver[3]) : Math.abs(r - 15) < 0.7 ? gold : silver.slice(0, 1).concat(silver.slice(0, 4));
    });
    // ガラス杯（手前右）
    const gx = 8, gy = -4;
    const band = (x, y, z) => {
      const a = Math.atan2(x - gx, y - gy);
      if (Math.abs(a + 0.5) < 0.1 && z > 6 && z < 21) return flat("#ffffff");
      if (z < 6) return gold;
      if (z < 14) {
        const u = ((a * 4 / Math.PI + 8) % 1) - 0.5;
        if (z > 12.6 || z < 7.4) return gold;
        if (Math.abs(u) * 6 + Math.abs(z - 10) < 2.6) return Math.abs(u) * 6 + Math.abs(z - 10) < 0.9 ? red : gold;
        return teal;
      }
      return z < 20.5 ? tea : glass;
    };
    S.cyl(gx, gy, 3, 5, 6.5, 6.5, gold);
    S.cyl(gx, gy, 5, 23, 7.6, 10, tea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return band(x, y, z);
      const r = Math.hypot(x - gx, y - gy);
      return r > 8.6 ? gold : r > 7.6 ? glass : tea.slice(1).concat(tea[4]);
    });
    // ミント
    const s = Math.sin(ph * 2) * 0.1;
    S.over(true);
    const leaf = (az, el, len) => {
      S.rot(mul(Rz(az), Ry(-el)), [gx + 5, gy - 4, 23]);
      S.ell(gx + 5 + len / 2, gy - 4, 23, len / 2 + 0.6, 2.8, 1.3, leafc, (x, y) => (Math.abs(y - gy + 4) < 0.45 ? leafc.slice(1).concat(leafc[4]) : leafc));
      S.rot();
    };
    leaf(-0.9 + s, 0.8, 10);
    leaf(0.3 - s, 0.45, 9);
    leaf(-2.2 + s, 0.9, 8);
    S.over(false);
    // 傾けて注ぐ銀のポット（左の高い位置）
    const bob = Math.sin(ph) * 1.2;
    const px0 = -8, py0 = 6, pz = 35 + bob;
    const tilt = 0.3 + Math.sin(ph) * 0.05;
    const M = mul(Rz(-0.62), Ry(tilt));
    S.rot(M, [px0, py0, pz]);
    S.ell(px0, py0, pz, 8.6, 8.6, 8, silver, (x, y, z) => (z > pz - 1.4 && z < pz + 0.8 ? gold : silver));
    S.cyl(px0, py0, pz - 10, pz - 7, 6, 4.5, silver);
    S.cyl(px0, py0, pz + 6.5, pz + 11, 6, 1.6, silver);
    S.ball(px0, py0, pz + 12, 2, gold);
    S.chain([[px0 - 8, py0, pz + 4], [px0 - 13, py0, pz + 2], [px0 - 13, py0, pz - 4], [px0 - 7, py0, pz - 5]], 1.5, 1.5, silver);
    S.chain([[px0 + 6, py0, pz - 3], [px0 + 11, py0, pz + 1], [px0 + 15, py0, pz + 3]], 2.4, 1.1, silver);
    const tip = world(px0 + 15.6, py0, pz + 3);
    S.rot();
    // 注がれる茶
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const k = i / 16;
      pts.push([tip[0] + (gx - tip[0]) * k, tip[1] + (gy - tip[1]) * k, tip[2] + (23 - tip[2]) * k * k]);
    }
    S.over(true);
    S.chain(pts, 1, 1.2, tea, null, 1);
    S.over(false);
    for (let i = 0; i < 16; i++) {
      if (((i - t) % 5 + 5) % 5 === 0) { S.dot(pts[i][0], pts[i][1], pts[i][2], foam[0], 1005); S.dot(pts[i][0], pts[i][1], pts[i][2] - 1, tea[3], 1005); }
    }
    // 泡
    for (let i = 0; i < 9; i++) {
      const k = (t + i * 7) % 24;
      if (k >= 18) continue;
      const a = i * 2.3, r = 2 + (i * 3) % 5;
      const x = gx + Math.cos(a) * r, y = gy + Math.sin(a) * r, z = 23.5 + (k < 12 ? 1 : 0);
      S.dot(x, y, z, foam[0], 4);
      if (i % 3 === 0 && k < 12) { S.dot(x + 0.7, y - 0.7, z, WHITE, 4); S.dot(x, y, z + 1, foam[0], 4); }
    }
    // 湯気
    for (let i = 0; i < 2; i++) {
      const k = ((t + i * 24) % 48) / 48;
      const x = 58 + i * 8 + Math.sin(k * 9) * 2, y = 30 - k * 18;
      for (let j = 0; j < 4; j++) S.pix(x + Math.sin(k * 9 + j * 0.6) * 1.2, y - j, C("#f4f0ff"));
    }
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moroccan_mint_tea_iso;
},
function(){
const vanilla_milkshake_iso = (() => {
  // ミルクシェイク　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 64;
  const cream = R5("#c8965c", "#e8bc7c", "#f8dca0", "#fff0c4", "#fffbe8");
  const white = R5("#a8a4c4", "#c6c4dc", "#e6e6f4", "#fbfaff", "#ffffff");
  const glass = R5("#5878a8", "#8cb4dc", "#c8e4f8", "#ffffff");
  const red = R5("#64101f", "#a3162a", "#e0283c", "#ff5a5c", "#ffa0a0");
  const straw = R5("#8c1c38", "#b82c48", "#e8405a", "#ff7c8c");
  const stem = R5("#24401c", "#35602a", "#4a7c28", "#78b040");

  function build(t, S, ph) {
    // 足つきの台
    S.cyl(0, 0, 0, 2.5, 11, 10, glass);
    S.cyl(0, 0, 2.5, 4, 9, 3, glass);
    S.cyl(0, 0, 4, 11, 2.8, 2.8, glass);
    S.ball(0, 0, 7.5, 3.9, glass);
    S.rot([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], [0, 0, -3]); // 脚から上を少し下げる
    // 波形グラス
    const flute = (x, y, z) => {
      const a = Math.atan2(x, y);
      if (Math.abs(a + 0.5) < 0.08 && z > 16 && z < 32) return flat("#ffffff");
      if (z < 13) return glass;
      const f = Math.cos(a * 11);
      return f < -0.7 ? cream.slice(0, 1).concat(cream.slice(0, 4)) : f > 0.8 ? cream.slice(1).concat(cream[4]) : cream;
    };
    S.cyl(0, 0, 10, 18, 5.5, 10.5, cream, flute);
    S.cyl(0, 0, 18, 30, 10.5, 13.6, cream, flute);
    S.cyl(0, 0, 30, 33, 14.6, 15.2, glass, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.hypot(x, y) < 13.6 ? cream : glass));
    // 流れるしずく
    const d = (t % 48) / 48;
    for (let z = 30; z > 30 - d * 9; z -= 1) S.ball(Math.sin(-0.15) * (13.8 - (30 - z) * 0.25), Math.cos(-0.15) * (13.8 - (30 - z) * 0.25), z, z - 1 > 30 - d * 9 ? 1.1 : 1.5, cream.slice(2).concat(cream[4], cream[4]));
    // 縞ストロー
    const sbase = [3, -5, 34], stip = [7, -14, 54];
    S.chain([sbase, stip], 1.9, 1.9, straw, (x, y, z) => (Math.floor(z / 3.4) % 2 ? white : straw), 0.8);
    // 段々の白いホイップ
    const swirl = (z, r, h, turn) => {
      S.ell(0, 0, z, r * 0.8, r * 0.8, h, white);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + turn;
        S.ball(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, z, r * 0.34, white);
      }
    };
    swirl(34.5, 13.4, 4, 0);
    swirl(39, 9.8, 4, 0.4);
    swirl(43, 6.4, 3.6, 0.8);
    S.ball(0, 0, 46, 2.6, white);
    // ぷるんと揺れるさくらんぼ
    const jig = Math.sin(ph * 3) * 1.5;
    const cx = -1 + jig * 0.7, cy = 2 - jig * 0.7, cz = 50 - Math.abs(jig) * 0.3;
    S.over(true);
    S.chain([[cx + 1, cy - 1, cz + 3], [cx + 3, cy - 3, cz + 7], [cx + 6, cy - 4, cz + 8 + Math.abs(jig) * 0.4]], 0.8, 0.7, stem);
    S.ell(cx, cy, cz, 4.3, 4.3, 4, red);
    S.over(false);
    S.dot(cx - 1, cy + 1, cz + 3, WHITE, 1010);
    S.dot(cx - 2, cy + 1, cz + 2, red[4], 1010);
    if (t % 24 < 8) S.spark(13, 17, t % 24 < 4 ? 1 : 2, WHITE, C("#ffcb3d"));
    if ((t + 12) % 24 < 8) S.spark(66, 40, 2, WHITE, C("#ff90bc"));
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vanilla_milkshake_iso;
},
function(){
const blooming_tea_iso = (() => {
  // 工芸茶　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 61;
  const glass = R5("#5878a8", "#8cb4dc", "#c8e4f8", "#ffffff");
  const gold = R5("#b86c10", "#d88c18", "#eeac2c", "#f8c84c", "#ffe080");
  const leafc = R5("#0c2414", "#143c24", "#24602c", "#3c8838", "#70b048");
  const red = R5("#8c1430", "#c8243c", "#f04c50", "#ff8c80");
  const white = R5("#c8b8c8", "#dcccdc", "#ecdce8", "#fff4f8", "#ffffff");
  const yellow = R5("#c87808", "#f0a818", "#ffd840", "#fff8a0");
  const wood = R5("#3c2010", "#5a3018", "#8a5028", "#b87a3c");
  const foam = flat("#fffbe0"), shine = flat("#ffffff");
  const air = flat("#d4ecfc"), edge = flat("#a4c8ec"), dome = R5("#5878a8", "#7ca0cc", "#a4c8ec", "#c8e4f8", "#ffffff");

  function build(t, S, ph) {
    const open = 0.5 - 0.5 * Math.cos(ph), sway = Math.sin(ph * 2) * 0.8;
    // 木の台
    S.cyl(0, 0, 0, 3.5, 17, 17, wood);
    S.cyl(0, 0, 3.5, 6, 13, 13, wood);
    // 取っ手と注ぎ口
    S.chain([[15, -5, 35], [22, -8, 34], [23, -8, 21], [16, -5, 14]], 2, 2, glass);
    S.chain([[-15, 6, 17], [-21, 8, 27], [-23, 9, 34]], 3, 1.6, glass);
    // 透明な丸いポットと金色の湯
    S.ell(0, 0, 23, 19, 19, 18, gold, (x, y, z) => {
      const nx = x / 19, ny = y / 19, nz = (z - 23) / 18;
      const rim = (nx + ny + nz) / 1.732;
      if (rim < 0.42) return z > 33 ? edge : glass;
      const surf = 34 + Math.sin((x - y) * 0.28 + ph * 2) * 0.6;
      if (z > surf) return air;
      if (z > surf - 1.3) return flat("#fff4b0");
      return Math.hypot(x + 4, y - 4, z - 26) < 17 ? gold.slice(1).concat(gold[4]) : gold;
    });
    // ふた
    S.cyl(0, 0, 39.5, 42, 11, 10, dome);
    S.ell(0, 0, 42, 7.5, 7.5, 3, dome);
    S.ball(0, 0, 46.5, 3.2, dome);
    // 中の茶葉の玉と開く花
    const c = [8, 8, 0];
    S.over(true);
    S.ell(c[0], c[1], 14, 6.4, 6.4, 4.6, leafc);
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7;
      S.chain([[c[0], c[1], 14], [c[0] + Math.cos(a) * 9, c[1] + Math.sin(a) * 9, 16 + (i % 2) * 2]], 1.6, 0.7, leafc);
    }
    const petal = (a, len, lift, mat, w) => {
      const r = len * (0.4 + open * 0.6), h = lift * (1.25 - open * 0.45);
      const tip = [c[0] + Math.cos(a) * r + sway * 0.7, c[1] + Math.sin(a) * r - sway * 0.7, 17 + h];
      const mid = [c[0] + Math.cos(a) * r * 0.55, c[1] + Math.sin(a) * r * 0.55, 17 + h * 0.45];
      S.chain([[c[0], c[1], 17], mid], 1.4, w, mat);
      S.chain([mid, tip], w, 0.8, mat);
    };
    for (let i = 0; i < 7; i++) petal(i * Math.PI * 2 / 7 + 0.2, 11, 11, red, 2.3);
    for (let i = 0; i < 4; i++) petal(i * Math.PI / 2 + 0.7, 6, 13, white, 1.9);
    S.ball(c[0] + sway * 0.4, c[1] - sway * 0.4, 25, 2.6, yellow);
    S.over(false);
    // 昇る泡
    for (let i = 0; i < 7; i++) {
      const k = ((t + i * 8) % 24) / 24;
      const x = 27 + (i * 11) % 29 + Math.sin(k * 7 + i), y = 48 - k * 16 - (i % 3) * 2;
      S.pix(x, y, foam[0]);
      if (i % 2) { S.pix(x + 1, y, C("#fff4b0")); S.pix(x, y + 1, C("#fff4b0")); }
    }
    // ガラスの光
    for (let z = 19; z < 33; z++) {
      const k = Math.sqrt(1 - ((z - 23) / 18) ** 2) * 19, a = -0.42;
      S.dot(Math.sin(a) * k, Math.cos(a) * k, z, shine[0], 1100);
      if (z > 24 && z < 30) S.dot(Math.sin(a + 0.1) * k, Math.cos(a + 0.1) * k, z, C("#fff8d0"), 1100);
    }
    if (t % 24 < 8) S.spark(68, 15, t % 24 < 4 ? 1 : 2, WHITE, C("#ffcb3d"));
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blooming_tea_iso;
},
function(){
const christmas_tree_iso = (() => {
  // クリスマスツリー　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 68;
  const pine = R5("#08301e", "#0e4a2a", "#186a34", "#2a8c3e", "#50b04c");
  const wood = R5("#3a1c0c", "#4a2814", "#7a4622", "#a86a34");
  const red = R5("#7c0c20", "#c01c30", "#f0404a", "#ffa0a0");
  const gold = R5("#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a");
  const lights = ["#ff5a6a", "#ffe466", "#5ae0ff", "#ff8cf0", "#b0ff6a"];

  function build(t, S, ph) {
    // 鉢
    S.cyl(0, 0, 0, 7, 7.5, 9.5, red, (x, y, z) => (Math.abs(z - 3.5) < 1.1 ? gold : red));
    S.cyl(0, 0, 7, 9, 10.4, 10.4, red);
    S.cyl(0, 0, 9, 14, 3.6, 3.6, wood);
    // 三段のもみの木
    const layers = [[12, 30, 21], [24, 42, 16.5], [36, 53, 11.5]];
    layers.forEach(([z0, z1, r]) => {
      S.cyl(0, 0, z0, z1, r, 1, pine, (x, y, z) => {
        const a = Math.atan2(x, y);
        if (z < z0 + 2.6 * (1 - Math.abs(Math.sin(a * 6)))) return null;
        const n = Math.sin(a * 13 + z * 1.1) + Math.sin(a * 7 - z * 1.7);
        return n > 1.1 ? pine.slice(1).concat(pine[4]) : n < -1.1 ? pine.slice(0, 1).concat(pine.slice(0, 4)) : pine;
      });
    });
    const radius = z => { const l = z < 26 ? layers[0] : z < 38 ? layers[1] : layers[2]; return l[2] + (1 - l[2]) * (z - l[0]) / (l[1] - l[0]); };
    const at = (a, z, out = 0) => [Math.sin(a) * (radius(z) + out), Math.cos(a) * (radius(z) + out), z];
    // 赤と金の飾り玉
    [[-0.5, 16, 0], [0.55, 18, 1], [1.6, 15, 0], [2.1, 20, 1], [-1.0, 21, 1], [0.05, 27.5, 1], [1.15, 28, 0], [-0.75, 30, 0], [1.9, 31, 1], [0.6, 39, 0], [-0.35, 41, 1], [1.5, 42, 1]].forEach(q => {
      const p = at(q[0], q[1], 0.8);
      S.ball(p[0], p[1], p[2], 2.5, q[2] ? gold : red);
      S.dot(p[0] - 0.8, p[1] + 0.8, p[2] + 1.6, WHITE, 3);
    });
    // らせんの電飾（色が順に変わる）
    let n = 0;
    for (const [z0, z1, a0] of [[18, 23, -1.0], [31, 36, -1.0], [43, 46, -0.9]]) {
      for (let i = 0; i <= 12; i++) {
        const k = i / 12, p = at(a0 + k * 2.9, z0 + (z1 - z0) * k - Math.sin(k * Math.PI) * 2, 1.2);
        if (i % 2) { S.dot(p[0], p[1], p[2], C("#c8a848")); continue; }
        const c = C(lights[(n + Math.floor(t / 6)) % 5]);
        const q = S.proj(p[0], p[1], p[2]);
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) S.pix(q[0] + dx, q[1] + dy, dx + dy ? c : WHITE);
        if ((t + n * 5) % 16 < 4) for (const [dx, dy] of [[-1, 0], [2, 1], [0, -1], [1, 2]]) S.pix(q[0] + dx, q[1] + dy, c);
        n++;
      }
    }
    // 頂の立体の星
    const cz = 55.5;
    const P = (a, r) => [Math.cos(a) * r, cz + Math.sin(a) * r];
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + i * Math.PI * 2 / 5;
      S.ypr(-1.6, 1.6, [P(a, 9), P(a + Math.PI / 5, 4), [0, cz], P(a - Math.PI / 5, 4)], gold.slice(1).concat(gold[3]));
    }
    S.dot(-0.5, 2, cz + 0.5, WHITE, 4);
    const p = S.proj(0, 0, cz);
    if (t % 16 < 8) S.spark(p[0] + (t % 16 < 4 ? 8 : -8), p[1] - 4, 2, C("#fff9d0"), C("#ffcb3d"));
    [[10, 20, 0], [69, 24, 16], [9, 40, 32]].forEach(q => { if ((t + q[2]) % 48 < 16) S.spark(q[0], q[1], (t + q[2]) % 16 < 8 ? 1 : 2, WHITE, C("#9ec4ff")); });
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return christmas_tree_iso;
},
function(){
const maneki_neko_iso = (() => {
  // 招き猫　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 60;
  const white = R5("#a898b0", "#d0c4d4", "#efe8f0", "#fffaf4", "#ffffff");
  const orange = R5("#a04810", "#d86c18", "#f89428", "#ffbc58");
  const black = R5("#140c1c", "#1c1424", "#32283e", "#4c4058");
  const red = R5("#7c0c20", "#c01c30", "#f0404a", "#ff8c80");
  const gold = R5("#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a");
  const cushion = R5("#4c0410", "#6c0818", "#a01428", "#d42c3c", "#ff6c68");
  const pink = flat("#ff9aa0"), blush = flat("#ffaab4"), ink = C("#251728"), whisker = C("#6c5c78");

  function build(t, S, ph) {
    // 座布団と房
    S.ell(0, 0, 4, 20, 20, 4.4, cushion, (x, y, z) => (z > 6.8 && Math.hypot(x, y) < 14 ? cushion.slice(1).concat(cushion[4]) : cushion));
    for (const [x, y] of [[-14, 14], [14, -14], [14, 14]]) S.ball(x, y, 3, 2.6, gold);
    // しっぽ
    S.chain([[9, -10, 9], [15, -12, 14], [14, -12, 21]], 3.4, 2.8, orange, (x, y, z) => (z > 19.5 ? black : orange));
    // 胴と後ろ足
    S.ell(0, 0, 18, 12.5, 12, 12.5, white, (x, y, z) => (Math.hypot(x - 11, y + 2, z - 22) < 8 ? orange : Math.hypot(x - 8, y - 6, z - 9) < 6 ? black : white));
    S.ell(10, 6, 10, 5, 6, 3.6, white);
    S.ell(-6, 11, 10, 5, 6, 3.6, white);
    // 頭
    const F = 0.45, hz = 39, R = 13.5;
    const on = (az, dz, out = 0) => {
      const k = Math.sqrt(Math.max(0, 1 - (dz / 12) ** 2));
      return [Math.sin(az) * (R * k + out), Math.cos(az) * (R * k + out), hz + dz];
    };
    // 耳
    for (const [az, mat] of [[F - 1.15, orange], [F + 1.15, black]]) {
      const x = Math.sin(az) * 8.5, y = Math.cos(az) * 8.5;
      S.cyl(x, y, 46, 56, 5.2, 0.4, mat);
      S.line([x + Math.sin(F) * 3.4, y + Math.cos(F) * 3.4, 49], [x + Math.sin(F) * 1.6, y + Math.cos(F) * 1.6, 53], pink[0], 6);
      S.line([x + Math.sin(F) * 3.4 + 0.8, y + Math.cos(F) * 3.4 - 0.8, 49], [x + Math.sin(F) * 1.6, y + Math.cos(F) * 1.6, 53], pink[0], 6);
    }
    S.ell(0, 0, hz, R, R, 12, white, (x, y, z) => (Math.hypot(x + 10, y - 2, z - 47) < 9 ? orange : Math.hypot(x - 6, y + 8, z - 48) < 9 ? black : white));
    // 笑った目・鼻・口・ほっぺ・ひげ
    for (const d of [-1, 1]) {
      const az = F + d * 0.48;
      S.line(on(az - 0.17, -0.5, 0.3), on(az, 1.8, 0.3), ink, 4);
      S.line(on(az, 1.8, 0.3), on(az + 0.17, -0.5, 0.3), ink, 4);
      const b = on(F + d * 0.66, -4, -0.6);
      S.ball(b[0], b[1], b[2], 1.7, blush);
      for (const [z0, z1] of [[-3, -2], [-5, -5.6]]) S.line(on(F + d * 0.72, z0, 1), on(F + d * 1.25, z1, 4), whisker, 6);
    }
    const nose = on(F, -2.6, 0.4);
    S.ball(nose[0], nose[1], nose[2], 1.2, pink);
    S.line(on(F, -3.8, 0.4), on(F - 0.13, -5.4, 0.4), ink, 5);
    S.line(on(F, -3.8, 0.4), on(F + 0.13, -5.4, 0.4), ink, 5);
    // 首輪と鈴
    const sw = Math.sin(ph * 4) * 1.4;
    S.cyl(0, 0, 27.5, 30.5, 11.4, 10.4, red);
    const bx = Math.sin(F) * 13 + sw * 0.7, by = Math.cos(F) * 13 - sw * 0.7;
    S.over(true);
    S.ball(bx, by, 26, 3.2, gold);
    S.line([bx - 2, by + 2.4, 25.4], [bx + 2, by - 0.6, 25.4], gold[0], 1008);
    S.dot(bx, by + 1, 24, gold[0], 1008);
    // 小判
    S.over(false);
    const kx = Math.sin(F + 0.12) * 13.4, ky = Math.cos(F + 0.12) * 13.4;
    S.rot(Rz(-F), [kx, ky, 17]);
    S.ell(kx, ky, 17, 5.4, 1.8, 7.2, gold, (x, y, z) => {
      const r = Math.hypot((x - kx) / 5.4, (z - 17) / 7.2);
      if (r > 0.78) return gold.slice(1).concat(gold[4]);
      if (Math.abs(x - kx) < 0.6 && Math.abs(z - 17) < 4.4) return gold.slice(0, 1).concat(gold.slice(0, 4));
      if (Math.abs(x - kx) < 3 && (Math.abs(z - 20) < 0.6 || Math.abs(z - 17) < 0.6 || Math.abs(z - 14) < 0.6)) return gold.slice(0, 1).concat(gold.slice(0, 4));
      return gold;
    });
    S.rot();
    // 小判を抱える手
    S.chain([[11, 3, 21], [kx + 4, ky - 2, 16]], 3.6, 3.4, white);
    // こくこく招く手
    const beck = 0.5 - 0.5 * Math.cos(ph * 4);
    const elbow = [-13, 7, 24];
    const paw = [-14 + beck * 1.5, 9 + beck * 4, 39 - beck * 2.5];
    S.chain([[-8, 6, 20], elbow], 3.8, 3.8, white, (x, y, z) => (z < 22.5 ? orange : white));
    S.chain([elbow, paw], 3.8, 4, white);
    S.ball(paw[0], paw[1], paw[2], 4.8, white);
    S.dot(paw[0] + 1, paw[1] + 4, paw[2] - 1, pink[0], 6);
    S.dot(paw[0] + 2, paw[1] + 3, paw[2] - 1, pink[0], 6);
    S.dot(paw[0] + 1, paw[1] + 4, paw[2] - 2, pink[0], 6);
    for (const d of [-2.4, 0, 2.4]) S.dot(paw[0] + d + 0.5, paw[1] + 4 - d * 0.6, paw[2] + 2.2, C("#e87c90"), 7);
    if (t % 24 < 8) S.spark(68, 14, t % 24 < 4 ? 2 : 3, C("#fff6b0"), C("#ffcb3d"));
    if ((t + 12) % 24 < 8) S.spark(8, 49, 2, C("#fff6b0"), C("#ffcb3d"));
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return maneki_neko_iso;
},
function(){
const jack_o_lantern_iso = (() => {
  // ジャックランタン　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 56;
  const orange = R5("#6c2408", "#a84008", "#d8600c", "#f88418", "#ffac38");
  const green = R5("#0c2c10", "#143c1c", "#2a6428", "#4c9434", "#86c444");
  const rim = flat("#5c1c04");
  const inners = [["#f07c10", "#ffb020", "#ffe060"], ["#ffa418", "#ffd438", "#fff49c"], ["#ffc828", "#ffe860", "#fffcd0"]].map(a => a.map(flat));
  const F = 0.6, CZ = 19;

  function build(t, S, ph) {
    const fl = Math.sin(ph * 3) * 0.6 + Math.sin(ph * 7) * 0.4;
    const inner = inners[fl > 0.25 ? 2 : fl > -0.3 ? 1 : 0];
    // くり抜いた顔（u=横、v=高さ）
    const face = (u, v) => {
      const eu = Math.abs(u) - 8.2;
      if (v > 1.5 && v < 10 && Math.abs(eu) < (10 - v) * 0.74) return true;
      if (v > -2.5 && v < 2 && Math.abs(u) < (2 - v) * 0.62) return true;
      if (Math.abs(u) < 14.5) {
        const zig = Math.abs(((u / 6 + 10) % 1) - 0.5) * 5;
        const top = -5.5 + (u / 14) ** 2 * 3.5 - zig + 1.2;
        const bot = -13.5 + (u / 14) ** 2 * 10 + (2.5 - zig);
        return v < top && v > bot;
      }
      return false;
    };
    const skin = (x, y, z) => {
      let a = Math.atan2(x, y) - F;
      if (a > Math.PI) a -= Math.PI * 2;
      const u = a * 19, v = z - CZ;
      if (Math.abs(a) < 1.2) {
        if (face(u, v)) {
          const d = Math.hypot(u * 0.6, v + 8 - fl * 2);
          return d < 5 ? inner[2] : d < 12 ? inner[1] : inner[0];
        }
        if (face(u + 1, v + 1) || face(u - 1, v - 1) || face(u, v - 1.2)) return rim;
      }
      return orange;
    };
    // ふくらみを並べて縦すじを出す
    for (let i = 0; i < 9; i++) {
      const a = F + i * Math.PI * 2 / 9;
      S.ell(Math.sin(a) * 8, Math.cos(a) * 8, CZ, 12.5, 12.5, 18, orange, skin);
    }
    S.ell(0, 0, CZ, 14, 14, 18.6, orange, skin);
    // 茎・葉・つる
    S.chain([[0, 0, 36], [-1, 1, 42], [-4, 4, 46]], 3.6, 2.4, green);
    const s = Math.sin(ph) * 1.4;
    S.rot(mul(Rz(-0.75), Ry(-0.35 - s * 0.08)), [3, -3, 37]);
    S.ell(10, -3, 37, 7.5, 4.6, 1.6, green, (x, y) => (Math.abs(y + 3) < 0.5 ? green.slice(1).concat(green[4]) : green));
    S.rot();
    S.chain([[1, -1, 38], [6, -10, 41], [9, -10, 38 + s], [7, -9, 36 + s]], 0.8, 0.8, green);
    // 火の粉
    [[9, 20, 0], [70, 18, 16], [70, 56, 32], [9, 58, 40]].forEach(q => {
      const k = (t + q[2]) % 24;
      if (k < 16) S.spark(q[0], q[1] - Math.floor(k / 4), k < 8 ? 1 : 2, C("#fff09a"), C("#ff9c32"));
    });
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jack_o_lantern_iso;
},
function(){
const mirror_ball_iso = (() => {
  // ミラーボール　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 74;
  const silver = R5("#2c3054", "#4c5478", "#8893b6", "#c8d4ec", "#ffffff");
  const tones = ["#4c5478", "#646e98", "#7c88b0", "#98a8cc", "#b0bee4", "#c4d4f0", "#e4eeff", "#ffffff"].map(flat);
  const reds = ["#701c34", "#b02c48", "#f04c60", "#ff98a0"].map(flat);
  const blues = ["#123070", "#2458b8", "#3c94f4", "#98d0ff"].map(flat);
  const seam = flat("#242844"), R = 22.5, CZ = 29;

  function build(t, S, ph) {
    const rot = t / 48 * 4; // 鏡片4枚ぶんで一周（模様も4枚周期）
    const step = Math.PI / 9;
    S.ell(0, 0, CZ, R, R, R, silver, (x, y, z, nx, ny, nz) => {
      const lat = Math.asin(Math.max(-1, Math.min(1, nz)));
      const u = Math.atan2(nx, ny) / step - rot + 40, v = lat / (Math.PI / 13) + 6.5;
      const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
      if (fv < 0.16 || (fu < 0.14 && Math.abs(lat) < 1.2)) return seam;
      // 鏡片ごとの平らな明るさ
      const la = (j + 0.5 - 6.5) * Math.PI / 13, lo = (i + 0.5 + rot - 40) * step;
      const l = -0.25 * Math.cos(la) * Math.sin(lo) + 0.5 * Math.cos(la) * Math.cos(lo) + 0.8 * Math.sin(la);
      const m = i % 4, h = (m * 7 + j * 5 + ((m * j) % 3) + 90) % 9;
      const v2 = Math.max(0, Math.min(7, Math.round(2.6 + l * 3.4 + (h % 4 - 1.5) * 0.8)));
      if ((i + j * 2) % 4 === 0 && h % 2 === 0) return (j % 2 ? reds : blues)[Math.max(0, Math.min(3, Math.round(1 + l * 2.2)))];
      if (h === 4 && l > 0.45) return tones[7];
      return tones[v2];
    });
    // 金具と鎖
    S.cyl(0, 0, CZ + R - 1.5, CZ + R + 3, 5.4, 4.4, silver);
    for (let i = 0; i < 3; i++) {
      const z = CZ + R + 5.5 + i * 4.4;
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5, c = Math.cos(a) * 2.2, h = Math.sin(a) * 2.9;
        S.ball(i % 2 ? c * 0.7 : c * 0.7, i % 2 ? c * 0.7 : -c * 0.7, z + h, 0.85, silver);
      }
    }
    // 反射光
    [[9, 24, "#ff5a70", 0], [70, 30, "#5ac8ff", 8], [10, 62, "#ffffff", 16], [69, 64, "#ff8cf0", 4], [63, 13, "#fff09a", 12], [15, 10, "#5affc0", 20]].forEach(b => {
      const k = (t + b[3]) % 24;
      if (k < 14) S.spark(b[0], b[1], k < 4 || k > 9 ? 2 : 3, WHITE, C(b[2]));
      else S.pix(b[0], b[1], C(b[2]));
    });
    const k = t % 16;
    if (k < 8) S.spark(31, 36, k < 4 ? 3 : 5, WHITE, C("#c4d4f0"));
    else S.spark(48, 56, k < 12 ? 3 : 2, WHITE, C("#ff98a0"));
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mirror_ball_iso;
},
function(){
const royal_throne_iso = (() => {
  // 玉座　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 59;
  const gold = R5("#6c3c0c", "#a46814", "#d8981c", "#ffc834", "#ffe878");
  const red = R5("#4c0818", "#7c0c24", "#ac1830", "#d42c3c", "#f45050");
  const gem = R5("#0c3c80", "#1c6cd0", "#48b0ff", "#c8f0ff");

  function build(t, S, ph) {
    // 獅子足
    for (const x of [-12, 12]) for (const y of [-8, 9]) {
      S.cyl(x, y, 1, 12, 2.2, 3.2, gold);
      S.ell(x + 0.4, y + 0.8, 2.2, 4, 4.4, 2.4, gold);
      for (const d of [-1.6, 1.6]) S.dot(x + d + 0.4, y + 5, 1.6, gold[0], 4);
    }
    // 座面の枠と赤いビロード
    S.box(0, 0.5, 14.5, 14, 11, 3, gold, (x, y, z, nx, ny, nz) => {
      if (z > 12.6 && z < 16 && nz < 0.9 && Math.floor((x + y + 40) / 4.5) % 2) return red;
      return gold;
    });
    S.box(0, 1, 18.8, 11.5, 9.5, 1.5, red, (x, y, z, nx, ny, nz) => (nz > 0.9 && (Math.abs(x) > 10.3 || y > 9.4) ? red.slice(1).concat(red[4]) : red));
    // 背もたれ
    const arch = (w, z0, z1, h) => {
      const pts = [[-w, z0], [w, z0]];
      for (let i = 0; i <= 10; i++) { const a = i * Math.PI / 10; pts.push([Math.cos(a) * w, z1 + Math.sin(a) * h]); }
      return pts;
    };
    S.ypr(-12.5, -8.5, arch(13.5, 16, 35.5, 9), gold, (x, y, z, nx, ny) => {
      if (ny < 0.9) return gold;
      const inside = z <= 34.5 ? Math.abs(x) < 10 && z > 20 : Math.hypot(x / 10, (z - 34.5) / 6.8) < 1;
      if (!inside) return gold;
      for (const [bx, bz] of [[-5, 34], [5, 34], [0, 29.5], [-5, 25], [5, 25]]) if (Math.abs(x - bx) + Math.abs(z - bz) < 1.6) return red.slice(0, 1).concat(red.slice(0, 4));
      return Math.abs(x) > 8.8 ? red.slice(0, 1).concat(red.slice(0, 4)) : red;
    });
    for (const x of [-13.5, 13.5]) S.ball(x, -10.5, 37, 3.4, gold);
    // 肘掛け
    for (const x of [-13, 13]) {
      S.cyl(x, 6, 17, 25, 1.8, 1.8, gold);
      S.box(x, -0.5, 26, 2.4, 8.5, 1.5, gold);
      S.ball(x, 9, 26.5, 3.5, gold);
      for (const d of [-1.5, 1.5]) S.dot(x + d, 12.4, 25.5, gold[0], 4);
    }
    // 座の前垂れ
    S.ypr(11.4, 12.4, [[-8, 14], [8, 14], [5, 9], [0, 7], [-5, 9]], red, (x, y, z) => (Math.hypot(x, z - 11.5) < 2.2 ? gold : Math.abs(x) > 4.4 + (z - 9) * 0.6 || z < 8.4 ? gold : red));
    // 頂の冠飾りと宝石
    S.ypr(-12, -9, [[-8, 43], [8, 43], [8, 45.5], [-8, 45.5]], gold);
    for (const [x, h] of [[-6.5, 2], [0, 4.6], [6.5, 2]]) {
      S.ypr(-12, -9, [[x - 2.6, 44.5], [x + 2.6, 44.5], [x, 44.3 + h]], gold.slice(1).concat(gold[4]));
      S.ball(x, -10.5, 45.3 + h, 1.3, gold);
    }
    S.ball(0, -7.6, 43, 3.2, gem);
    S.dot(-0.8, -5, 44.3, WHITE, 6);
    // 金縁を走る光
    const path = [];
    for (let i = 0; i <= 12; i++) path.push([-11.8, 21 + i * 1.15]);
    for (let i = 1; i < 20; i++) { const a = Math.PI - i * Math.PI / 20; path.push([Math.cos(a) * 11.8, 34.8 + Math.sin(a) * 8]); }
    for (let i = 0; i <= 12; i++) path.push([11.8, 34.8 - i * 1.15]);
    const head = Math.floor(t / 48 * (path.length + 8));
    for (let i = 0; i < 7; i++) {
      const p = path[head - i];
      if (!p) continue;
      S.dot(p[0], -8.4, p[1], i < 3 ? WHITE : C("#fffbd0"), 3);
      if (i < 4) S.dot(p[0] + 1, -8.4, p[1], C("#fffbd0"), 3);
    }
    const g = S.proj(0, -7.6, 43);
    if (t % 24 < 10) S.spark(g[0], g[1], t % 24 < 5 ? 3 : 5, WHITE, C("#98e0ff"));
    if ((t + 12) % 24 < 8) S.spark(68, 14, 2, WHITE, C("#ffcb3d"));
    if ((t + 4) % 24 < 8) S.spark(11, 24, 2, WHITE, C("#ffcb3d"));
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return royal_throne_iso;
},
function(){
const cat_tower_iso = (() => {
  // キャットタワー　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 60;
  const beige = R5("#6c4a34", "#8c6448", "#b88c64", "#dcb488", "#f4d8ac");
  const rope = R5("#5c3810", "#8c5c24", "#bc8838", "#e0b05c", "#f8d488");
  const teal = R5("#10343c", "#1c4c60", "#2c7488", "#44a0a8", "#74ccc4");
  const yarn = R5("#7c1030", "#a81c48", "#e0386c", "#ff6c98", "#ffb0c8");
  const hole = flat("#1c1020"), eye = flat("#ffe440"), pad = flat("#e07888");

  function build(t, S, ph) {
    const post = (x, y, z0, z1) => S.cyl(x, y, z0, z1, 3.4, 3.4, rope, (lx, ly, z) => ((z + Math.atan2(lx - x, ly - y) * 0.7 + 20) % 3 < 0.9 ? rope.slice(0, 1).concat(rope.slice(0, 4)) : rope));
    const board = (x, y, z, r) => S.cyl(x, y, z, z + 3.5, r, r, beige, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && Math.hypot(lx - x, ly - y) < r - 2.5 ? teal.slice(1).concat(teal[4]) : beige));
    // 土台と柱
    board(0, 0, 0, 19);
    post(-7, 3, 3, 26);
    post(8, -8, 3, 42);
    // 上段のベッド
    board(8, -8, 41, 10.5);
    S.cyl(8, -8, 44.5, 48.5, 10.5, 11, teal, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x - 8, y + 8);
      if (nz > 0.9) return r > 8 ? teal.slice(1).concat(teal[4]) : teal.slice(0, 1).concat(teal.slice(0, 4));
      return teal;
    });
    // 中段の台
    board(9, -5, 27, 9.5);
    // 箱型の隠れ家（手前の面に丸い穴）
    S.box(-7, 3, 32, 9, 8, 8, beige, (x, y, z, nx, ny) => {
      if (ny > 0.9) {
        const r = Math.hypot(x + 7, z - 31);
        if (r < 6) return hole;
        if (r < 7.4) return teal;
      }
      if (nx > 0.9 && Math.floor(z) % 4 === 0 && Math.floor(y + 20) % 5 < 2) return beige.slice(0, 1).concat(beige.slice(0, 4));
      return beige;
    });
    S.frus(-7, 3, 40, 45, 10.5, 9.5, 7, 6, teal);
    // 穴の中の目
    const blink = t % 48 > 43 || (t % 48 > 20 && t % 48 < 23);
    const look = Math.round(Math.sin(ph));
    const c = S.proj(-7, 11, 31.5);
    for (const dx of [-4, 1]) {
      const x = c[0] + dx, y = c[1] - 1;
      if (blink) { for (let i = 0; i < 4; i++) S.pix(x + i, y + 1, C("#e8c830")); }
      else {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!((i === 0 || i === 3) && (j === 0 || j === 3))) S.pix(x + i, y + j - 1, eye[0]);
        for (let j = -1; j < 3; j++) S.pix(x + 1 + Math.max(0, look + (look < 0 ? 1 : 0)), y + j, hole[0]);
        S.pix(x + 2, y - 1, WHITE);
      }
    }
    S.pix(c[0], c[1] + 3, C("#ff8ca0")); S.pix(c[0] - 1, c[1] + 3, C("#ff8ca0"));
    // 吊り下げた毛玉
    const a = Math.sin(ph * 2) * 0.55;
    const anchor = [13, 1, 27];
    const ball = [13 + Math.sin(a) * 6.5, 1 - Math.sin(a) * 6.5, 27 - Math.cos(a) * 12];
    S.box(11, -1, 28.6, 2.6, 2.6, 1.2, beige);
    S.line(anchor, ball, C("#6c5c78"), 3);
    S.ball(ball[0], ball[1], ball[2], 4.3, yarn, (x, y, z) => (Math.sin((x + z) * 1.5) > 0.7 ? yarn.slice(1).concat(yarn[4]) : yarn));
    // 土台の肉球マーク
    for (const [dx, dy, r] of [[0, 0, 2.2], [-3, 0, 1], [-2.2, -2.4, 1], [0.6, -3.2, 1]]) S.ell(9 + dx, 9 + dy, 3.4, r, r, 0.6, pad);
    if (t % 24 < 8) S.spark(68, 30, t % 24 < 4 ? 1 : 2, C("#fff6b0"), C("#ffcb3d"));
    if ((t + 12) % 24 < 8) S.spark(11, 34, 2, C("#fff6b0"), C("#ffcb3d"));
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cat_tower_iso;
},
function(){
const irori_hearth_iso = (() => {
  // 囲炉裏　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 56;
  const wood = R5("#140c10", "#2c1c1c", "#4c3028", "#74483a", "#a46c50");
  const hook = R5("#5c3810", "#8c5c28", "#b88448", "#e8b870");
  const ash = R5("#5c545c", "#7c747c", "#a49ca0", "#c8c0bc", "#e4dcd4");
  const iron = R5("#14121c", "#282838", "#40445c", "#686e8c", "#a0a8c4");
  const coal = R5("#1c0808", "#2c1014", "#4c1c1c", "#6c2c24");
  const fish = R5("#5c2808", "#8c4818", "#c87828", "#f4b050", "#ffd890");
  const stick = R5("#8c6030", "#c89850", "#f4cc80", "#ffe4a8");
  const steam = R5("#a8a0c0", "#d4d0e4", "#f4f0fc", "#ffffff");
  const hot = [flat("#c82c14"), flat("#ff6418"), flat("#ffb020")];
  const flame = flat("#ff6c18"), core = flat("#ffe050");

  function build(t, S, ph) {
    // 黒木の枠
    const beam = (x, y, z) => (Math.sin((x * 0.13 + y * 0.13 + z) * 2.3) > 0.7 ? wood.slice(1).concat(wood[4]) : wood);
    S.box(0, -14, 4, 17, 3, 4, wood, beam);
    S.box(-14, 0, 4, 3, 11, 4, wood, beam);
    S.box(14, 0, 4, 3, 11, 4, wood, beam);
    S.box(0, 14, 4, 17, 3, 4, wood, beam);
    // 灰
    S.box(0, 0, 2.5, 11, 11, 2.5, ash, (x, y) => {
      const n = (Math.floor(x + 20) * 7 + Math.floor(y + 20) * 13) % 17;
      return n < 3 ? ash.slice(0, 1).concat(ash.slice(0, 4)) : n < 6 ? ash.slice(1).concat(ash[4]) : ash;
    });
    // 赤く明滅する炭
    [[-6, -1], [0, -5], [5, -2], [-2, 2], [3, 4], [6, 5], [-7, 5]].forEach((q, i) => {
      const heat = 0.5 + 0.5 * Math.sin(ph * 3 + i * 2.1);
      S.ell(q[0], q[1], 6, 3.4, 3, 2.2, coal, (x, y, z) => (z > 6.4 || Math.sin(x * 1.7 + y * 2.3) > 0.6 ? hot[heat > 0.6 ? 2 : heat > 0.3 ? 1 : 0] : coal));
    });
    for (let i = 0; i < 4; i++) {
      const x = -5 + i * 3.4, y = 3 - i * 2.2, h = 6 + Math.sin(ph * 4 + i * 1.7) * 2.5, s = Math.sin(ph * 3 + i) * 0.9;
      S.cyl(x + s, y - s, 6, 6 + h, 2.2, 0.2, flame);
      S.over(true); S.cyl(x + s * 0.5, y - s * 0.5, 6, 6 + h * 0.55, 1.2, 0.2, core); S.over(false);
    }
    // 自在鉤と鉄鍋
    S.cyl(0, 0, 37, 52, 1.7, 1.7, hook, (x, y, z) => (Math.abs(z - 40) < 0.7 || Math.abs(z - 48) < 0.7 ? hook.slice(0, 1).concat(hook.slice(0, 4)) : hook));
    S.ell(1, -1, 37.5, 6.5, 2.4, 2, wood.slice(1).concat(wood[4]));
    S.chain([[6, -6, 37.5], [9, -9, 40]], 1.6, 0.8, wood.slice(1).concat(wood[4]));
    S.chain([[0, 0, 37], [0, 0, 30]], 0.9, 0.9, iron.slice(1).concat(iron[4]));
    S.chain([[-9, 9, 22], [-6, 6, 29], [0, 0, 31], [6, -6, 29], [9, -9, 22]], 0.8, 0.8, iron.slice(1).concat(iron[4]));
    S.ell(0, 0, 21, 11, 11, 8.5, iron, (x, y, z) => (z > 24.5 ? null : z > 22.6 ? iron.slice(1).concat(iron[4]) : iron));
    S.cyl(0, 0, 23.5, 25, 10.8, 10.2, iron.slice(1).concat(iron[4]));
    S.cyl(0, 0, 25, 27, 9, 7, wood.slice(1).concat(wood[4]));
    S.box(0, 0, 28, 3.6, 1.2, 1.2, wood.slice(2).concat(wood[4], wood[4]));
    // 串に刺して焼く魚
    const skewer = (x0, y0, dx, dy) => {
      const at = k => [x0 + dx * k, y0 + dy * k, 5 + k * 22];
      S.chain([at(0), at(1.12)], 0.8, 0.8, stick);
      S.chain([at(0.34), at(0.58), at(0.86)], 2, 2, fish, (x, y, z) => (Math.abs(z - 16) < 0.7 || Math.abs(z - 20) < 0.7 ? fish.slice(0, 1).concat(fish.slice(0, 4)) : fish), 0.8);
      S.chain([at(0.5), at(0.68)], 3, 2.8, fish, (x, y, z) => (Math.abs(z - 16) < 0.7 || Math.abs(z - 20) < 0.7 ? fish.slice(0, 1).concat(fish.slice(0, 4)) : fish), 0.8);
      const tail = at(0.27), head = at(0.82);
      for (const d of [-1, 1]) S.chain([at(0.35), [tail[0] + d * 2, tail[1] - d * 2, tail[2]]], 1.2, 0.8, fish);
      S.dot(head[0] + 1, head[1] + 2, head[2], C("#251728"), 6);
    };
    skewer(-8, 10, -3, 1);
    skewer(11, -6, 1, -3);
    // 湯気
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48, side = i % 2 ? 1 : -1;
      const d = side * (8 + k * 5) + Math.sin(k * 8 + i) * 1.5;
      const z = 29 + k * 18, r = 1.2 + Math.sin(k * Math.PI) * 2;
      S.ball(d, -d, z, r, steam);
      S.ball(d + r * 0.6, -d - r * 0.6, z + r * 0.7, r * 0.7, steam);
    }
    // 火の粉
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % 24) / 24;
      S.pix(24 + i * 10 + Math.sin(k * 9 + i) * 2, 54 - k * 15, C(k < 0.5 ? "#fff09a" : "#ff8c20"));
    }
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return irori_hearth_iso;
}
]);
