window.pixelBatch("4051-iso",[
function(){
const wedding_dress_iso = (() => {
  // ウェディングドレス　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 59;
  const white = R5("#8e8cb6", "#b7b9d9", "#d9dcef", "#f1f2fb", "#ffffff");
  const fold = R5("#6f6a9c", "#9a9cc4", "#bfc2de", "#dcdff0", "#f1f2fb");
  const pink = R5("#a8486e", "#d8709a", "#f49ab8", "#ffc4d6", "#ffe6ee");
  const skin = R5("#8a6450", "#bc9274", "#e2bc98", "#f8dcb8");
  const wood = R5("#5a3020", "#8a5030", "#b87a48", "#dca46a");

  function build(t, S, ph) {
    const sw = [1, 2, 3].map(k => Math.sin(ph - k * 0.8) * k * 0.55);
    // 台の脚と丸い台座
    S.cyl(0, 0, 0, 3, 11, 10, wood);
    S.cyl(0, 0, 3, 12, 2.5, 2.5, wood);
    // 裾：下の段から三段重ね。ひだと波形の裾
    const tier = (z0, z1, r0, r1, s) => {
      const cx = s * 0.7, cy = -s * 0.7;
      S.cyl(cx, cy, z0, z1, r0, r1, white, (x, y, z) => {
        const a = Math.atan2(y - cy, x - cx);
        if (z < z0 + 2.6 * (1 - Math.abs(Math.sin(a * 7)))) return null;
        return Math.sin(a * 14) > 0.45 ? fold : white;
      });
    };
    tier(5, 19, 21, 13.5, sw[2]);
    tier(16, 27, 16, 10, sw[1]);
    tier(25, 33, 11, 6.5, sw[0]);
    // 身頃と肩
    S.cyl(0, 0, 33, 43, 5.4, 8.6, white, (x, y, z) => (y > 2 && Math.abs(x) < 0.7 ? fold : white));
    S.ell(0, 0, 43, 8.8, 8.8, 3.6, skin, (x, y, z) => (z < 43 + Math.abs(Math.sin((x - y) * 0.36)) * 2 ? white : skin));
    S.cyl(0, 0, 45, 50, 2.8, 2.5, skin);
    S.ell(0, 0, 50.5, 3.6, 3.6, 2, wood);
    // 腰の大きなリボン
    const fl = Math.sin(ph * 2) * 1.2;
    S.chain([[1, 7, 33], [-2, 12, 27], [-4 - fl * 0.5, 16, 19 + fl]], 1.6, 2.4, pink);
    S.chain([[3, 6, 33], [6, 11, 26], [8 + fl * 0.5, 14, 18 - fl]], 1.6, 2.4, pink);
    S.ell(-5.5, 7.6, 34, 5.6, 2.8, 3.8, pink, (x, y, z) => (Math.abs(z - 34 - (x + 5) * 0.2) < 0.7 ? pink.slice(0, 1).concat(pink) : pink));
    S.ell(6.5, 6.6, 34, 5.6, 2.8, 3.8, pink, (x, y, z) => (Math.abs(z - 34 + (x - 6) * 0.2) < 0.7 ? pink.slice(0, 1).concat(pink) : pink));
    S.ball(0.6, 8.6, 33.6, 3, pink);
    // 真珠飾りが順に瞬く
    const pearls = [];
    for (const [z, r, s, n, o] of [[8, 19.6, sw[2], 9, 0], [18, 14.4, sw[1], 7, 0.3], [27, 10.2, sw[0], 5, 0.1]]) {
      for (let i = 0; i < n; i++) {
        const a = -0.55 + (i + o) * 2.7 / (n - 1);
        pearls.push([s * 0.7 + Math.cos(a) * r, -s * 0.7 + Math.sin(a) * r, z]);
      }
    }
    for (const a of [0.55, 1.05, 1.55, 2.05]) pearls.push([Math.cos(a) * 6.4, Math.sin(a) * 6.4, 43.5 - Math.sin(a) * 1.5]);
    pearls.forEach((q, i) => {
      const on = (t + i * 7) % 16;
      S.dot(q[0], q[1], q[2], C(on < 4 ? "#ffffff" : "#e6b95c"), 4);
      S.dot(q[0] + 0.5, q[1] - 0.5, q[2], C(on < 4 ? "#fff0c0" : "#b88a3c"), 4);
      if (on < 2) { const p = S.proj(q[0], q[1], q[2]); S.spark(p[0], p[1], 2, WHITE, C("#ffd97a")); }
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
return wedding_dress_iso;
},
function(){
const santa_costume_iso = (() => {
  // サンタ服　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 61;
  const red = R5("#64101f", "#97182a", "#c82432", "#e83c3a", "#ff6a55");
  const fur = R5("#9c9cbe", "#c6cae2", "#e9ecf8", "#ffffff");
  const black = R5("#17101c", "#2b2233", "#443850", "#6a5c78");
  const gold = R5("#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a");

  function build(t, S, ph) {
    const bob = Math.sin(ph * 2) * 2.2, sw = Math.sin(ph) * 1.6;
    const puffs = (pts, r) => S.chain(pts, r, r, fur, null, r * 0.95);
    const ring = (rad, z, r) => {
      for (let i = 0; i < 22; i++) {
        const a = i * Math.PI / 11;
        S.ball(Math.cos(a) * rad, Math.sin(a) * rad, z + (i % 2) * 0.5, r, fur);
      }
    };
    // そで（左右の斜め軸に伸びる）と白いカフス
    for (const d of [-1, 1]) {
      S.chain([[d * 7, 0, 23], [d * 14, -d * 1, 17], [d * 18, -d * 1, 8]], 5, 4.4, red);
      puffs([[d * 18.5, -d * 1 - 3, 6], [d * 18.5, -d * 1 + 3, 6]], 3.3);
    }
    // 胴と前立て・すその毛
    S.cyl(0, 0, 3, 27, 13.5, 9, red, (x, y, z) => {
      const a = Math.atan2(x, y);
      return Math.abs(a - 0.55) < 0.24 ? fur : red;
    });
    ring(13.4, 3.6, 2.6);
    // 黒いベルトと金のバックル
    S.cyl(0, 0, 10, 15.5, 12.8, 11.8, black);
    const bx = Math.sin(0.55) * 12.6, by = Math.cos(0.55) * 12.6;
    S.rot(Rz(-0.55), [bx, by, 12.8]);
    S.box(bx, by, 12.8, 4.6, 1.2, 4.4, gold, (x, y, z) => (Math.abs(x - bx) < 2.2 && Math.abs(z - 12.8) < 2 && y > by + 0.8 ? black : gold));
    S.box(bx + 1, by + 1.4, 12.8, 2.4, 0.5, 0.6, gold);
    S.rot();
    // えりの毛
    ring(7.4, 27.5, 2.8);
    // 赤い帽子：毛の縁、曲がる先、弾む白玉
    S.cyl(0, 0, 32, 41, 9, 5.4, red);
    S.chain([[0, 0, 40], [3 + sw * 0.3, -3 - sw * 0.3, 44 + bob * 0.3], [9 + sw * 0.7, -8 - sw * 0.7, 42 + bob * 0.7], [12 + sw, -10 - sw, 37 + bob]], 5.2, 1.8, red);
    ring(9.2, 32, 2.5);
    S.ball(12 + sw, -10 - sw, 33.5 + bob, 4.2, fur);
    const k = t % 24;
    if (k < 8) S.spark(13, 20, k < 4 ? 1 : 2, C("#fff6b0"), C("#ffcb3d"));
    else if (k > 11 && k < 20) S.spark(68, 34, k < 16 ? 2 : 1, C("#fff6b0"), C("#ffcb3d"));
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
return santa_costume_iso;
},
function(){
const top_hat_iso = (() => {
  // シルクハット　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 56;
  const black = R5("#140e1e", "#2a2036", "#3d3150", "#57476e", "#7d6c98");
  const red = R5("#560a1c", "#84102a", "#ae1a38", "#d43048", "#f25a68");
  const gold = R5("#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a");
  const gloss = R5("#57476e", "#6c5c88", "#8d7caa", "#c4b6de", "#ffffff");
  const rim = R5("#3d3150", "#57476e", "#7d6c98", "#8d7caa", "#c4b6de");

  function build(t, S, ph) {
    const sx = Math.sin(ph);
    S.rot(mul(Rx(sx * 0.11), Ry(sx * 0.11)), [0, 0, 8], [0, 0, 1 + Math.cos(ph * 2)]);
    // つば
    S.cyl(0, 0, 0, 3.5, 23, 23, black, (x, y, z) => {
      const r = Math.hypot(x, y);
      return r > 20.5 && r < 22 && z > 3 ? rim : black;
    });
    // 筒：帯と、縦に流れる光沢
    const gy = ((t % 24) / 24) * 34 + 6;
    S.cyl(0, 0, 3.5, 35, 14, 16, black, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) { const r = Math.hypot(x, y); return r > 13 && r < 14.6 ? rim : black; }
      if (z < 13.5) return z < 5 || z > 12.3 ? red.slice(0, 1).concat(red) : red;
      const a = Math.atan2(x, y) + sx * 0.12;
      const d = Math.abs(z - gy);
      if (Math.abs(a + 0.35) < 0.1) return d < 4 ? [gloss[4], gloss[4], gloss[4], gloss[4], gloss[4]] : d < 9 ? [gloss[3], gloss[3], gloss[3], gloss[3], gloss[3]] : rim;
      if (Math.abs(a + 0.05) < 0.05) return d < 5 ? rim : black;
      if (Math.abs(a - 1.6) < 0.07) return d < 6 ? rim : black;
      return black;
    });
    // 帯の飾り（回転で横へ移る）
    const az = 0.6 + sx * 0.55;
      // 帯の飾りも帽子と一緒に傾く（直前の回転をそのまま使う）
    for (const d of [-1, 1]) {
      for (let i = 1; i <= 4; i++) {
        const a = az + d * i * 0.09;
        S.ball(Math.sin(a) * 15, Math.cos(a) * 15, 8.6, 0.8 + i * 0.45, red.slice(1).concat(red[4]));
      }
    }
    S.ball(Math.sin(az) * 15.6, Math.cos(az) * 15.6, 8.6, 2.6, gold);
    S.rot();
    if (t % 24 < 8) S.spark(66, 13, t % 24 < 4 ? 2 : 3, WHITE, C("#b9a8f0"));
    if ((t + 12) % 24 < 8) S.spark(8, 33, 2, WHITE, C("#b9a8f0"));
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
return top_hat_iso;
},
function(){
const stacked_snowman_iso = (() => {
  // 雪だるま　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 65;
  const snow = R5("#8794c0", "#afbcdf", "#d5dff3", "#f0f5ff", "#ffffff");
  const red = R5("#6e0f1e", "#a3162a", "#d02432", "#ee4a3c", "#ff8268");
  const green = R5("#14533a", "#1f7a48", "#35a857", "#6ed070");
  const lime = R5("#5a7a28", "#8cb038", "#c8e858", "#e4f890");
  const wood = R5("#3a1c10", "#5c3420", "#8a522c", "#b87c44");
  const gold = R5("#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a");
  const orange = R5("#8c3808", "#c45410", "#f47a24", "#ffab48");
  const coal = flat("#2c2438"), cheek = flat("#ffaab4");

  function build(t, S, ph) {
    const wave = Math.sin(ph * 2);
    // 小枝の腕（右手を振る）
    const twig = (d, x1, z1) => {
      const a = [d * 12, -d * 4, 19], b = [d * x1, -d * 7, z1];
      S.chain([a, b], 1.3, 1, wood);
      S.chain([b, [b[0] + d * 1, b[1] - d * 1, b[2] + 6]], 0.9, 0.8, wood);
      S.chain([b, [b[0] + d * 4.5, b[1] - d * 3, b[2] - 1]], 0.9, 0.8, wood);
    };
    twig(-1, 19, 23);
    twig(1, 18 - wave, 28 + wave * 6);
    // 胴とボタン
    S.ell(0, 0, 14, 16, 16, 14, snow);
    for (const z of [10, 16, 22]) {
      const k = Math.sqrt(1 - ((z - 14) / 14) ** 2);
      S.ball(Math.sin(0.45) * 15.3 * k, Math.cos(0.45) * 15.3 * k, z, 1.5, coal);
    }
    // 首をかしげる頭（目・口・鼻・帽子）
    const tilt = Math.sin(ph) * 0.17;
    const M = mul(Ry(tilt * 0.75), Rx(-tilt * 0.75));
    S.rot(M, [0, 0, 27]);
    S.ell(0, 0, 37, 11.6, 11.6, 11, snow);
    const on = (az, dz, r = 11.4) => {
      const k = Math.sqrt(Math.max(0, 1 - (dz / 11) ** 2));
      return [Math.sin(az) * r * k, Math.cos(az) * r * k, 37 + dz];
    };
    const blink = t % 24 > 20;
    for (const az of [0.06, 0.95]) {
      const p = on(az, 3);
      if (blink) S.line(on(az - 0.14, 3, 12), on(az + 0.14, 3, 12), coal[0], 4);
      else { S.ball(p[0], p[1], p[2], 1.7, coal); S.dot(p[0], p[1], p[2] + 1, WHITE, 6); }
    }
    for (const az of [-0.18, 1.2]) { const p = on(az, -1.4); S.ball(p[0], p[1], p[2], 1.5, cheek); }
    [[0.14, -4], [0.3, -5.3], [0.5, -5.9], [0.7, -5.3], [0.86, -4]].forEach(q => { const p = on(q[0], q[1], 11.8); S.ball(p[0], p[1], p[2], 0.8, coal); });
    S.chain([on(0.5, 0), [Math.sin(0.5) * 21, Math.cos(0.5) * 21, 35.6]], 2.3, 0.5, orange, null, 0.8);
    // 赤いバケツ帽
    S.cyl(0, 0, 45, 47, 10.4, 10.4, red);
    S.cyl(0, 0, 47, 56, 8, 6.2, red, (x, y, z) => (z > 48.2 && z < 50.6 ? gold : red));
    S.rot();
    // 緑の首巻きと垂れ
    S.cyl(0, 0, 25.5, 29.5, 10.6, 9.4, green, (x, y, z) => (Math.sin(Math.atan2(x, y) * 9) > 0.7 ? lime : green));
    const fl = Math.sin(ph * 2 - 1) * 1.6;
    S.chain([[-2, 10, 27], [-4, 14, 22], [-5 - fl, 16.5 + fl * 0.3, 14]], 2.6, 2.9, green, (x, y, z) => (z > 16 && z < 18 ? lime : green));
    // 舞う雪
    [[10, 12, 0], [68, 10, 20], [71, 58, 34], [8, 55, 10]].forEach(q => {
      const y = q[1] + Math.floor(((t + q[2]) % 48) / 8);
      S.spark(q[0], y, (t + q[2]) % 16 < 8 ? 1 : 2, WHITE, C("#9ec4ff"));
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
return stacked_snowman_iso;
},
function(){
const watermelon_splitting_iso = (() => {
  // すいか割り　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 52;
  const green = R5("#0f3d28", "#176034", "#27863c", "#46ac46", "#7ed25a");
  const stripe = R5("#04160e", "#08241a", "#0c3320", "#12452a", "#1c5a30");
  const flesh = R5("#a3162a", "#d02c3c", "#e43848", "#f0444c", "#ff6e68");
  const rind = R5("#8cb06c", "#c0dc98", "#e8f4c0", "#f8ffe0");
  const wood = R5("#6a3c1e", "#a86a34", "#d89c54", "#f8c87a");
  const grip = R5("#4c1420", "#6c2030", "#8c3040", "#b04c58");
  const blue = R5("#1c5c9c", "#2874b4", "#3492d0", "#5cb0e4");
  const pale = R5("#8898bc", "#b8c8e0", "#d8e4f8", "#eef4ff");
  const red = R5("#7c0c20", "#b81c2c", "#e0303c", "#ff6a68");
  const seed = flat("#251728");

  function build(t, S, ph) {
    // 敷物
    S.box(0, 0, 0.8, 17.5, 17.5, 0.8, pale, (x, y) => {
      const s = Math.floor((x + 18) / 4.5);
      return s % 2 ? blue : pale;
    });
    const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const rest = [15, -10, 4, 15, 13, 4], up = [18, 3, 20, 13, -1, 40], hit = [19, 6, 23, -1, -1, 25];
    let st, open = 0;
    if (t < 16) st = rest;
    else if (t < 22) st = lerp(rest, up, (t - 15) / 6);
    else if (t < 25) st = lerp(up, hit, (t - 21) / 3);
    else if (t < 38) { st = hit; open = Math.min(1, (t - 24) / 3); }
    else { const k = (t - 37) / 11; st = lerp(hit, rest, k); open = Math.max(0, 1 - k * 1.4); }
    // すいか（左右に割れて赤い果肉が上を向く）
    const R = 12.5, cz = 13.5;
    for (const d of [-1, 1]) {
      const cx = -2 + d * open * 1.5, cy = -1 - d * open * 1.5;
      S.rot(mul(Rz(-Math.PI / 4), mul(Ry(d * open * 0.9), Rz(Math.PI / 4))), [cx, cy, 2]);
      const cut = [-d * 0.707, d * 0.707, 0, -d * 0.707 * cx + d * 0.707 * cy];
      S.ell(cx, cy, cz, R, R, R - 0.5, green, (x, y, z, nx, ny, nz) => {
        const along = ((x - cx) - (y - cy)) * 0.707 * d;
        if (open > 0 && along < 0.25 && nx * d < -0.5) {
          const r = Math.hypot(((x - cx) + (y - cy)) * 0.707, z - cz);
          if (r > R - 1.2) return green;
          if (r > R - 3) return rind;
          const a = Math.atan2(z - cz, ((x - cx) + (y - cy)) * 0.707);
          return Math.abs(r - 6) < 0.9 && Math.sin(a * 7) > 0.7 ? seed : flesh;
        }
        const lon = Math.atan2(x - cx, y - cy);
        return Math.sin(lon * 9 + Math.sin((z - cz) * 0.9) * 0.9) > 0.45 ? stripe : green;
      }, cut);
      S.rot();
    }
    if (!open) S.chain([[-2, -1, 25], [-2, -2, 28], [1, -4, 29]], 1.2, 0.9, rind);
    // 紅白の目隠し布
    const fl = Math.sin(ph * 2) * 1.5;
    S.box(-5, 14.5, 2.4, 9, 2.4, 0.9, red, x => (Math.floor((x + 20) / 3.5) % 2 ? red : pale));
    S.chain([[4, 14.5, 2.6], [9, 13, 3 + fl], [12, 11, 3 + fl * 1.4]], 1.8, 1.1, red);
    S.chain([[4, 15, 2.4], [8, 17, 2.6 - fl * 0.4], [12, 16, 2.6 - fl * 0.6]], 1.6, 1, pale);
    // 木の棒
    const a = st.slice(0, 3), b = st.slice(3);
    S.chain([a, lerp(a, b, 0.2)], 2.3, 2.3, grip);
    S.chain([lerp(a, b, 0.2), b], 1.9, 2.4, wood);
    if (t >= 24 && t < 32) {
      const r = t - 24, p = S.proj(-2, -1, 25);
      for (let i = 0; i < 7; i++) {
        const g = -0.2 - i * 0.46, q = 7 + r * 2.2;
        const x = p[0] + Math.cos(g) * q * 1.2, y = p[1] + Math.sin(g) * q + r * r * 0.12;
        S.pix(x, y, C(i % 2 ? "#ff5a60" : "#fff09a"));
        S.pix(x + 1, y, C(i % 2 ? "#d02c3c" : "#ffcb3d"));
      }
      if (r < 4) S.spark(p[0], p[1] - 4, 3 + (r % 2), WHITE, C("#ffcb3d"));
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
return watermelon_splitting_iso;
},
function(){
const pachinko_machine_iso = (() => {
  // パチンコ台　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 60;
  const red = R5("#64101f", "#a3162a", "#d02432", "#ee4a3c", "#ff8268");
  const gold = R5("#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a");
  const silver = R5("#4c5478", "#8893b6", "#c8d4ec", "#ffffff");
  const navy = flat("#1c2a6a"), navy2 = flat("#2a3f8c");
  const lamps = ["#ff5a8a", "#ffe466", "#5ae0ff", "#8cf06a"].map(flat);
  const dark = flat("#3a2438");

  function build(t, S, ph) {
    const F = 6; // 前面の位置
    const on = t % 12 < 6;
    // 本体（上が丸い装飾枠）
    const arch = [[-18, 0], [18, 0]];
    for (let i = 0; i <= 12; i++) { const a = i * Math.PI / 12; arch.push([Math.cos(a) * 18, 39 + Math.sin(a) * 12]); }
    S.ypr(-F, F, arch, red, (x, y, z, nx, ny) => {
      if (ny < 0.9) return red;
      // 盤面：前面に描く
      const inArch = (w, h) => (z <= 36 ? Math.abs(x) < w && z > 12 : Math.hypot(x / w, (z - 36) / h) < 1);
      if (!inArch(14.6, 13)) return inArch(16, 14.4) ? gold : red;
      // 風車
      for (const [cx, d] of [[-8.5, 1], [8.5, -1]]) {
        const r = Math.hypot(x - cx, z - 30);
        if (r < 1.4) return gold;
        if (r < 5) {
          const a = Math.atan2(z - 30, x - cx) + d * t * Math.PI / 12;
          const k = Math.floor((a / (Math.PI / 2) + 40) % 4);
          if (Math.abs(Math.sin(a * 2)) < 0.75) continue;
          return lamps[k];
        }
      }
      // 中央の当たり口
      if (Math.abs(x) < 7 && z > 17 && z < 23) {
        if (Math.abs(x) < 4 && z > 19) return on ? silver.slice(4).concat(silver[3], silver[3], silver[3], silver[3]) : lamps[0];
        return gold.slice(on ? 1 : 0).concat(gold[3]);
      }
      // 釘
      const row = Math.round((z - 15) / 5.5), shift = (row & 1) * 3;
      const col2 = Math.round((x - shift) / 6);
      if (Math.hypot(x - shift - col2 * 6, z - 15 - row * 5.5) < 0.85) return gold;
      return Math.hypot(x, z - 34) < 12 ? navy2 : navy;
    });
    // 電飾
    const lights = [[-16.6, 14], [-16.6, 22], [-16.6, 30], [-16.6, 38], [-13, 46.5], [-6.5, 50], [0, 51], [6.5, 50], [13, 46.5], [16.6, 38], [16.6, 30], [16.6, 22], [16.6, 14]];
    lights.forEach((q, i) => S.ball(q[0], F, q[1], 1.6, lamps[(i + Math.floor(t / 4)) % 4]));
    // 跳ねながら落ちる銀玉
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % 48) / 48;
      const x = Math.sin(k * 11 + i * 2.2) * 10 * (1 - k * 0.6);
      const z = 46 - k * 28 + Math.abs(Math.sin(k * Math.PI * 6)) * 2.5;
      S.ball(x, F + 2, z, 2, silver);
      S.dot(x - 0.6, F + 2, z + 1, WHITE, 4);
    }
    // 受け皿と中の玉
    S.box(0, F + 4, 6, 15, 4, 3.5, gold, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.abs(x) < 13.5 && y > F + 1 && y < F + 6.8 ? dark : gold));
    for (let i = 0; i < 6; i++) {
      S.ball(-11 + i * 3.8, F + 4 + (i % 2), 10.4 + (i === 5 ? Math.abs(Math.sin(ph * 2)) * 1.5 : 0), 1.9, silver);
    }
    S.box(0, 0, 1.2, 19, F + 2, 1.2, red.slice(0, 1).concat(red.slice(0, 4)));
    // 打ち出しハンドル
    const a = Math.sin(ph) * 0.8 + 0.8;
    S.ell(13, F + 9.6, 6, 4.2, 1.8, 4.2, silver);
    S.chain([[13, F + 11.6, 6], [13 + Math.cos(a) * 3.4, F + 11.6, 6 + Math.sin(a) * 3.4]], 1, 1, red);
    if (on) {
      const p = S.proj(-10, F + 1, 20), q = S.proj(10, F + 1, 20);
      S.spark(p[0], p[1], 2, C("#fff09a"), C("#ff9c32")); S.spark(q[0], q[1], 2, C("#fff09a"), C("#ff9c32"));
    } else { const p = S.proj(0, F + 1, 26); S.spark(p[0], p[1], 2, WHITE, C("#5ae0ff")); }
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
return pachinko_machine_iso;
},
function(){
const popcorn_maker_iso = (() => {
  // ポップコーンメーカー　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 61;
  const red = R5("#64101f", "#a3162a", "#d02432", "#ee4a3c", "#ff8268");
  const gold = R5("#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a");
  const silver = R5("#4c5478", "#8893b6", "#c8d4ec", "#ffffff");
  const corn = R5("#a8702c", "#d8a040", "#f8d878", "#fff0b4", "#fffdf0");
  const glass = R5("#8cb4dc", "#b4d0ec", "#d6ecfa", "#eef8ff", "#ffffff");
  const cream = R5("#c8a878", "#e0c494", "#f4dcb0", "#fff4d8");
  const tyre = R5("#100c18", "#1b1424", "#2a2036", "#443850");

  function build(t, S, ph) {
    // 車輪（左右の手前面）
    const wheel = x => {
      const disc = (r, y0, y1, mat, pat) => {
        const pts = [];
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; pts.push([x + Math.cos(a) * r, 7 + Math.sin(a) * r]); }
        S.ypr(y0, y1, pts, mat, pat);
      };
      disc(7, 11, 13.5, tyre);
      disc(4.6, 12, 14.5, gold, (lx, ly, z) => (Math.abs(Math.sin(Math.atan2(z - 7, lx - x) * 4)) < 0.4 ? gold.slice(0, 1).concat(gold) : gold));
      S.ball(x, 14.5, 7, 1.4, red);
    };
    wheel(-9);
    wheel(9);
    // 台座
    S.box(0, 0, 13, 16, 11, 5, red, (x, y, z) => {
      if (z > 16.4 || z < 9.4) return gold;
      if (y > 10.5 && Math.hypot(x, z - 13) < 3.4) return Math.hypot(x, z - 13) < 1.8 ? red.slice(1).concat(red[4]) : gold;
      return red;
    });
    S.box(0, 0, 18.5, 15.4, 10.4, 0.6, gold);
    // ガラス箱：奥の2面と手前の柱
    S.box(0, -9.4, 30.5, 14.5, 0.7, 11.5, glass, (x, y, z) => (Math.abs((x + z * 0.6) - 12) < 1.2 ? glass.slice(2).concat(glass[4], glass[4]) : glass));
    S.box(-14, 0, 30.5, 0.7, 10, 11.5, glass);
    for (const [x, y] of [[14, -9.4], [-14, 9.4], [14, 9.4], [-14, -9.4]]) S.box(x, y, 30.5, 1.1, 1.1, 11.5, gold);
    // 揺れる銀の釜
    const k = [0, 1, 0, -1][Math.floor(t / 2) % 4];
    S.line([-5, 2, 44], [k - 5, 2 - k, 36], C("#4c5478"));
    S.rot(mul(Rx(k * 0.1), Ry(k * 0.1)), [0, 0, 43], [k * 0.6 - 5, -k * 0.6 + 2, -1]);
    S.cyl(0, 0, 29, 35.5, 4.4, 6.4, silver);
    S.cyl(0, 0, 35.5, 36.5, 6.8, 6.8, silver, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.hypot(x, y) < 4.8 ? corn : silver));
    S.chain([[5, -3, 33], [9, -5, 35]], 1, 1, silver);
    S.rot();
    // 積もるポップコーン
    const grow = t < 40 ? t / 40 : (48 - t) / 8;
    const kernel = (x, y, z, r) => { S.ball(x, y, z, r, corn); S.ball(x + r * 0.7, y - r * 0.4, z + r * 0.3, r * 0.6, corn); };
    [[-10, -6, 0], [-4, -6, 1], [2, -6, 0], [8, -6, 0.6], [-10, 0, 0.4], [-10, 5.5, 0], [-4, 1, 0], [2, 2, 0.5], [8, 1, 0], [-4, 6, 0], [3, 6.5, 0], [9, 6, 0]]
      .forEach(q => kernel(q[0], q[1], 21 + q[2], 3));
    [[-7, -3], [0, -3], [6, -2], [-7, 4], [5, 5], [-1, 4], [10, -3]]
      .forEach((q, i) => { if (grow * 8 > i + 0.5) kernel(q[0], q[1], 24.2 + (i % 3) * 0.5, 2.7); });
    // 弾ける粒
    for (let i = 0; i < 5; i++) {
      const q = ((t + i * 10) % 24) / 24;
      const d = (i % 2 ? 1 : -1) * (3 + (i * 5) % 8);
      const x = d * q, y = (i % 3 - 1) * 5 * q, z = 34 + Math.sin(q * Math.PI * 0.75) * 4 - q * q * 10;
      S.ball(x, y, Math.min(39, z), 2.2, corn);
    }
    // 縞の屋根と金の縁
    S.box(0, 0, 42.8, 16.4, 11.6, 1.2, gold);
    S.frus(0, 0, 44, 48.8, 16, 11.4, 6, 2.5, red, (x, y, z, nx, ny) => {
      const s = Math.abs(ny) > Math.abs(nx) ? x : y + 2;
      return Math.floor((s + 40) / 4.4) % 2 ? cream : red;
    });
    for (let x = -13; x <= 13; x += 5.2) S.ball(x, 11.4, 42, 2, red);
    for (let y = -6; y <= 6; y += 5.2) S.ball(16, y, 42, 2, red);
    S.ball(0, 0, 50.5, 2.6, gold);
    // ガラスの反射
    S.line([-11, 9.4, 39], [-11, 9.4, 30], WHITE, 1);
    S.line([-9, 9.4, 39], [-9, 9.4, 35], WHITE, 1);
    if (t % 24 < 8) S.spark(70, 24, t % 24 < 4 ? 1 : 2, WHITE, C("#ffcb3d"));
    if ((t + 12) % 24 < 8) S.spark(8, 30, 2, WHITE, C("#ffcb3d"));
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
return popcorn_maker_iso;
},
function(){
const cotton_candy_machine_iso = (() => {
  // わたあめ機　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 62;
  const blue = R5("#1c5c8c", "#2c86bc", "#4cb4e0", "#86d8f4", "#d0f4ff");
  const silver = R5("#4c5478", "#8893b6", "#c8d4ec", "#ffffff");
  const pink = R5("#b83c74", "#e8629c", "#ff90bc", "#ffbcd6", "#ffe8f2");
  const wood = R5("#6a3c1e", "#8a5030", "#d89c54", "#f8c87a");
  const white = flat("#eef4ff"), gold = flat("#ffcb3d");

  function build(t, S, ph) {
    // 台座と操作部
    S.cyl(0, 0, 0, 3, 17, 17, blue.slice(0, 1).concat(blue.slice(0, 4)));
    S.cyl(0, 0, 3, 14, 16, 13, blue, (x, y, z) => {
      const a = Math.atan2(x, y);
      return Math.abs(a - 0.5) < 0.62 && z > 5 && z < 12 ? white : blue;
    });
    const knob = (az, mat, r) => S.ball(Math.sin(az) * 14.6, Math.cos(az) * 14.6, 8.5, r, mat);
    knob(0.1, flat(t % 24 < 12 ? "#ff5a6a" : "#8a1c2c"), 1.6);
    knob(0.42, gold, 1.6);
    knob(0.86, silver, 2.4);
    // 大きな受け皿
    S.cyl(0, 0, 14, 22, 17, 22.5, blue, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return z > 20.6 ? blue.slice(2).concat(blue[4], blue[4]) : blue;
      const r = Math.hypot(x, y);
      if (r > 19.8) return blue.slice(1).concat(blue[4]);
      if (r > 15.2) return blue.slice(0, 1).concat(blue.slice(0, 4));
      return blue.slice(0, 2).concat(blue[1], blue[2], blue[3]);
    });
    // 回る銀の釜
    S.over(true);
    S.cyl(0, 0, 22, 27, 6.5, 6.5, silver, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return Math.hypot(x, y) < 3 ? silver.slice(0, 1).concat(silver.slice(0, 4)) : silver;
      return Math.sin(Math.atan2(x, y) * 6 - ph * 4) > 0.75 ? silver.slice(0, 1).concat(silver.slice(0, 4)) : silver;
    });
    // 飛び交う糸
    for (let i = 0; i < 16; i++) {
      const a = ph * 3 + i * Math.PI / 8, r = 9 + (i * 5) % 9;
      S.dot(Math.cos(a) * r, Math.sin(a) * r, 23 + (i % 3), pink[3], 3);
      S.dot(Math.cos(a - 0.12) * r, Math.sin(a - 0.12) * r, 23 + (i % 3), pink[2], 3);
    }
    // 割り箸と育つ綿
    const grow = 0.5 - 0.5 * Math.cos(ph), sway = Math.sin(ph * 2) * 1.2;
    const cx = -4 + sway, cy = 2 - sway, cz = 42 + grow;
    S.chain([[3, -3, 26], [cx + 1, cy - 1, cz - 6]], 1.2, 1.2, wood);
    const R = 7.4 + grow * 2.6;
    S.ball(cx, cy, cz, R, pink);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph;
      S.ball(cx + Math.cos(a) * R * 0.75, cy + Math.sin(a) * R * 0.75, cz + Math.sin(k * 2.4) * R * 0.42, R * 0.5, pink);
    }
    S.ball(cx, cy, cz + R * 0.68, R * 0.55, pink);
    S.over(false);
    const p = S.proj(cx, cy, cz);
    for (let i = 0; i < 30; i++) {
      const q = i / 30, a = q * Math.PI * 5 + ph * 2;
      const x = p[0] + Math.round(Math.cos(a) * R * q * 1.1), y = p[1] + Math.round(Math.sin(a) * R * q * 0.9);
      S.pix(x, y, pink[4]); S.pix(x + 1, y + 1, pink[1]);
    }
    if (t % 16 < 8) S.spark(12, 18, t % 16 < 4 ? 1 : 2, WHITE, pink[2]);
    if ((t + 8) % 16 < 8) S.spark(66, 14, 2, WHITE, pink[2]);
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
return cotton_candy_machine_iso;
},
function(){
const wine_cellar_fridge_iso = (() => {
  // ワインセラー　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 60;
  const black = R5("#140e1e", "#2a2036", "#3d3150", "#57476e", "#7d6c98");
  const silver = R5("#4c5478", "#8893b6", "#c8d4ec", "#ffffff");
  const wood = R5("#5a3018", "#8a5028", "#b87a3c", "#e0a85c");
  const green = R5("#0c2c20", "#154a30", "#23703f", "#4ca860", "#a8e8b0");
  const wine = R5("#34081a", "#5e1028", "#8c1c38", "#c8405a", "#f8a0b0");
  const gold = flat("#e8b840");
  const ambers = [["#5a2c0c", "#884a12", "#b46c1a", "#dc9428"], ["#70380f", "#a86016", "#d88a22", "#f8b840"], ["#8a4a14", "#c87a1c", "#f4a830", "#ffd060"]].map(a => a.map(flat));

  function build(t, S, ph) {
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const AM = ambers[glow > 0.66 ? 2 : glow > 0.33 ? 1 : 0];
    const lampTop = flat(glow > 0.5 ? "#fff4c0" : "#ffd878");
    const off = (t / 48) * 70 - 34;
    const F = 8.4;
    // 脚
    for (const x of [-12, 12]) for (const y of [-7, 7]) S.box(x, y, 1.5, 2, 2, 1.5, black);
    // 本体と庫内（手前面に扉の中を描く）
    S.box(0, 0, 24.75, 14.6, F, 21.75, black, (x, y, z, nx, ny) => {
      if (nx > 0.9) return z < 14 && z > 7 && Math.abs(y) < 6 && Math.floor(z) % 2 ? black.slice(0, 1).concat(black.slice(0, 4)) : black;
      if (ny < 0.9) return black;
      if (z > 40.5) {
        for (let i = 0; i < 4; i++) if (Math.abs(x + 4.5 - i * 3) < 0.9 && Math.abs(z - 43.5) < 1) return flat(i <= Math.floor(t / 12) ? "#5af0e0" : "#1c5058");
        return black;
      }
      if (Math.abs(x) > 13.2 || z < 6) return black;
      if (Math.abs(x) > 12 || z < 7.4 || z > 39) return silver;
      if (z > 37) return lampTop;
      const d = Math.hypot(x / 1.4, z - 38) / 34;
      return AM[d < 0.25 ? 3 : d < 0.55 ? 2 : d < 0.85 ? 1 : 0];
    });
    // 木棚と寝かせた瓶
    [8.5, 18.5, 28.5].forEach((z, r) => {
      S.box(0, F + 1, z, 12, 1.6, 1, wood);
      for (let c = 0; c < 4; c++) {
        const x = -8.7 + c * 5.8, m = (r + c) % 3 === 1 ? wine : green;
        S.ell(x, F + 0.6, z + 3.9, 2.8, 2.4, 2.9, m);
        S.ell(x, F + 3, z + 3.9, 1.3, 1.1, 1.3, (r + c) % 2 ? gold : m);
        S.dot(x - 1.4, F + 3, z + 5.4, C("#e8ffe8"), 4);
      }
    });
    // 扉ガラスを流れる光
    for (let z = 9; z < 37; z++) {
      for (const k of [0, 1, 5]) {
        const x = off + (z - 8) * 0.55 + k * 0.9;
        if (Math.abs(x) < 12 && (Math.round(x) + z) % 2 === 0) S.dot(x, F + 4, z, C(k === 5 ? "#ffe8a0" : "#fff6d8"), 8);
      }
    }
    // 取っ手
    S.box(12.6, F + 4, 23, 0.9, 0.9, 8, silver);
    for (const z of [16, 30]) S.box(12.6, F + 2, z, 0.9, 1.5, 0.9, silver);
    if (t % 24 < 8) S.spark(11, 14, t % 24 < 4 ? 1 : 2, C("#fff6b0"), C("#ffcb3d"));
    if ((t + 12) % 24 < 8) S.spark(70, 44, 2, C("#fff6b0"), C("#ffcb3d"));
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
return wine_cellar_fridge_iso;
},
function(){
const mango_lassi_iso = (() => {
  // マンゴーラッシー　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 61;
  const mango = R5("#c86a10", "#ee8c14", "#ffac24", "#ffca48", "#ffe27c");
  const glass = R5("#6888b4", "#9cc0e4", "#d4ecfc", "#ffffff");
  const leafc = R5("#0c3c20", "#14533a", "#238a48", "#4cbc54", "#92e470");
  const wood = R5("#4a2810", "#6a3c1e", "#a86a34", "#d89c54");
  const lite = flat("#ffffff"), pale = flat("#fff6c8"), pulp = flat("#ffe27c");

  function build(t, S, ph) {
    // コースター
    S.cyl(0, 0, 0, 3, 18, 18, wood, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.hypot(x, y) < 15 ? wood.slice(1).concat(wood[4]) : wood));
    // 丸い背高グラスと中身
    const body = (x, y, z, nx, ny) => {
      const a = Math.atan2(x, y);
      const surf = 34 + Math.sin(a * 3 + ph * 2) * 1.1;
      if (z < 6) return glass;
      if (Math.abs(a + 0.45) < 0.09 && z < 32 && z > 10) return z > 24 ? pale : pulp;
      if (Math.abs(a - 1.8) < 0.05 && z < 30 && z > 12) return pulp;
      if (z > surf) return glass.slice(1).concat(glass[4]);
      if (z > surf - 1.6) return pulp;
      return Math.sin((x - y) * 0.2 + z * 0.3 + ph) > 0.9 ? mango.slice(1).concat(mango[4]) : mango;
    };
    S.cyl(0, 0, 3, 11, 9.5, 13, mango, body);
    S.cyl(0, 0, 11, 23, 13, 14.5, mango, body);
    S.cyl(0, 0, 23, 33, 14.5, 12.6, mango, body);
    S.cyl(0, 0, 33, 38, 12.6, 13.4, mango, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return body(x, y, z);
      const r = Math.hypot(x, y);
      if (r > 12) return glass.slice(2).concat(glass[3], glass[3]);
      if (r > 10.6) return glass;
      return mango.slice(1).concat(mango[4]);
    });
    // 果肉の粒
    [[0.2, 14], [1.0, 22], [-0.2, 27], [0.75, 30]].forEach((q, i) => {
      const z = q[1] + Math.sin(ph + i * 1.7) * 1.5;
      const p = S.proj(Math.sin(q[0]) * 14.3, Math.cos(q[0]) * 14.3, z);
      for (const [dx, dy, c] of [[0, 0, mango[4]], [1, 0, mango[4]], [0, 1, mango[4]], [1, 1, mango[1]]]) S.pix(p[0] + dx, p[1] + dy, c);
    });
    // 上の角切りマンゴー
    S.over(true);
    const bob = Math.sin(ph * 2);
    const cube = (x, y, z, a) => {
      S.rot(Rz(a), [x, y, z]);
      S.box(x, y, z, 3.4, 3.4, 3.4, mango.slice(1).concat(mango[4]));
      S.rot();
    };
    cube(3, -5, 41 - bob * 0.6, 0.25);
    cube(4, 4, 39 + bob * 0.8, -0.2);
    // ミントの葉
    const s = Math.sin(ph) * 0.1;
    const leaf = (az, el, len) => {
      const M = mul(Rz(az), Ry(-el));
      S.rot(M, [-4, 1, 39]);
      S.ell(-4 + len / 2 + 1, 1, 39, len / 2 + 0.8, 3.2, 1.4, leafc, (x, y) => (Math.abs(y - 1) < 0.45 ? leafc.slice(1).concat(leafc[4]) : leafc));
      S.rot();
    };
    leaf(2.55 + s, 0.55, 11);
    leaf(4.0 - s, 0.9, 11);
    leaf(1.5 + s, 0.45, 9);
    S.over(false);
    // 伝う水滴
    [[-0.95, 27, 0], [1.35, 30, 16], [0.55, 22, 32]].forEach(q => {
      const k = (t + q[2]) % 48;
      const z = q[1] - k / 3.5;
      const r = z > 23 ? 14.5 - (z - 23) * 0.19 : z > 11 ? 13 + (z - 11) * 0.125 : 9.5 + (z - 3) * 0.44;
      const p = S.proj(Math.sin(q[0]) * r, Math.cos(q[0]) * r, z);
      S.pix(p[0], p[1] - 1, glass[2]); S.pix(p[0], p[1], WHITE); S.pix(p[0] + 1, p[1], glass[2]); S.pix(p[0], p[1] + 1, glass[2]); S.pix(p[0] + 1, p[1] + 1, mango[0]);
    });
    if (t % 24 < 8) S.spark(66, 22, t % 24 < 4 ? 1 : 2, WHITE, C("#ffcb3d"));
    if ((t + 12) % 24 < 8) S.spark(11, 40, 2, WHITE, C("#ffcb3d"));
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
return mango_lassi_iso;
}
]);
