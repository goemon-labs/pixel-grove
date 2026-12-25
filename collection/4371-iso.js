window.pixelBatch("4371-iso",[
function(){
const water_polo_cap_ball_iso = (() => {
  // 水球　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let ZOOM = 1; // 画面への拡大率
  let prims = [], post = [], curM = null, curT = null, layer = 0;
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.lay = layer;
    if (curM) { const q = app(curM, o.c); o.bc = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の回り順はどちらでもよい）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(ax, pts, w0, w1, mat, pat) {
    const pl = poly2(pts, ax);
    if (ax === 0) pl.push(0, 0, 1, w1, 0, 0, -1, -w0);
    else if (ax === 1) pl.push(0, 1, 0, w1, 0, -1, 0, -w0);
    else pl.push(1, 0, 0, w1, -1, 0, 0, -w0);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }
    const m = (a + b) / 2, n = (c + d) / 2, w = (w0 + w1) / 2;
    push(0, { pl, c: ax === 0 ? [m, n, w] : ax === 1 ? [m, w, n] : [w, m, n], r: Math.hypot(b - a, d - c, w1 - w0) / 2, mat, pat });
  }
  const S = {
    xf(M, T) { curM = M || null; curT = M ? T || [0, 0, 0] : null; },
    layer() { layer++; }, // 以降の部品は、前の部品より手前に描く（ガラス越しの中身などに使う）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      push(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, pts, z0, z1, mat, pat); }, // 上へ伸びる柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, pts, y0, y1, mat, pat); }, // 奥行き方向の板（ptsはxz）
    frustum(z0, z1, ax, ay, bx, by, mat, pat, cx, cy) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const u = cx || 0, v = cy || 0, h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const s of [-1, 1]) {
        let k = (ax - bx) / h, l = Math.hypot(1, k);
        pl.push(s / l, 0, k / l, (s * u + ax + k * z0) / l);
        k = (ay - by) / h; l = Math.hypot(1, k);
        pl.push(0, s / l, k / l, (s * v + ay + k * z0) / l);
      }
      push(0, { pl, c: [u, v, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) { // 楕円体。zcを指定すると、その高さで平らに切る
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc, r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒（模様の座標は棒の根元が原点、zが長さ方向）
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
      let ux = -dy, uy = dx, l = Math.hypot(ux, uy);
      if (l < 1e-6) { ux = 1; uy = 0; l = 1; }
      ux /= l; uy /= l;
      const vx = -dz * uy, vy = dz * ux, vz = dx * uy - dy * ux;
      let M = [ux, vx, dx, uy, vy, dy, 0, vz, dz], T = a;
      const om = curM, ot = curT;
      if (om) { const q = app(om, a); T = [q[0] + ot[0], q[1] + ot[1], q[2] + ot[2]]; M = mul(om, M); }
      curM = M; curT = T;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    chain(pts, r0, r1, mat, pat) { // 点列を丸棒と球でつなぐ（ひも・持ち手など）
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ell(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, b, b, mat, pat);
      }
      S.ell(pts[0][0], pts[0][1], pts[0][2], r0, r0, r0, mat, pat);
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      let p = [x, y, z];
      if (curM) { const q = app(curM, p); p = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + ZOOM * (p[0] - p[1])), Math.round(OY + ZOOM * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    line(a, b, c, w) { // 画面上の線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let k = 0; k < (w || 1); k++) for (let j = 0; j < (w || 1); j++) S.dot(x + k, y + j, c);
      }
    },
    spark(x, y, r, c) {
      for (let k = -r; k <= r; k++) {
        const q = Math.abs(k) === r && r > 1 ? c : WHITE;
        S.dot(x + k, y, q); S.dot(x, y + k, q);
      }
    },
    blob(x, y, r, c) { // 画面上の小さな丸粒
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.5) S.dot(x + i, y + j, c);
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 視線上で一番手前の点は、端のふた面か側面のどちらか
      const rad = v => q[4] + kk * (oz + v * dz - q[2]);
      const inside = v => Math.hypot(ux + v * dx, uy + v * dy) <= rad(v);
      if (zb < 1e8 && inside(zb)) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb >= za && sb <= zb && rad(sb) >= 0) s = sb;
        else if (sa >= za && sa <= zb && rad(sa) >= 0) s = sa;
        else return false;
        const x = ux + s * dx, y = uy + s * dy, r = rad(s);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      if (p.zc !== undefined && oz + s * dz > p.zc) {
        s = (p.zc - oz) / dz;
        if (s < (-B - sq) / A) return false;
        cut = true;
      }
      if (cut) { hnx = 0; hny = 0; hnz = 1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; layer = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + ZOOM * (p.bc[0] - p.bc[1]), by = OY + ZOOM * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = ZOOM * p.r * 1.4143 + 1, ry = ZOOM * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZOOM, sy = (y + 0.5 - OY) / ZOOM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.lay * 1000 + X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 54;
  const water = ["#1f68ac", "#2f92d0", "#62c0ea", "#c4f0ff"].map(c => ramp(c, 0.3));
  const white = ramp("#eef2fc", 0.4), blue = ramp("#356ccc"), yellow = ramp("#f8c820", 0.45), orange = ramp("#c4781c");
  function build(t) {
    const u = (t + 14) % N, air = u < 34 ? Math.sin(u * Math.PI / 34) : 0;
    const bz = 7 + 26 * air, bx = 8, by = -6;
    const bob = 1.2 * Math.sin(t * TAU / 24);
    // 水面
    S.cyl(0, 0, -4, 0, 23, 23, water[1], (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return water[0];
      const r = Math.hypot(x, y), w = Math.sin(x * 0.55 + Math.sin(y * 0.35) * 2 + t * TAU / 24) + Math.sin(y * 0.6 - t * TAU / 24);
      return r > 21.5 ? water[2] : w > 1.35 ? water[2] : water[1];
    });
    // 帽子（水に浮かぶ半球と耳当て）
    const cx = -9, cy = 7;
    S.ell(cx, cy, 2 + bob, 11, 11, 12.5, white, (x, y, z) => (Math.abs((x - cx) - (y - cy)) < 1.2 && z > 9 + bob ? blue : z < 3.6 + bob ? blue : white));
    S.ell(cx, cy, 15 + bob, 1.8, 1.8, 1, blue);
    const ear = [cx + 3.2, cy + 10.2, 7.5 + bob];
    S.ell(ear[0], ear[1], ear[2], 4.6, 2.4, 4.8, blue);
    S.ell(ear[0] + 0.4, ear[1] + 1.6, ear[2], 2.8, 1.4, 3, white);
    const e = S.proj(ear[0] + 0.6, ear[1] + 3.2, ear[2]);
    for (const [a, b] of [[-1, -1], [1, -1], [0, 1]]) S.dot(e[0] + a, e[1] + b, hex("#27449a"));
    S.chain([[ear[0], ear[1], 3 + bob], [ear[0] + 5, ear[1] - 1, 1], [ear[0] + 10, ear[1] - 6, 1]], 0.8, 0.8, white);
    // 黄色いざらつき球
    const a = u * TAU / 17;
    S.ell(bx, by, bz, 8.8, 8.8, 8.8, yellow, (x, y, z, nx, ny, nz) => {
      const p = nx * Math.cos(a) + ny * Math.sin(a), q = -nx * Math.sin(a) + ny * Math.cos(a);
      if (Math.abs(p * 0.7 + nz * 0.7) < 0.075 || Math.abs(q) < 0.065) return orange;
      return ((Math.floor(x * 0.8) + Math.floor(z * 0.8) * 2) & 3) === 0 && Math.floor(y * 0.8) & 1 ? ramp("#d69c16") : yellow;
    });
    const g = S.proj(bx - 1, by + 4, bz + 6);
    S.dot(g[0], g[1], WHITE); S.dot(g[0] + 1, g[1] - 1, WHITE);
    const c = S.proj(bx, by, 0);
    // 水しぶき
    if (u >= 34 || u < 8) {
      const k = u >= 34 ? (u - 34) / 22 : (u + 14) / 22;
      for (const [dx, dy] of [[-17, -12], [-11, -18], [11, -17], [16, -9], [-18, -4], [18, -2]]) {
        const x = c[0] + Math.round(dx * (0.55 + 0.45 * k)), y = c[1] + Math.round(dy * Math.sin(Math.min(1, k) * 2.4));
        S.dot(x, y, hex("#ffffff")); S.dot(x, y + 1, hex("#62c0ea")); S.dot(x + 1, y + 1, hex("#62c0ea"));
      }
    }
    if (bz < 17) for (let i = 0; i <= 20; i++) {
      const th = i / 20 * TAU, x = c[0] + Math.round(Math.cos(th) * 14), y = c[1] + Math.round(Math.sin(th) * 6.5);
      if (Math.sin(th) > -0.1) S.dot(x, y, hex("#c4f0ff"));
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
return water_polo_cap_ball_iso;
},
function(){
const hammer_throw_iso = (() => {
  // ハンマー投げの鉄球　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let ZOOM = 1; // 画面への拡大率
  let prims = [], post = [], curM = null, curT = null, layer = 0;
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.lay = layer;
    if (curM) { const q = app(curM, o.c); o.bc = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の回り順はどちらでもよい）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(ax, pts, w0, w1, mat, pat) {
    const pl = poly2(pts, ax);
    if (ax === 0) pl.push(0, 0, 1, w1, 0, 0, -1, -w0);
    else if (ax === 1) pl.push(0, 1, 0, w1, 0, -1, 0, -w0);
    else pl.push(1, 0, 0, w1, -1, 0, 0, -w0);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }
    const m = (a + b) / 2, n = (c + d) / 2, w = (w0 + w1) / 2;
    push(0, { pl, c: ax === 0 ? [m, n, w] : ax === 1 ? [m, w, n] : [w, m, n], r: Math.hypot(b - a, d - c, w1 - w0) / 2, mat, pat });
  }
  const S = {
    xf(M, T) { curM = M || null; curT = M ? T || [0, 0, 0] : null; },
    layer() { layer++; }, // 以降の部品は、前の部品より手前に描く（ガラス越しの中身などに使う）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      push(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, pts, z0, z1, mat, pat); }, // 上へ伸びる柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, pts, y0, y1, mat, pat); }, // 奥行き方向の板（ptsはxz）
    frustum(z0, z1, ax, ay, bx, by, mat, pat, cx, cy) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const u = cx || 0, v = cy || 0, h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const s of [-1, 1]) {
        let k = (ax - bx) / h, l = Math.hypot(1, k);
        pl.push(s / l, 0, k / l, (s * u + ax + k * z0) / l);
        k = (ay - by) / h; l = Math.hypot(1, k);
        pl.push(0, s / l, k / l, (s * v + ay + k * z0) / l);
      }
      push(0, { pl, c: [u, v, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) { // 楕円体。zcを指定すると、その高さで平らに切る
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc, r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒（模様の座標は棒の根元が原点、zが長さ方向）
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
      let ux = -dy, uy = dx, l = Math.hypot(ux, uy);
      if (l < 1e-6) { ux = 1; uy = 0; l = 1; }
      ux /= l; uy /= l;
      const vx = -dz * uy, vy = dz * ux, vz = dx * uy - dy * ux;
      let M = [ux, vx, dx, uy, vy, dy, 0, vz, dz], T = a;
      const om = curM, ot = curT;
      if (om) { const q = app(om, a); T = [q[0] + ot[0], q[1] + ot[1], q[2] + ot[2]]; M = mul(om, M); }
      curM = M; curT = T;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    chain(pts, r0, r1, mat, pat) { // 点列を丸棒と球でつなぐ（ひも・持ち手など）
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ell(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, b, b, mat, pat);
      }
      S.ell(pts[0][0], pts[0][1], pts[0][2], r0, r0, r0, mat, pat);
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      let p = [x, y, z];
      if (curM) { const q = app(curM, p); p = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + ZOOM * (p[0] - p[1])), Math.round(OY + ZOOM * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    line(a, b, c, w) { // 画面上の線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let k = 0; k < (w || 1); k++) for (let j = 0; j < (w || 1); j++) S.dot(x + k, y + j, c);
      }
    },
    spark(x, y, r, c) {
      for (let k = -r; k <= r; k++) {
        const q = Math.abs(k) === r && r > 1 ? c : WHITE;
        S.dot(x + k, y, q); S.dot(x, y + k, q);
      }
    },
    blob(x, y, r, c) { // 画面上の小さな丸粒
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.5) S.dot(x + i, y + j, c);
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 視線上で一番手前の点は、端のふた面か側面のどちらか
      const rad = v => q[4] + kk * (oz + v * dz - q[2]);
      const inside = v => Math.hypot(ux + v * dx, uy + v * dy) <= rad(v);
      if (zb < 1e8 && inside(zb)) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb >= za && sb <= zb && rad(sb) >= 0) s = sb;
        else if (sa >= za && sa <= zb && rad(sa) >= 0) s = sa;
        else return false;
        const x = ux + s * dx, y = uy + s * dy, r = rad(s);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      if (p.zc !== undefined && oz + s * dz > p.zc) {
        s = (p.zc - oz) / dz;
        if (s < (-B - sq) / A) return false;
        cut = true;
      }
      if (cut) { hnx = 0; hny = 0; hnz = 1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; layer = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + ZOOM * (p.bc[0] - p.bc[1]), by = OY + ZOOM * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = ZOOM * p.r * 1.4143 + 1, ry = ZOOM * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZOOM, sy = (y + 0.5 - OY) / ZOOM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.lay * 1000 + X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 46;
  ZOOM = 0.93;
  const steel = ramp("#9fa9c4", 0.55), silver = ramp("#cfd8ea", 0.45), gold = ramp("#eeb02c"), black = ramp("#403b53"), red = ramp("#ec4a40");
  function build(t) {
    const a = t * TAU / 24 - 0.75, R = 20;
    const at = v => [Math.cos(v) * R, Math.sin(v) * R, 8 * Math.cos(v - 3.9)];
    // 勢いの弧
    for (let k = 30; k >= 7; k--) {
      const p = S.proj(...at(a - k * 0.085));
      S.blob(p[0], p[1], k < 14 ? 2 : k < 21 ? 1 : 0, hex(k < 14 ? "#86e2e2" : k < 21 ? "#48bccb" : "#2b8ea8"));
    }
    const b = at(a), c = Math.cos(a), s = Math.sin(a);
    // 鋼線
    S.rod([c * 3, s * 3, 0.5], b, 1, 1, silver);
    // 三角の握り
    const P = (u, v) => [c * u - s * v, s * u + c * v, 0];
    const tri = [P(3, 0), P(-4.5, -5.5), P(-4.5, 5.5)];
    for (let i = 0; i < 3; i++) S.rod(tri[i], tri[(i + 1) % 3], 1.4, 1.4, i === 1 ? black : gold);
    for (const p of tri) S.ell(p[0], p[1], p[2], 1.7, 1.7, 1.7, red);
    // 鉄球
    S.ell(b[0] - c * 6, b[1] - s * 6, b[2] * 0.82, 2.2, 2.2, 2.2, silver);
    S.ell(b[0], b[1], b[2], 6.6, 6.6, 6.6, steel);
    const g = S.proj(b[0] - 1, b[1] + 4, b[2] + 5);
    S.dot(g[0], g[1], WHITE); S.dot(g[0] + 1, g[1], WHITE); S.dot(g[0], g[1] + 1, WHITE);
    if (t % 12 < 6) S.spark(g[0], g[1], t % 12 < 3 ? 3 : 1, hex("#cfd8ea"));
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
return hammer_throw_iso;
},
function(){
const sepak_takraw_ball_iso = (() => {
  // セパタクロー球　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let ZOOM = 1; // 画面への拡大率
  let prims = [], post = [], curM = null, curT = null, layer = 0;
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.lay = layer;
    if (curM) { const q = app(curM, o.c); o.bc = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の回り順はどちらでもよい）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(ax, pts, w0, w1, mat, pat) {
    const pl = poly2(pts, ax);
    if (ax === 0) pl.push(0, 0, 1, w1, 0, 0, -1, -w0);
    else if (ax === 1) pl.push(0, 1, 0, w1, 0, -1, 0, -w0);
    else pl.push(1, 0, 0, w1, -1, 0, 0, -w0);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }
    const m = (a + b) / 2, n = (c + d) / 2, w = (w0 + w1) / 2;
    push(0, { pl, c: ax === 0 ? [m, n, w] : ax === 1 ? [m, w, n] : [w, m, n], r: Math.hypot(b - a, d - c, w1 - w0) / 2, mat, pat });
  }
  const S = {
    xf(M, T) { curM = M || null; curT = M ? T || [0, 0, 0] : null; },
    layer() { layer++; }, // 以降の部品は、前の部品より手前に描く（ガラス越しの中身などに使う）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      push(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, pts, z0, z1, mat, pat); }, // 上へ伸びる柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, pts, y0, y1, mat, pat); }, // 奥行き方向の板（ptsはxz）
    frustum(z0, z1, ax, ay, bx, by, mat, pat, cx, cy) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const u = cx || 0, v = cy || 0, h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const s of [-1, 1]) {
        let k = (ax - bx) / h, l = Math.hypot(1, k);
        pl.push(s / l, 0, k / l, (s * u + ax + k * z0) / l);
        k = (ay - by) / h; l = Math.hypot(1, k);
        pl.push(0, s / l, k / l, (s * v + ay + k * z0) / l);
      }
      push(0, { pl, c: [u, v, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) { // 楕円体。zcを指定すると、その高さで平らに切る
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc, r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒（模様の座標は棒の根元が原点、zが長さ方向）
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
      let ux = -dy, uy = dx, l = Math.hypot(ux, uy);
      if (l < 1e-6) { ux = 1; uy = 0; l = 1; }
      ux /= l; uy /= l;
      const vx = -dz * uy, vy = dz * ux, vz = dx * uy - dy * ux;
      let M = [ux, vx, dx, uy, vy, dy, 0, vz, dz], T = a;
      const om = curM, ot = curT;
      if (om) { const q = app(om, a); T = [q[0] + ot[0], q[1] + ot[1], q[2] + ot[2]]; M = mul(om, M); }
      curM = M; curT = T;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    chain(pts, r0, r1, mat, pat) { // 点列を丸棒と球でつなぐ（ひも・持ち手など）
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ell(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, b, b, mat, pat);
      }
      S.ell(pts[0][0], pts[0][1], pts[0][2], r0, r0, r0, mat, pat);
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      let p = [x, y, z];
      if (curM) { const q = app(curM, p); p = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + ZOOM * (p[0] - p[1])), Math.round(OY + ZOOM * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    line(a, b, c, w) { // 画面上の線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let k = 0; k < (w || 1); k++) for (let j = 0; j < (w || 1); j++) S.dot(x + k, y + j, c);
      }
    },
    spark(x, y, r, c) {
      for (let k = -r; k <= r; k++) {
        const q = Math.abs(k) === r && r > 1 ? c : WHITE;
        S.dot(x + k, y, q); S.dot(x, y + k, q);
      }
    },
    blob(x, y, r, c) { // 画面上の小さな丸粒
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.5) S.dot(x + i, y + j, c);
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 視線上で一番手前の点は、端のふた面か側面のどちらか
      const rad = v => q[4] + kk * (oz + v * dz - q[2]);
      const inside = v => Math.hypot(ux + v * dx, uy + v * dy) <= rad(v);
      if (zb < 1e8 && inside(zb)) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb >= za && sb <= zb && rad(sb) >= 0) s = sb;
        else if (sa >= za && sa <= zb && rad(sa) >= 0) s = sa;
        else return false;
        const x = ux + s * dx, y = uy + s * dy, r = rad(s);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      if (p.zc !== undefined && oz + s * dz > p.zc) {
        s = (p.zc - oz) / dz;
        if (s < (-B - sq) / A) return false;
        cut = true;
      }
      if (cut) { hnx = 0; hny = 0; hnz = 1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; layer = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + ZOOM * (p.bc[0] - p.bc[1]), by = OY + ZOOM * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = ZOOM * p.r * 1.4143 + 1, ry = ZOOM * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZOOM, sy = (y + 0.5 - OY) / ZOOM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.lay * 1000 + X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 63;
  const band = ramp("#f8c820", 0.45), bandHi = ramp("#ffe44c", 0.35), edge = ramp("#b07c14", 0.45), inner = flat("#8a5a14"), deep = flat("#3a2230");
  const g0 = 0.5257, g1 = 0.8507;
  const axes = [[0, g0, g1], [0, -g0, g1], [g0, g1, 0], [-g0, g1, 0], [g1, 0, g0], [g1, 0, -g0]];
  function build(t) {
    const u = t % 24, up = Math.sin(u * Math.PI / 24);
    const sq = u < 2 || u > 22 ? 1.6 : 0;
    const R = 17.5, rx = R + sq, rz = R - sq, cz = rz + 4 + 14 * up;
    const a = t * TAU / N, tilt = 0.5;
    // 床の影
    S.cyl(0, 0, -1, 0, 15 - 6 * up, 15 - 6 * up, flat("#8c93b4"));
    const dist = (x, y, z) => {
      const X = x * Math.cos(a) + y * Math.sin(a), Y = -x * Math.sin(a) + y * Math.cos(a);
      const p = [X, Y * Math.cos(tilt) - z * Math.sin(tilt), Y * Math.sin(tilt) + z * Math.cos(tilt)];
      let best = 9;
      for (const n of axes) best = Math.min(best, Math.abs(p[0] * n[0] + p[1] * n[1] + p[2] * n[2]));
      return best;
    };
    S.layer();
    S.ell(0, 0, cz, rx, rx, rz, band, (x, y, z, nx, ny, nz) => {
      const v = dist(nx, ny, nz);
      if (v < 0.15) return v > 0.115 ? edge : v < 0.03 ? edge : v < 0.075 ? bandHi : band;
      // 穴の奥に裏側の帯が見える
      const d = 2 * (nx + ny + nz) / 3;
      return dist(nx - d, ny - d, nz - d) < 0.12 ? inner : deep;
    });
    const g = S.proj(-7, 9, cz + 9);
    S.dot(g[0], g[1], WHITE); S.dot(g[0] + 1, g[1] - 1, WHITE);
    const f = S.proj(0, 0, 0);
    if (u < 4) {
      for (const s of [-1, 1]) {
        S.line([f[0] + s * 17, f[1] + 3], [f[0] + s * 25, f[1]], hex("#ffa23c"));
        S.line([f[0] + s * 13, f[1] + 8], [f[0] + s * 20, f[1] + 9], hex("#ffd84a"));
      }
    } else if (u < 14) {
      for (const x of [-11, 0, 11]) S.line([f[0] + x, f[1] - Math.round(14 * up) - 2 + (x ? 0 : 3)], [f[0] + x, f[1] - 3], hex("#9fa9c4"));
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
return sepak_takraw_ball_iso;
},
function(){
const pickleball_paddle_iso = (() => {
  // ピックルボール　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let ZOOM = 1; // 画面への拡大率
  let prims = [], post = [], curM = null, curT = null, layer = 0;
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.lay = layer;
    if (curM) { const q = app(curM, o.c); o.bc = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の回り順はどちらでもよい）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(ax, pts, w0, w1, mat, pat) {
    const pl = poly2(pts, ax);
    if (ax === 0) pl.push(0, 0, 1, w1, 0, 0, -1, -w0);
    else if (ax === 1) pl.push(0, 1, 0, w1, 0, -1, 0, -w0);
    else pl.push(1, 0, 0, w1, -1, 0, 0, -w0);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }
    const m = (a + b) / 2, n = (c + d) / 2, w = (w0 + w1) / 2;
    push(0, { pl, c: ax === 0 ? [m, n, w] : ax === 1 ? [m, w, n] : [w, m, n], r: Math.hypot(b - a, d - c, w1 - w0) / 2, mat, pat });
  }
  const S = {
    xf(M, T) { curM = M || null; curT = M ? T || [0, 0, 0] : null; },
    layer() { layer++; }, // 以降の部品は、前の部品より手前に描く（ガラス越しの中身などに使う）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      push(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, pts, z0, z1, mat, pat); }, // 上へ伸びる柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, pts, y0, y1, mat, pat); }, // 奥行き方向の板（ptsはxz）
    frustum(z0, z1, ax, ay, bx, by, mat, pat, cx, cy) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const u = cx || 0, v = cy || 0, h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const s of [-1, 1]) {
        let k = (ax - bx) / h, l = Math.hypot(1, k);
        pl.push(s / l, 0, k / l, (s * u + ax + k * z0) / l);
        k = (ay - by) / h; l = Math.hypot(1, k);
        pl.push(0, s / l, k / l, (s * v + ay + k * z0) / l);
      }
      push(0, { pl, c: [u, v, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) { // 楕円体。zcを指定すると、その高さで平らに切る
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc, r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒（模様の座標は棒の根元が原点、zが長さ方向）
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
      let ux = -dy, uy = dx, l = Math.hypot(ux, uy);
      if (l < 1e-6) { ux = 1; uy = 0; l = 1; }
      ux /= l; uy /= l;
      const vx = -dz * uy, vy = dz * ux, vz = dx * uy - dy * ux;
      let M = [ux, vx, dx, uy, vy, dy, 0, vz, dz], T = a;
      const om = curM, ot = curT;
      if (om) { const q = app(om, a); T = [q[0] + ot[0], q[1] + ot[1], q[2] + ot[2]]; M = mul(om, M); }
      curM = M; curT = T;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    chain(pts, r0, r1, mat, pat) { // 点列を丸棒と球でつなぐ（ひも・持ち手など）
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ell(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, b, b, mat, pat);
      }
      S.ell(pts[0][0], pts[0][1], pts[0][2], r0, r0, r0, mat, pat);
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      let p = [x, y, z];
      if (curM) { const q = app(curM, p); p = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + ZOOM * (p[0] - p[1])), Math.round(OY + ZOOM * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    line(a, b, c, w) { // 画面上の線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let k = 0; k < (w || 1); k++) for (let j = 0; j < (w || 1); j++) S.dot(x + k, y + j, c);
      }
    },
    spark(x, y, r, c) {
      for (let k = -r; k <= r; k++) {
        const q = Math.abs(k) === r && r > 1 ? c : WHITE;
        S.dot(x + k, y, q); S.dot(x, y + k, q);
      }
    },
    blob(x, y, r, c) { // 画面上の小さな丸粒
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.5) S.dot(x + i, y + j, c);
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 視線上で一番手前の点は、端のふた面か側面のどちらか
      const rad = v => q[4] + kk * (oz + v * dz - q[2]);
      const inside = v => Math.hypot(ux + v * dx, uy + v * dy) <= rad(v);
      if (zb < 1e8 && inside(zb)) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb >= za && sb <= zb && rad(sb) >= 0) s = sb;
        else if (sa >= za && sa <= zb && rad(sa) >= 0) s = sa;
        else return false;
        const x = ux + s * dx, y = uy + s * dy, r = rad(s);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      if (p.zc !== undefined && oz + s * dz > p.zc) {
        s = (p.zc - oz) / dz;
        if (s < (-B - sq) / A) return false;
        cut = true;
      }
      if (cut) { hnx = 0; hny = 0; hnz = 1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; layer = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + ZOOM * (p.bc[0] - p.bc[1]), by = OY + ZOOM * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = ZOOM * p.r * 1.4143 + 1, ry = ZOOM * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZOOM, sy = (y + 0.5 - OY) / ZOOM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.lay * 1000 + X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 30, OY = 56;
  const rim = ramp("#403b53"), face = ramp("#48bccb", 0.4), faceHi = ramp("#86e2e2", 0.3), faceDk = ramp("#2b8ea8"), white = ramp("#f3f6ff", 0.25);
  const blue = ramp("#356ccc"), yellow = ramp("#f8c820", 0.4), hole = flat("#8a5a14");
  const round = (x0, z0, x1, z1, r) => {
    const p = [];
    [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]].forEach(c => {
      for (let i = 0; i <= 4; i++) { const q = c[2] * Math.PI / 2 + i * Math.PI / 8; p.push([c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r]); }
    });
    return p;
  };
  function build(t) {
    const u = t % 24, out = Math.sin(u * Math.PI / 24);
    const swing = u < 6 ? 0.28 * (1 - u / 6) : u > 18 ? -0.18 * Math.sin((u - 18) / 6 * Math.PI / 2) : 0;
    const ang = 0.34 + swing;
    // 板（握りの根元を中心に振る）
    S.xf(Ry(ang), [-8, 0, 1]);
    S.rod([0, 0, 0], [0, 0, 15], 3.2, 3.2, rim, (x, y, z) => (Math.floor(z + Math.atan2(y, x) * 2 + 20) % 5 < 1 ? ramp("#8c87aa") : rim));
    S.ell(0, 0, 0, 4.2, 4.2, 2.6, blue);
    S.fpr(-2, 1.6, round(-14, 13, 14, 45, 9), rim);
    S.fpr(1.6, 2.6, round(-12, 15, 12, 43, 7.5), face, (x, y, z) => {
      if (Math.abs(x + 8) < 0.7 && z > 21 && z < 38) return ramp("#d6fffa", 0.2);
      const v = x * 1.1 + (z - 29);
      if (v > -5 && v < -0.5) return white;
      if (v > -10 && v < -8) return blue;
      return x < -4 ? faceHi : x < 5 ? face : faceDk;
    });
    S.xf(null);
    // 穴の開いた球
    const bx = 9 + 11 * out, by = -5 - 11 * out, bz = 25 + 13 * out;
    for (let k = 3; k >= 1; k--) {
      const w = Math.sin((u - k * 1.1) * Math.PI / 24);
      if (u > 1 && u < 12 && w > 0) { const p = S.proj(9 + 11 * w, -5 - 11 * w, 25 + 13 * w); S.blob(p[0], p[1], 4 - k, hex("#ffe44c")); }
    }
    const a = t * TAU / 12;
    const holes = [[0, 1, 1.6], [0, -1, 1.6], [0, 1, -1.6], [0, -1, -1.6], [1, 1.6, 0], [-1, 1.6, 0], [1, -1.6, 0], [-1, -1.6, 0], [1.6, 0, 1], [1.6, 0, -1], [-1.6, 0, 1], [-1.6, 0, -1]].map(h => {
      const l = Math.hypot(...h), x = h[0] / l, y = h[1] / l;
      return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), h[2] / l];
    });
    S.layer();
    S.ell(bx, by, bz, 7.2, 7.2, 7.2, yellow, (x, y, z, nx, ny, nz) => (holes.some(h => h[0] * nx + h[1] * ny + h[2] * nz > 0.952) ? hole : yellow));
    // 打ち返した瞬間の衝撃線
    if (u < 4) {
      const p = S.proj(bx, by, bz), r = 10 + u;
      for (let i = 0; i < 5; i++) {
        const q = -2.2 + i * 0.85;
        S.line([p[0] + Math.cos(q) * r, p[1] + Math.sin(q) * r], [p[0] + Math.cos(q) * (r + 3), p[1] + Math.sin(q) * (r + 3)], hex("#ffa23c"));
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
return pickleball_paddle_iso;
},
function(){
const road_thermometer_iso = (() => {
  // 街頭の温度塔　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let ZOOM = 1; // 画面への拡大率
  let prims = [], post = [], curM = null, curT = null, layer = 0;
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.lay = layer;
    if (curM) { const q = app(curM, o.c); o.bc = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の回り順はどちらでもよい）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(ax, pts, w0, w1, mat, pat) {
    const pl = poly2(pts, ax);
    if (ax === 0) pl.push(0, 0, 1, w1, 0, 0, -1, -w0);
    else if (ax === 1) pl.push(0, 1, 0, w1, 0, -1, 0, -w0);
    else pl.push(1, 0, 0, w1, -1, 0, 0, -w0);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }
    const m = (a + b) / 2, n = (c + d) / 2, w = (w0 + w1) / 2;
    push(0, { pl, c: ax === 0 ? [m, n, w] : ax === 1 ? [m, w, n] : [w, m, n], r: Math.hypot(b - a, d - c, w1 - w0) / 2, mat, pat });
  }
  const S = {
    xf(M, T) { curM = M || null; curT = M ? T || [0, 0, 0] : null; },
    layer() { layer++; }, // 以降の部品は、前の部品より手前に描く（ガラス越しの中身などに使う）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      push(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, pts, z0, z1, mat, pat); }, // 上へ伸びる柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, pts, y0, y1, mat, pat); }, // 奥行き方向の板（ptsはxz）
    frustum(z0, z1, ax, ay, bx, by, mat, pat, cx, cy) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const u = cx || 0, v = cy || 0, h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const s of [-1, 1]) {
        let k = (ax - bx) / h, l = Math.hypot(1, k);
        pl.push(s / l, 0, k / l, (s * u + ax + k * z0) / l);
        k = (ay - by) / h; l = Math.hypot(1, k);
        pl.push(0, s / l, k / l, (s * v + ay + k * z0) / l);
      }
      push(0, { pl, c: [u, v, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) { // 楕円体。zcを指定すると、その高さで平らに切る
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc, r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒（模様の座標は棒の根元が原点、zが長さ方向）
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
      let ux = -dy, uy = dx, l = Math.hypot(ux, uy);
      if (l < 1e-6) { ux = 1; uy = 0; l = 1; }
      ux /= l; uy /= l;
      const vx = -dz * uy, vy = dz * ux, vz = dx * uy - dy * ux;
      let M = [ux, vx, dx, uy, vy, dy, 0, vz, dz], T = a;
      const om = curM, ot = curT;
      if (om) { const q = app(om, a); T = [q[0] + ot[0], q[1] + ot[1], q[2] + ot[2]]; M = mul(om, M); }
      curM = M; curT = T;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = om; curT = ot;
    },
    chain(pts, r0, r1, mat, pat) { // 点列を丸棒と球でつなぐ（ひも・持ち手など）
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ell(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, b, b, mat, pat);
      }
      S.ell(pts[0][0], pts[0][1], pts[0][2], r0, r0, r0, mat, pat);
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      let p = [x, y, z];
      if (curM) { const q = app(curM, p); p = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + ZOOM * (p[0] - p[1])), Math.round(OY + ZOOM * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    line(a, b, c, w) { // 画面上の線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let k = 0; k < (w || 1); k++) for (let j = 0; j < (w || 1); j++) S.dot(x + k, y + j, c);
      }
    },
    spark(x, y, r, c) {
      for (let k = -r; k <= r; k++) {
        const q = Math.abs(k) === r && r > 1 ? c : WHITE;
        S.dot(x + k, y, q); S.dot(x, y + k, q);
      }
    },
    blob(x, y, r, c) { // 画面上の小さな丸粒
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.5) S.dot(x + i, y + j, c);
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 視線上で一番手前の点は、端のふた面か側面のどちらか
      const rad = v => q[4] + kk * (oz + v * dz - q[2]);
      const inside = v => Math.hypot(ux + v * dx, uy + v * dy) <= rad(v);
      if (zb < 1e8 && inside(zb)) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb >= za && sb <= zb && rad(sb) >= 0) s = sb;
        else if (sa >= za && sa <= zb && rad(sa) >= 0) s = sa;
        else return false;
        const x = ux + s * dx, y = uy + s * dy, r = rad(s);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      if (p.zc !== undefined && oz + s * dz > p.zc) {
        s = (p.zc - oz) / dz;
        if (s < (-B - sq) / A) return false;
        cut = true;
      }
      if (cut) { hnx = 0; hny = 0; hnz = 1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; layer = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + ZOOM * (p.bc[0] - p.bc[1]), by = OY + ZOOM * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = ZOOM * p.r * 1.4143 + 1, ry = ZOOM * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZOOM, sy = (y + 0.5 - OY) / ZOOM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.lay * 1000 + X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 65;
  ZOOM = 0.93;
  const white = ramp("#eef0fa", 0.4), tube = ramp("#c4dcf0", 0.25), red = ramp("#d8242e", 0.4), silver = ramp("#9fa9c4"), black = flat("#2a2636");
  const sun = ramp("#f8c820", 0.3), ray = ramp("#f07a24", 0.3);
  function build(t) {
    const ph = t * TAU / N, level = 20 - 7 * Math.cos(ph);
    // 台座
    S.box(0, 0, 1.5, 11, 9, 1.5, silver);
    S.box(0, 0, 3.6, 9, 7.5, 0.8, silver);
    // 白い柱
    S.box(0, 0, 21, 8, 6, 17, white);
    S.box(0, 0, 39.2, 9, 7, 1.4, silver);
    // 前面の温度計
    const front = 6.6;
    S.box(0, 6.2, 23.5, 3.2, 0.4, 13, tube, (x, y, z) => {
      if (Math.abs(x) < 1.5 && z < 9 + level) return z > 8 + level ? ramp("#ff6a58", 0.3) : red;
      return Math.abs(x + 1.6) < 0.6 ? flat("#ffffff") : tube;
    });
    S.ell(0, front, 9.5, 4.6, 2.2, 4.6, red);
    for (let z = 15; z <= 35; z += 4) {
      const long = (z - 15) % 8 === 0;
      for (const s of [-1, 1]) S.line(S.proj(s * 4.2, front, z), S.proj(s * (long ? 7.2 : 5.8), front, z), black[0]);
    }
    const g = S.proj(-1.6, front + 2.4, 11);
    S.dot(g[0], g[1], WHITE); S.dot(g[0] + 1, g[1] - 1, WHITE);
    // 太陽の飾り
    S.cyl(0, 0, 40, 46, 1.6, 1.6, silver);
    const c = [0, 0, 51], ex = [Math.SQRT1_2, -Math.SQRT1_2, 0];
    for (let i = 0; i < 10; i++) {
      const q = i * TAU / 10 + ph / 2 * (10 / 10) * 0 + i * 0 + t * TAU / N / 5;
      const r = 11.5 + ((i + Math.floor(t / 6)) % 2) * 1.5;
      const at = d => [c[0] + ex[0] * Math.cos(q) * d, c[1] + ex[1] * Math.cos(q) * d, c[2] + Math.sin(q) * d];
      S.rod(at(7.5), at(r), 1.4, 0.5, i % 2 ? ray : sun);
    }
    S.ell(c[0], c[1], c[2], 6.6, 6.6, 6.6, sun);
    const f = S.proj(c[0] + 4, c[1] + 4, c[2] + 3);
    for (const s of [-1, 1]) { S.dot(f[0] + s * 3, f[1] - 1, OUT); S.dot(f[0] + s * 3, f[1], OUT); S.dot(f[0] + s * 4, f[1] + 2, hex("#f07a24")); }
    for (const [a, b] of [[-2, 2], [-1, 3], [0, 3], [1, 3], [2, 2]]) S.dot(f[0] + a, f[1] + b, hex("#8a3014"));
    if (t % 12 < 6) S.spark(61, 12, t % 12 < 3 ? 3 : 1, hex("#ffd84a"));
    else S.spark(20, 23, t % 12 < 9 ? 2 : 1, hex("#ffd84a"));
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
return road_thermometer_iso;
},
function(){
const steam_street_clock_iso = (() => {
  // 蒸気時計　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 63, K = 0.88;
  const iron = ramp("#245248", 0.6), ironHi = ramp("#3d7866", 0.55), gold = ramp("#eaaa22", 0.55), face = ramp("#f4f0e6", 0.4);
  const navy = ramp("#262d68", 0.5), steam = ramp("#eeeaf4", 0.22, "#7b859c"), hand = C("#251728"), red = C("#cc2a34");
  const oct = r => [[r, r * 0.45], [r * 0.45, r], [-r * 0.45, r], [-r, r * 0.45], [-r, -r * 0.45], [-r * 0.45, -r], [r * 0.45, -r], [r, -r * 0.45]];
  function still(S) {
    S.zpr(0, 4, oct(13), iron);
    S.zpr(4, 7, oct(10), ironHi);
    S.cyl(0, 0, 7, 26, 6, 5, iron, (x, y, z) => (Math.abs(x - y - 1) < 4 && z > 10 && z < 23 ? (x - y < -1 ? ironHi : navy) : iron));
    S.cyl(0, 0, 9, 10.5, 6.8, 6.8, gold);
    S.cyl(0, 0, 23, 25, 6.2, 6.2, gold);
    S.box(0, 0, 27.5, 8, 8, 1.6, gold);
    S.box(0, 0, 37, 9, 9, 8, iron);
    for (const [a, b] of [[9, 9], [9, -9], [-9, 9]]) S.cyl(a, b, 29, 45, 1.4, 1.4, ironHi);
    S.box(0, 0, 46, 11, 11, 1.2, gold);
    S.taper(0, 0, 47.2, 54, 10.5, 10.5, 3.5, 3.5, iron);
    S.cyl(0, 0, 54, 57, 2.4, 2.4, gold);
    S.ell(0, 0, 58.5, 2.6, 2.6, 2.4, gold);
    for (const [a, b] of [[-7, 7], [7, -7]]) {
      S.cyl(a, b, 47, 53, 1.6, 1.6, gold);
      S.cyl(a, b, 53, 55, 2.4, 2.4, gold);
    }
  }
  function build(f, t, S) {
    const marks = (u, v, cap, r) => {
      if (!cap || r > 6.4) return gold;
      const a = Math.atan2(u, v);
      return r > 4.2 && r < 5.6 && Math.abs(wrap(a / TAU * 4 + 0.5) - 0.5) < 0.09 ? navy : face;
    };
    S.disc("y", 0, 9.4, 37, 7.6, 1.2, gold, marks);
    S.disc("x", 9.4, 0, 37, 7.6, 1.2, gold, marks);
    const a = TAU * t, s = Math.sin(a), c = Math.cos(a);
    S.line([0, 10.6, 37], [5 * s, 10.6, 37 + 5 * c], hand, 3);
    S.line([0, 10.6, 37], [-3.2, 10.6, 39], red, 3, true);
    S.line([10.6, 0, 37], [10.6, -5 * s, 37 + 5 * c], hand, 3);
    S.line([10.6, 0, 37], [10.6, 3.2, 39], red, 3, true);
    S.dot(0, 10.8, 37, C("#ffd447"), 4);
    S.dot(10.8, 0, 37, C("#ffd447"), 4);
    // 昇降する真鍮玉
    const by = 16.5 + 3.6 * Math.sin(a);
    S.ell(4.6, 4.6, by, 2, 2, 2, gold);
    // 汽笛の蒸気
    for (const [wx, wy, dir, ph] of [[-7, 7, -1, 0], [7, -7, 1, 0.5]]) {
      for (let k = 0; k < 2; k++) {
        const p = wrap(t * 2 + ph + k * 0.5);
        const r = 1.6 + 3 * p * (p < 0.8 ? 1 : (1 - p) * 5);
        if (r < 1.2) continue;
        const d = dir * (1 + 9 * p);
        S.ell(wx + d * 0.5, wy - d * 0.5, 57 + 5 * p, r, r, r * 0.85, steam);
      }
    }
    if (f % 12 < 6) S.star(31, 24, 1);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return steam_street_clock_iso;
},
function(){
const disaster_speaker_tower_iso = (() => {
  // 防災放送塔　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 68, K = 0.88;
  const conc = ramp("#7b859c", 0.55), pole = ramp("#8d97ad", 0.6), horn = ramp("#c3cee4", 0.55), mouth = ramp("#46405a", 0.5);
  const lamp = ramp("#cc2a34", 0.5), dk = ramp("#525a70", 0.5);
  const DIRS = [[-1, 0], [0, -1], [1, 0], [0, 1]];
  function still(S) {
    S.box(0, 0, 2, 9, 9, 2, conc);
    S.box(0, 0, 6, 5.5, 5.5, 2, conc);
    S.cyl(0, 0, 8, 56, 3.2, 2.6, pole, (x, y, z) => (z % 6 < 1 && z < 40 ? conc : pole));
    S.box(0, 4.5, 20, 4.5, 2.5, 5.5, horn, (x, y, z, nx, ny) => (ny > 0.5 && z > 20.5 && z < 24 && Math.abs(x) < 3 ? dk : horn));
    S.box(0, 0, 40, 6, 6, 1, conc);
    for (const [a, b] of [[5.5, 5.5], [5.5, -5.5], [-5.5, 5.5]]) S.cyl(a, b, 41, 45, 0.8, 0.8, dk);
    S.cyl(0, 0, 56, 59, 5, 2.6, dk);
    S.cyl(0, 0, 59, 64, 0.8, 0.8, pole);
    S.ell(0, 0, 65, 2.2, 2.2, 2.2, lamp);
  }
  function build(f, t, S) {
    S.dot(-2, 7.6, 17.5, C(f % 16 < 8 ? "#aee372" : "#22673a"), 2);
    S.dot(1, 7.6, 17.5, C("#ee4b41"), 2);
    const shake = f % 4 < 2 && wrap(t * 2) < 0.6 ? 0.8 : 0;
    for (const [dx, dy] of DIRS) {
      const at = d => [dx * d, dy * d, 52];
      S.rod(at(1), at(6), 2.2, 2.2, dk);
      S.rod(at(4.5), at(12 + shake), 2.2, 6, horn, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5 && z > 3) { const r = Math.hypot(x, y); return r > 4.6 ? horn : r > 2 ? mouth : r > 1 ? dk : horn; }
        return z > 4.5 && z < 5.8 ? lamp : horn;
      });
    }
    for (let k = 0; k < 3; k++) {
      if (wrap(t * 2 - k * 0.16) >= 0.6) continue;
      const r = 16 + k * 4.4, hot = wrap(t * 3 - k / 3) < 0.5;
      for (const [dx, dy] of DIRS) {
        let prev = null;
        for (let a = -0.42; a <= 0.43; a += 0.14) {
          const p = [dx * r * Math.cos(a), dy * r * Math.cos(a), 52 + r * Math.sin(a) * 0.8];
          if (prev) S.line(prev, p, C(hot ? "#ffc766" : "#ff9a30"), 1, true);
          prev = p;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return disaster_speaker_tower_iso;
},
function(){
const kataka_push_cart_iso = (() => {
  // カタカタ押し車　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 42, OY = 54, K = 0.9;
  const wood = ramp("#b6743a", 0.55), woodD = ramp("#8a5028", 0.55), woodL = ramp("#e0a860", 0.5);
  const red = ramp("#dc3a38", 0.55), gold = ramp("#ffc92c", 0.5), wing = ramp("#eaaa22", 0.5), beak = ramp("#f4761c", 0.5);
  const tan = ramp("#f4d6a0", 0.45), eye = flat("#251728"), cheek = C("#ee7ea0");
  function still(S) {
    S.box(-1, 0, 8.5, 19, 9, 3.5, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(y) > 7.4 || Math.abs(x + 1) > 17.4 ? woodL : Math.abs(wrap(x / 7) - 0.5) < 0.08 ? woodD : wood;
      return z > 10.8 ? woodL : wood;
    });
    for (const s of [-1, 1]) {
      S.rod([-17, s * 7, 10], [-27, s * 7, 36], 1.8, 1.8, red);
      S.ell(-27, s * 9.5, 36, 2.6, 2.6, 2.6, gold);
    }
    S.rod([-27, -9, 36], [-27, 9, 36], 2.2, 2.2, red);
  }
  function build(f, t, S) {
    const spin = TAU * t * 2;
    for (const wx of [-13, 13]) {
      for (const s of [-1, 1]) {
        S.disc("y", wx, s * 11, 7, 7, 3, red, (u, v, cap, r) => {
          if (!cap) return red;
          if (r > 4.8) return red;
          if (r < 1.8) return gold;
          const a = Math.atan2(v, u) + spin / 2;
          return Math.abs(wrap(a / (Math.PI / 2)) - 0.5) < 0.16 ? woodD : tan;
        });
      }
    }
    for (const [dx, ph] of [[-7, 0], [10, Math.PI]]) {
      const nod = Math.sin(spin + ph), hx = 2 * nod, hz = -Math.abs(nod) * 1.4;
      S.ell(dx, 0, 17, 7.2, 5.4, 5.4, gold);
      S.rod([dx - 5, 0, 18], [dx - 10, 0, 22], 3, 0.6, wing);
      S.ell(dx - 1.5, 4.6, 17.5, 4.4, 1.6, 2.8, wing);
      S.rod([dx + 3, 0, 19], [dx + 4 + hx, 0, 24 + hz], 3, 3, gold);
      const x = dx + 5 + hx, z = 27 + hz;
      S.ell(x, 0, z, 5, 4.8, 4.8, gold);
      S.ell(x + 5.2, 0, z - 1.2, 3.2, 2.8, 1.5, beak);
      S.dot(x + 2.6, 4.2, z + 1.2, C("#251728"), 2);
      S.dot(x + 2.6, 4.2, z + 0.2, C("#251728"), 2);
      S.dot(x + 4.5, 2, z + 1.4, C("#251728"), 2);
      S.dot(x + 1.2, 4.6, z - 1.6, cheek, 2);
      S.dot(x + 2.2, 4.6, z - 1.6, cheek, 2);
      S.line([x - 1, 0, z + 5], [x, 0, z + 7], C("#ffd447"), 2);
    }
    if (f % 12 < 6) {
      S.line([21, -4, 14], [25, -4, 17], C("#7b859c"));
      S.line([22, 4, 8], [27, 4, 9], C("#7b859c"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kataka_push_cart_iso;
},
function(){
const magnet_fishing_game_iso = (() => {
  // 磁石の魚釣り玩具　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 39, OY = 52, K = 0.88;
  const pool = ramp("#2f73cc", 0.55), rimC = ramp("#51a5ea", 0.5), water = ramp("#2a68bc", 0.4), waterL = ramp("#3c86d4", 0.4);
  const red = ramp("#e2403a", 0.5), gold = ramp("#ffc92c", 0.5), green = ramp("#62bd50", 0.5), pink = ramp("#ee7ea0", 0.5), org = ramp("#ff8a24", 0.5);
  const bamboo = ramp("#cb8a47", 0.55), silver = ramp("#d6e2f4", 0.55), white = flat("#ffffff"), black = flat("#251728");
  function still(S) {
    S.cyl(0, 0, 0, 9, 21, 23, pool, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const r = Math.hypot(x, y); return r > 20 ? rimC : r > 18.5 ? pool : water; }
      return z > 6.5 ? rimC : z < 1.8 ? ramp("#23489a", 0.55) : pool;
    });
  }
  function fish(S, x, y, z, mat, ang) {
    S.xf(Rz(ang), [x, y, z]);
    S.ell(x, y, z + 0.6, 5.6, 3.3, 1.6, mat, (px2) => (Math.abs(px2 - x) < 0.8 ? ramp("#fff3a8", 0.3) : mat));
    S.zpr(z, z + 1.4, [[x - 4, y], [x - 8.5, y - 4], [x - 8.5, y + 4]], mat);
    S.dot(x + 3, y - 0.6, z + 2.4, C("#251728"), 3);
    S.dot(x + 4, y - 0.6, z + 2.4, C("#ffffff"), 3);
    S.xf(null);
  }
  function build(f, t, S) {
    const wob = i => Math.sin(TAU * t + i * 2) * 1.2;
    fish(S, -9 + wob(1), -7, 9.2, red, 0.2);
    fish(S, 4 + wob(2), -12, 9.2, gold, Math.PI - 0.4);
    fish(S, -9, 9 - wob(3), 9.2, green, -1.3);
    fish(S, 10, 9 + wob(4), 9.2, pink, 2.4);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + 0.5, r = 12 + 3 * hash(i, 2), d = Math.sin(TAU * t * 2 + i);
      S.line([Math.cos(a) * r - 2 + d, Math.sin(a) * r + 2 - d, 9.3], [Math.cos(a) * r + 2 + d, Math.sin(a) * r - 2 - d, 9.3], C("#a8dcff"), 0.5);
    }
    let mz;
    if (f < 10) mz = 34 - 22 * ease(f / 10);
    else if (f < 22) mz = 12 + 24 * ease((f - 10) / 12);
    else if (f < 32) mz = 36;
    else if (f < 40) mz = 36 - 24 * ease((f - 32) / 8);
    else mz = 12 + 22 * ease((f - 40) / 8);
    const caught = f >= 10 && f < 38;
    const sw = caught && f >= 18 && f < 32 ? 2.2 * Math.sin((f - 18) * Math.PI / 4) : 0;
    const mx = 1 + sw * 0.5, my = 1 - sw * 0.5;
    if (caught) {
      S.ell(mx, my, mz - 8, 3.4, 3.4, 6, org);
      S.ypr(my - 1, my + 1, [[mx - 4, mz - 17], [mx, mz - 12], [mx + 4, mz - 17]], org);
      S.dot(mx - 1, my + 4, mz - 5, C("#ffffff"), 3);
      S.dot(mx, my + 4, mz - 5, C("#251728"), 3);
      S.line([mx - 3, my + 3, mz - 9], [mx + 3, my + 3, mz - 9], C("#fff3a8"), 3);
    } else fish(S, 1, 1, 9.2, org, 0.5);
    // 磁石
    S.box(mx, my, mz + 1.5, 4, 1.8, 1.6, red);
    for (const s of [-1, 1]) {
      S.box(mx + s * 2.8, my, mz - 1, 1.3, 1.8, 1.4, red);
      S.box(mx + s * 2.8, my, mz - 3, 1.3, 1.8, 0.8, silver);
    }
    // 竿と紐
    const tip = [2, -2, 49];
    S.rod([24, -18, 25], tip, 1.5, 0.9, bamboo);
    S.rod([24, -18, 25], [19, -14.6, 30], 2.4, 2.4, red);
    S.line(tip, [mx, my, mz + 3.5], C("#7b859c"), 2);
    if (f >= 10 && f < 18) { const p = S.at(1, 1, 12); S.star(p[0] - 10, p[1] - 2, 2); S.star(p[0] + 10, p[1] - 4, 2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return magnet_fishing_game_iso;
},
function(){
const push_puppet_iso = (() => {
  // くにゃくにゃ人形　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 56, K = 0.83;
  const green = ramp("#3fa04a", 0.55), greenL = ramp("#72c65a", 0.45), gold = ramp("#eaaa22", 0.5), red = ramp("#dc3a38", 0.5);
  const tan = ramp("#e8bc80", 0.55, "#4a2418"), brown = ramp("#a26030", 0.55, "#4a2418"), black = ramp("#383148", 0.4), ink = C("#251728");
  function still(S) {
    S.cyl(0, 0, 0, 11, 22, 22, green, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) { const r = Math.hypot(x, y); return r > 20 ? gold : r > 17 ? green : greenL; }
      return z > 2 && z < 4.2 ? gold : green;
    });
  }
  function build(f, t, S) {
    const c = f < 10 ? 0 : f < 16 ? ease((f - 10) / 6) : f < 30 ? 1 : f < 35 ? 1.12 - 1.12 * ease((f - 30) / 5) : f < 39 ? -0.12 * Math.sin((f - 35) / 4 * Math.PI) : 0;
    const press = 3 * clamp(c, 0, 1);
    S.box(17.5, 17.5, 4.5 - press * 0.5, 4, 4, 3.5 - press * 0.5, red);
    const L = (a, b) => lerp(a, b, c);
    const bead = (p, r, m, rz) => S.ell(p[0], p[1], p[2], r, r, rz || r, m || tan);
    const leg = (x, y, fx, fy) => {
      bead(L([x, y, 13], [fx, fy, 13]), 3.2, brown, 2.4);
      bead(L([x, y, 18], [fx - 3, fy, 15]), 2.6);
      bead(L([x, y, 23], [x, y * 1.2, 15]), 2.6);
    };
    // 尻尾
    const tl = [[-13, 0, 33], [-16, 0, 38], [-16.5, 0, 43]], tc = [[-15, 3, 14], [-18, 6, 13], [-17, 9, 13]];
    for (let i = 0; i < 3; i++) bead(L(tl[i], tc[i]), 2.3, i === 2 ? red : tan);
    leg(-8, -5, -13, -9);
    leg(9, -5, 10, -11);
    bead(L([-9, 0, 28], [-9, 0, 17]), 6);
    leg(-8, 5, -14, 10);
    bead(L([-1, 0, 28], [-1, 0, 16]), 5.8);
    bead(L([7, 0, 28.5], [6, 0, 17]), 6.4);
    leg(9, 5, 7, 12);
    bead(L([10, 0, 34], [11, 0, 18]), 4);
    const h = L([13, 0, 42], [15, 2, 20]);
    bead([h[0] - 3, h[1] - 7, h[2] + 1 - c * 3], 3, brown, 6);
    bead(h, 8);
    bead([h[0] + 6.5, h[1] + 1, h[2] - 2.5], 4.6, ramp("#f8e0b4", 0.45, "#4a2418"), 3.4);
    bead([h[0] + 10.5, h[1] + 1.4, h[2] - 1], 2, black, 1.7);
    bead([h[0] - 3, h[1] + 7.5, h[2] + 1 - c * 3], 3, brown, 6);
    // 目
    const ex = h[0] + 6, ez = h[2] + 3;
    if (c > 0.7) S.line([ex - 1, h[1] + 5, ez - 1], [ex + 2, h[1] + 4, ez - 1], ink, 5);
    else for (const [a, b] of [[h[0] + 6, h[1] + 4.6], [h[0] + 8, h[1] - 2]]) {
      S.line([a, b, ez], [a, b, ez - 2], ink, 4);
      S.line([a + 1, b, ez], [a + 1, b, ez - 2], ink, 4);
      S.dot(a, b, ez, C("#ffffff"), 5);
    }
    S.dot(h[0] + 6, h[1] + 5.4, h[2] - 3, C("#ee7ea0"), 4);
    S.dot(h[0] + 7, h[1] + 5.4, h[2] - 3, C("#ee7ea0"), 4);
    // 首輪と鈴
    const n = L([11, 0, 34], [11, 0, 18]);
    S.rod([n[0] - 1.5, n[1], n[2] - 0.5], [n[0] + 0.5, n[1], n[2] + 1.5], 4.6, 4.6, red);
    bead([n[0] + 2, n[1] + 4.6, n[2] - 2], 2, gold);
    if (f >= 35 && f < 42) { S.star(65, 14, 2); S.star(26, 14, 1); }
    if (press > 1) {
      S.line([24, 16, 2], [28, 15, 2], C("#7b859c"));
      S.line([16, 24, 2], [15, 28, 2], C("#7b859c"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return push_puppet_iso;
}
]);
