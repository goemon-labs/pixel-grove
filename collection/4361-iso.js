window.pixelBatch("4361-iso",[
function(){
const matcha_frappe_iso = (() => {
  // 抹茶フラッペ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 66;
  const matcha = ["#3d5c20", "#5c8628", "#84b034", "#aad04c", "#d6ee8a"].map(c => ramp(c, 0.35));
  const mix2 = ramp("#e8f4c8", 0.3), cream = ramp("#f6f6fc", 0.3), green = ramp("#2f8a44"), silver = ramp("#9fa9c4"), glass = ramp("#c4e2f2", 0.3);
  function build(t) {
    // 底の受け
    S.cyl(0, 0, 0, 2.5, 9, 10, silver);
    // 緑の層
    S.cyl(0, 0, 2.5, 30, 10.5, 15, matcha[2], (x, y, z) => {
      const a = Math.atan2(y, x), w = z + 1.6 * Math.sin(a * 5);
      if (Math.abs(a - 1.75) < 0.09 && z > 6 && z < 27) return flat("#eaffd0");
      for (let i = 0; i < 6; i++) {
        const u = ((i * 47) % 20) / 20 * 2.4 - 0.3, h = 8 + (i * 7) % 18;
        if (Math.hypot((a - u) * 13, z - h) < 2.3) return matcha[3];
      }
      return w > 24 ? matcha[3] : w > 20 ? mix2 : w > 11 ? matcha[2] : matcha[1];
    });
    S.cyl(0, 0, 29, 32, 15.8, 16, glass);
    // クリームと緑の粉
    const sprinkle = (x, y, z) => (((Math.floor(x * 0.9) * 7 + Math.floor(y * 0.9) * 13 + Math.floor(z * 0.9) * 5) % 17 + 17) % 17 < 2 ? matcha[2] : cream);
    S.ell(0, 0, 33, 13.5, 13.5, 5.5, cream, sprinkle);
    S.ell(-0.6, 0.6, 38, 10, 10, 5, cream, sprinkle);
    S.ell(0, 0, 42.5, 6.6, 6.6, 4.2, cream, sprinkle);
    S.cyl(0, 0, 45, 50, 3.4, 0.4, cream);
    // 太いストロー
    S.rod([2, -3, 34], [8, -11, 57], 2.6, 2.6, green, (x, y, z) => (Math.atan2(y, x) > 0.6 && Math.atan2(y, x) < 1.7 ? ramp("#5ab84c") : green));
    // ドーム蓋のふち
    const c = hex("#8cb4d4");
    for (let a = 0; a <= 48; a++) {
      const th = a / 48 * Math.PI, x = 40 + Math.cos(th) * 20.5, y = OY - 31 - Math.sin(th) * 20;
      S.dot(x, y, c);
      if (a > 30 && a < 42) S.dot(x + 2, y + 1, WHITE);
    }
    // 伝う水滴
    for (const [a, h, d] of [[2.3, 26, 0], [0.4, 24, 20], [1.2, 17, 34]]) {
      const u = (t + d) % N, z = h - u / 3;
      if (z > 4) {
        const r = 10.5 + (z - 2.5) / 27.5 * 4.5 + 0.3, q = S.proj(Math.cos(a) * r, Math.sin(a) * r, z);
        S.dot(q[0], q[1], WHITE); S.dot(q[0], q[1] - 1, WHITE); S.dot(q[0], q[1] + 1, hex("#86e2e2")); S.dot(q[0] + 1, q[1] + 1, hex("#86e2e2"));
      }
    }
    // 氷のきらめき
    const g = [[2.1, 22], [0.9, 10], [1.5, 25], [2.5, 13]][Math.floor(t / 12)];
    const q = S.proj(Math.cos(g[0]) * 14, Math.sin(g[0]) * 14, g[1]);
    S.spark(q[0], q[1], t % 12 < 3 || t % 12 > 8 ? 1 : 3, hex("#86e2e2"));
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
return matcha_frappe_iso;
},
function(){
const ale_wooden_mug_iso = (() => {
  // 木樽ジョッキのエール　12fps・48コマ（アイソメトリック立体）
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

  const OX = 36, OY = 60;
  const wood = ["#733828", "#a1552c", "#b86a34"].map(c => ramp(c)), iron = ramp("#4a4660"), rivet = flat("#cfd8ea");
  const foam = ramp("#fff0d0", 0.28), gold = ramp("#eeb02c");
  function build(t) {
    const ph = t * TAU / N, sw = k => 0.9 * Math.sin(ph * 2 + k);
    const stave = (x, y, z) => {
      const u = (Math.atan2(y, x) + 10) * 14 / TAU, f = u % 1;
      if (f < 0.12) return wood[0];
      return Math.floor(u) % 3 === 0 || (f > 0.4 && f < 0.52 && z % 13 < 4) ? wood[1] : wood[2];
    };
    // 持ち手（右手前）
    S.chain([[10, -10, 29], [16.5, -16.5, 28], [18.5, -18.5, 19], [16, -16, 10], [10, -10, 7]], 2.8, 2.8, wood[1]);
    S.cyl(0, 0, 0, 16, 13.6, 15.4, wood[2], stave);
    S.cyl(0, 0, 16, 32, 15.4, 13.8, wood[2], stave);
    for (const [z0, z1, r] of [[4, 9, 15], [23, 28, 15.4]]) {
      S.cyl(0, 0, z0, z1, r, r, iron, (x, y, z) => (Math.abs((z - z0) - (z1 - z0) / 2) < 1 && Math.abs(((Math.atan2(y, x) + 10) * 9 / TAU) % 1 - 0.5) < 0.09 ? rivet : iron));
    }
    S.cyl(0, 0, 32, 34, 14.4, 14.4, gold);
    // 盛り上がる泡
    S.ell(0, 0, 34, 13, 13, 4.5, foam);
    S.ell(-6, 4, 36, 6.5, 6.5, 6 + sw(0), foam);
    S.ell(3, -4, 37, 8, 8, 8 + sw(1.5), foam);
    S.ell(4, 6, 36, 6.5, 6.5, 6 + sw(3), foam);
    S.ell(-4, -6, 37, 6, 6, 6 + sw(4.5), foam);
    // 縁を伝う泡
    for (const [a, d, max] of [[2.3, 0, 14], [1.35, 20, 9], [0.45, 34, 12]]) {
      const len = Math.min(max, 2 + ((t + d) % N) * 0.45), x = Math.cos(a) * 15, y = Math.sin(a) * 15;
      S.rod([x * 0.94, y * 0.94, 35], [x, y, 31], 2.4, 2.4, foam);
      S.rod([x, y, 31], [x * 1.05, y * 1.05, 31 - len], 2, 1.6, foam);
      S.ell(x * 1.05, y * 1.05, 31 - len, 2.2, 2.2, 2.4, foam);
      const u = (t + d) % N;
      if (u > 30) {
        const z = 31 - max - (u - 30);
        if (z > 1) { const q = S.proj(x * 1.1, y * 1.1, z); S.blob(q[0], q[1], 1, hex("#ead4a8")); S.dot(q[0], q[1] - 1, WHITE); }
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 7) % 16, q = S.proj(...[[-6, 5, 43], [3, -4, 46], [6, 6, 42], [-1, 2, 40]][i]);
      if (u < 8) { S.dot(q[0], q[1], hex("#ead4a8")); S.dot(q[0] + 1, q[1], hex("#ead4a8")); }
      else if (u < 11) S.spark(q[0], q[1] - 2, 1, hex("#ffd84a"));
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
return ale_wooden_mug_iso;
},
function(){
const homemade_fruit_liqueur_iso = (() => {
  // 果実酒の仕込み瓶　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 61;
  const glass = ramp("#cce8f4", 0.35), amber = ramp("#eca020", 0.35), amberHi = ramp("#ffc43c", 0.3), sugar = ramp("#fff0bc", 0.3);
  const plum = ramp("#77aa2e", 0.45), plumDk = ramp("#4f8024"), red = ramp("#d02432");
  function build(t) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 0, 33, 17, 17, glass);
    S.cyl(0, 0, 33, 36.5, 17, 11.5, glass);
    S.layer();
    // 琥珀の液
    S.cyl(0, 0, 3, 28, 15.4, 15.4, amber, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return amberHi;
      const a = Math.atan2(y, x);
      if (z > 26 + Math.sin(a * 4 + ph * 2)) return amberHi;
      return a > 1.7 ? amberHi : amber;
    });
    // 氷砂糖と青梅（瓶越しに見える）
    const ring = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    S.layer();
    [[2.25, 7, 0], [1.5, 6.4, 2], [0.75, 7.6, 4], [0.15, 5.6, 1], [1.9, 5.2, 3]].forEach(([a, z, k], i) => {
      const s = (i > 2 ? 2.2 : 3) - (Math.sin(ph + k) > 0.4 ? 0.5 : 0), q = ring(a + 0.03 * Math.sin(ph * 3 + k), 15, i > 2 ? z + 6 : z);
      S.xf(Rz(a + 0.6), q);
      S.box(0, 0, 0, s, s, s, sugar);
      S.xf(null);
    });
    S.layer();
    [[2.1, 19, 0], [0.55, 21, 2.1], [1.35, 14, 4.2]].forEach(([a, z, k]) => {
      const q = ring(a, 13.5, z + 2.6 * Math.sin(ph + k));
      S.ell(q[0], q[1], q[2], 5, 5, 5, plum, (x, y, zz) => {
        const d = (x - q[0]) - (y - q[1]);
        return Math.abs(d - 1.5 + (zz - q[2]) * (zz - q[2]) * 0.16) < 0.8 ? plumDk : plum;
      });
      const g = S.proj(q[0] + 1, q[1] + 3, q[2] + 3);
      S.dot(g[0], g[1], WHITE);
    });
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 12) % N, q = S.proj(...ring([2.5, 1.05, 0.2, 1.75][i], 15.4, 8 + u / 2));
      S.dot(q[0] + Math.round(Math.sin(u * 0.5)), q[1], hex("#ffe078"));
    }
    S.layer();
    // 口と赤い蓋
    S.cyl(0, 0, 36, 39.5, 11.5, 11.5, glass);
    S.cyl(0, 0, 39.5, 46, 13.5, 13.5, red, (x, y, z, nx, ny, nz) => (nz < 0.5 && Math.floor((Math.atan2(y, x) + 10) * 30 / TAU) % 2 && z < 44 ? ramp("#a3162a") : red));
    S.cyl(0, 0, 46, 47, 10, 10, ramp("#ec4a40"));
    // ガラスの光沢
    for (const [a, z0, z1] of [[2.75, 6, 29], [2.55, 24, 30], [-0.45, 12, 24]]) S.line(S.proj(...[Math.cos(a) * 17, Math.sin(a) * 17, z1]), S.proj(...[Math.cos(a) * 17, Math.sin(a) * 17, z0]), WHITE);
    if (t % 24 < 8) { const g = S.proj(10, -6, 33); S.spark(g[0], g[1], t % 8 < 4 ? 2 : 1, hex("#cce8f4")); }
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
return homemade_fruit_liqueur_iso;
},
function(){
const advent_candles_iso = (() => {
  // アドベントキャンドル　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 53;
  const red = ramp("#d02432"), greenA = ramp("#1d6038"), greenB = ramp("#2f8a44", 0.55), needle = ramp("#5ab84c"), wood = ramp("#a1552c"), woodHi = ramp("#c8793e");
  const gold = ramp("#eeb02c"), flameO = [hex("#c4501c"), hex("#f07a24"), hex("#ffa23c"), hex("#ffd078"), hex("#fff3a6")];
  function build(t) {
    const u = (t + 36) % N, count = u >= 32 ? 4 : Math.floor(u / 8) + 1, all = u >= 32;
    const R = 19;
    // 常緑の輪
    for (let i = 0; i < 26; i++) {
      const a = i * TAU / 26, x = Math.cos(a) * R, y = Math.sin(a) * R;
      S.ell(x, y, 4 + (i % 2), 5, 5, 4, i % 2 ? greenB : greenA);
      const s = i % 2 ? 1 : -1;
      S.rod([x, y, 6], [x + Math.cos(a + 1.1 * s) * 6.5, y + Math.sin(a + 1.1 * s) * 6.5, 6.5], 1.2, 0.4, needle);
    }
    // ろうそく四本
    [[2.95, 16], [4.1, 24], [5.85, 19], [0.95, 14]].forEach(([a, h], i) => {
      const x = Math.cos(a) * 15, y = Math.sin(a) * 15, top = 7 + h;
      S.cyl(x, y, 6, top, 3.6, 3.6, red);
      S.cyl(x, y, top, top + 0.6, 2.4, 2.4, ramp("#ff8a6e"));
      const q = S.proj(x, y, top + 1);
      S.line([q[0], q[1] - 2], [q[0], q[1]], OUT);
      if (i < count) {
        const w = Math.round(Math.sin(t * TAU / 8 + i * 2));
        const rows = [[0, 0], [-1, 1], [-2, 2], [-2, 2], [-2, 2], [-1, 1]];
        const fy = q[1] - 9;
        S.dot(q[0] + w, fy - 1, OUT);
        rows.forEach(([a0, a1], j) => {
          const off = j < 2 ? w : 0;
          S.dot(q[0] + a0 - 1 + off, fy + j, OUT); S.dot(q[0] + a1 + 1 + off, fy + j, OUT);
          for (let k = a0; k <= a1; k++) S.dot(q[0] + k + off, fy + j, hex(j > 1 && Math.abs(k) < 2 ? (j > 3 ? "#ffffff" : "#ffe44c") : "#f89424"));
        });
        S.line([q[0] - 1, fy + 6], [q[0] + 1, fy + 6], OUT);
        if (all && (t + i * 2) % 8 < 4) for (const [a0, b] of [[-5, 1], [5, 1], [-6, 5], [6, 5]]) S.dot(q[0] + a0, fy + b, hex("#ffd84a"));
      }
    });
    // 松ぼっくり
    for (const a of [2.0, -0.2]) {
      const x = Math.cos(a) * 21, y = Math.sin(a) * 21;
      for (let k = 0; k < 4; k++) S.ell(x, y, 7 + k * 2.2, 4.4 - k, 4.4 - k, 1.7, k % 2 ? woodHi : wood);
    }
    // 金の飾り玉
    for (const a of [1.45, 0.25, 2.55, 4.9]) S.ell(Math.cos(a) * 22, Math.sin(a) * 22, 8, 2.6, 2.6, 2.6, gold);
    // 手前のリボン
    const c = [15, 15, 9];
    for (const s of [-1, 1]) {
      S.rod(c, [c[0] + s * 7, c[1] - s * 7, 11], 1.4, 3.2, red);
      S.rod(c, [c[0] + s * 4 + 2, c[1] - s * 4 + 2, 1], 1.4, 2, ramp("#a3162a"));
    }
    S.ell(c[0] + 0.6, c[1] + 0.6, c[2], 2.8, 2.8, 2.8, ramp("#ec4a40"));
    if (all) {
      S.spark(9, 24, t % 8 < 4 ? 2 : 1, hex("#ffd84a"));
      S.spark(70, 30, t % 8 < 4 ? 1 : 2, hex("#ffd84a"));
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
return advent_candles_iso;
},
function(){
const toro_nagashi_iso = (() => {
  // 灯籠流し　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 52;
  const night = ["#1f2c6e", "#2c4294", "#4466bc", "#80a4e4"].map(flat);
  const wood = ramp("#a1552c"), black = ramp("#403b53"), pillar = ramp("#733828");
  const paper = ["#e07820", "#f8a030", "#ffc452", "#ffe488", "#fff8c8"].map(flat);
  function build(t) {
    const ph = t * TAU / N, bob = 1.2 * Math.sin(ph * 2);
    const flick = [0, 1, 0, 2, 1, 0, 1, 2][Math.floor(t / 3) % 8];
    // 藍の水面
    S.cyl(0, 0, -3, 0, 24.5, 24.5, night[1], (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return night[0];
      const r = Math.hypot(x, y);
      const front = (x + y) * 0.707, sidew = (x - y) * 0.707;
      if (front > 10 && Math.abs(sidew + 1.6 * Math.sin(front * 1.2 - ph * 3)) < 10 - (front - 10) * 0.45 && Math.sin(front * 1.9 + ph * 4) > 0) return front < 17 ? flat("#ffa23c") : flat("#c46a30");
      const w = (r * 0.5 - t / 8) % 3;
      if (r > 16 && ((w + 3) % 3) < 0.45 && Math.sin(Math.atan2(y, x) * 3 + 1) > -0.2) return night[3];
      return r > 21 ? night[1] : night[2];
    });
    // 木の台
    S.box(0, 0, 2.2 + bob, 13, 13, 2.2, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x % 6) < 0.6 ? post : wood));
    // 紙張りの灯籠
    const z0 = 4.4 + bob, H = 26;
    S.box(0, 0, z0 + H / 2, 9, 9, H / 2, paper[2], (x, y, z, nx, ny, nz) => {
      const s = nx > 0.5 ? y : x, d = Math.hypot(s / 9, (z - z0 - 11) / 14) - flick * 0.07;
      const k = d < 0.3 ? 4 : d < 0.55 ? 3 : d < 0.85 ? 2 : d < 1.1 ? 1 : 0;
      if (Math.abs(z - z0 - 16) < 0.5) return paper[0];
      return paper[nx > 0.5 ? Math.max(0, k - 1) : k];
    });
    for (const [a, b] of [[9, 9], [9, -9], [-9, 9]]) S.box(a, b, z0 + H / 2, 1, 1, H / 2 + 0.3, pillar);
    S.box(0, 0, z0 + 1, 10, 10, 1.1, wood);
    S.box(0, 0, z0 + H + 1.4, 11, 11, 1.4, wood);
    S.box(0, 0, z0 + H + 4.2, 7.5, 7.5, 1.4, black);
    if (flick > 0) for (const [a, b, h] of [[-9, 12, 20], [12, -9, 14], [-11, 11, 9]]) { const q = S.proj(a - 2, b + 2, h + bob); S.dot(q[0], q[1], hex("#ffd84a")); if (flick > 1) S.dot(q[0], q[1] - 3, hex("#eeb02c")); }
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
return toro_nagashi_iso;
},
function(){
const totem_pole_iso = (() => {
  // トーテムポール　12fps・48コマ（アイソメトリック立体）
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
  ZOOM = 0.88;
  const wood = ramp("#a1552c"), red = ramp("#d02432"), blue = ramp("#356ccc"), green = ramp("#2f8a44"), black = ramp("#35304a");
  const white = ramp("#e8ecfa", 0.35), tan = ramp("#f4d097", 0.35), gold = ramp("#eeb02c"), yellow = flat("#ffe44c");
  function build(t) {
    // 左右の翼
    for (const s of [-1, 1]) {
      const pts = a => a.map(p => [s * p[0], p[1]]);
      S.fpr(1, 4, pts([[7, 34], [18, 37], [26, 47], [26, 55], [7, 46]]), red, (x, y, z) => {
        const a = Math.abs(x), v = z - 34 - (a - 7) * 0.68;
        if (a > 17 && v < 4 && Math.floor(a) % 3 === 0) return black;
        return v > 9 ? red : v > 6 ? white : v > 3 ? blue : red;
      });
    }
    // 台
    S.box(0, 0, 1.5, 11, 11, 1.5, black);
    // 蛙・熊・鷲の柱
    S.box(0, 0, 10.5, 8.5, 8.5, 7.5, green, (x, y, z, nx, ny, nz) => (ny > 0.5 && Math.abs(z - 8) < 1.6 && Math.abs(x) < 7 ? (Math.abs(z - 8) < 0.6 ? gold : red) : green));
    S.box(0, 0, 25.8, 8, 8, 7.8, black, (x, y, z) => (Math.abs(z - 19) < 1 || Math.abs(z - 33) < 1 ? red : black));
    S.box(0, 0, 41.3, 7.5, 7.5, 7.7, wood, (x, y, z) => (z > 46.5 ? blue : z < 35 ? red : white));
    // 鷲のくちばし
    S.vpr(36, 40.5, [[-3.5, 7], [3.5, 7], [0.6, 13], [-0.6, 13]], gold);
    S.box(0, 10, 35.2, 1.2, 2.4, 1, ramp("#c2821c"));
    // 熊の鼻先と耳
    S.ell(0, 8, 23, 5, 3.6, 3.6, tan);
    S.ell(0, 11.4, 24.6, 2, 1.2, 1.3, black);
    for (const s of [-1, 1]) S.ell(s * 7.4, 5, 32, 2.8, 2.8, 2.8, black);
    // 蛙の目のふくらみと足
    for (const s of [-1, 1]) {
      S.ell(s * 4.6, 8, 15, 3.6, 2.6, 3.4, green);
      S.ell(s * 8, 10, 4.5, 3, 3, 1.8, ramp("#5ab84c"));
    }
    // てっぺん
    S.vpr(49, 54, [[-5, 5], [0, 7.5], [5, 5], [0, 1]], red);
    S.box(0, 0, 49.6, 8, 8, 0.7, blue);
    // 下から順に光る目
    const eye = (x, y, z, lit) => {
      S.ell(x, y, z, 2.4, 1.2, 2.2, white);
      const q = S.proj(x, y + 1.3, z);
      for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) S.dot(q[0] + a, q[1] + b, lit ? yellow[0] : OUT);
      if (lit) S.dot(q[0] - 1, q[1] - 1, WHITE);
    };
    const flash = (x, y, z, at) => {
      if (t >= at && t < at + 5) { const q = S.proj(x, y, z); S.spark(q[0], q[1], t < at + 2 ? 3 : 2, hex("#ffd84a")); }
    };
    for (const s of [-1, 1]) {
      eye(s * 4.6, 10.4, 15.6, t >= 4 && t < 44);
      eye(s * 4, 8.6, 29, t >= 14 && t < 44);
      eye(s * 4, 8.2, 43, t >= 24 && t < 44);
      flash(s * 9, 11, 17, 4);
      flash(s * 9, 9, 30, 14);
      flash(s * 8.5, 9, 45, 24);
    }
    if (t < 4) S.spark(64, 40, 2, hex("#ffd84a"));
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
return totem_pole_iso;
},
function(){
const kokedama_moss_ball_iso = (() => {
  // 苔玉　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 61;
  ZOOM = 0.9;
  const white = ramp("#eef0fa", 0.35), blue = ramp("#356ccc"), wood = ramp("#8a4a26");
  const moss = ["#336020", "#4e8a2a", "#78b438"].map(c => ramp(c, 0.45));
  const red = ramp("#d02432", 0.4), orange = ramp("#f07a24", 0.4);
  function build(t) {
    const ph = t * TAU / N, sw = k => 1.6 * Math.sin(ph * 2 + k);
    // 白い皿
    S.cyl(0, 0, 0, 2, 17, 20, blue);
    S.cyl(0, 0, 2, 4, 21, 23, white, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y) > 21 ? blue : Math.hypot(x, y) > 14 ? white : ramp("#dfe3f4", 0.35)) : white));
    // 苔の玉
    const fuzz = (x, y, z) => {
      const h = Math.sin(x * 1.9 + z * 0.7) + Math.sin(y * 2.1 - z * 1.3) + Math.sin((x + y) * 0.9 + z * 2.3);
      return h > 0.9 ? moss[2] : h < -0.9 ? moss[0] : moss[1];
    };
    S.ell(0, 0, 16, 13.5, 13.5, 12.5, moss[1], fuzz);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, el = ((i * 5) % 14) / 14 * 1.5 - 0.3;
      S.ell(Math.cos(a) * Math.cos(el) * 12.5, Math.sin(a) * Math.cos(el) * 12.5, 16 + Math.sin(el) * 11.5, 3, 3, 3, moss[1], fuzz);
    }
    // 幹と枝
    S.chain([[0, 0, 26], [-0.5, 0.5, 34], [1.5, -1.5, 43]], 1.8, 1, wood);
    S.rod([0, 0, 33], [-9, 5, 39], 1.1, 0.7, wood);
    S.rod([0, 0, 35], [9, -6, 39], 1.1, 0.7, wood);
    // 紅葉（斜めの面に広げる）
    const maple = (c, r, rot, mat) => {
      const p = [];
      for (let i = 0; i < 14; i++) {
        const a = Math.PI / 2 + i * TAU / 14 + rot, rr = i % 2 ? r * 0.42 : i === 6 || i === 8 ? r * 0.6 : r;
        p.push([c[0] + Math.cos(a) * rr, c[2] + Math.sin(a) * rr]);
      }
      const vein = (x, y, z) => {
        const a = x - c[0], b = z - c[2];
        return (Math.abs(a) < 0.6 && b > 0) || (Math.abs(Math.abs(a) - b * 2.2) < 0.9 && b > -0.5 && Math.abs(a) < r * 0.6) ? ramp("#ff8a6e", 0.3) : mat;
      };
      for (let i = 0; i < 14; i++) S.fpr(c[1] - 0.8, c[1] + 0.8, [[c[0], c[2]], p[i], p[(i + 1) % 14]], mat, vein);
    };
    maple([1 + sw(4), -3, 47], 10, 0.14 * Math.sin(ph * 2 + 4), red);
    maple([-10 + sw(0), 5, 40], 9, 0.55 + 0.14 * Math.sin(ph * 2), red);
    maple([10 + sw(2), -5, 41], 9, -0.55 + 0.14 * Math.sin(ph * 2 + 2), orange);
    // 苔の水滴
    const spots = [[-6, 11, 19], [11, 5, 21], [3, 13, 11], [9, 9, 24]];
    for (let i = 0; i < 4; i++) {
      const q = S.proj(...spots[i]), u = (t + i * 12) % N;
      S.dot(q[0], q[1], hex("#86e2e2")); S.dot(q[0], q[1] - 1, WHITE);
      if (u < 10) S.spark(q[0], q[1] - 1, u < 3 || u > 6 ? 1 : 3, hex("#86e2e2"));
    }
    // 舞い落ちる葉
    const fall = t / N, x = 66 + Math.round(4 * Math.sin(fall * TAU * 2)), y = 24 + Math.round(fall * 30);
    for (const [a, b] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) S.dot(x + a, y + b, hex(a + b < 0 ? "#ec4a40" : "#a3162a"));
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
return kokedama_moss_ball_iso;
},
function(){
const rotating_bookcase_iso = (() => {
  // 回転本棚　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 61;
  ZOOM = 0.9;
  const wood = ramp("#a1552c"), woodD = ramp("#733828"), gold = ramp("#eeb02c"), tan = ramp("#dfae70");
  const books = ["#d02432", "#356ccc", "#2f8a44", "#f8c820", "#8246d0", "#f07a24", "#48bccb", "#f072a6", "#dde3f6", "#77aa2e"].map(c => ramp(c, 0.45));
  function build(t) {
    const rot = t * TAU / N;
    const disc = (z0, z1) => {
      S.cyl(0, 0, z0, z1, 21.5, 21.5, wood, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return Math.hypot(x, y) > 19.5 ? tan : wood;
        return Math.abs(((Math.atan2(y, x) - rot + 20) * 8 / TAU) % 1 - 0.5) < 0.06 && Math.abs(z - (z0 + z1) / 2) < 1 ? gold : wood;
      });
    };
    const shelf = (z0, off) => {
      S.cyl(0, 0, z0, z0 + 14, 11, 11, woodD);
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16 + rot, id = (i * 7 + off) % 10, col = books[id];
        const h = 12.5 - [0, 3, 1, 4, 2][(i + off) % 5] * 0.8;
        if (i % 4 === 0) continue;
        S.xf(Rz(a), [0, 0, z0]);
        S.box(15.5, 0, h / 2, 3.6, 2.6, h / 2, col, (x, y, z) => (x > 18.6 && (Math.abs(z - h + 2.5) < 0.7 || Math.abs(z - 2.5) < 0.7) ? gold : col));
        S.xf(null);
      }
      // 四面を区切る柱
      for (let i = 0; i < 4; i++) {
        const a = i * TAU / 4 + rot;
        S.cyl(Math.cos(a) * 18.5, Math.sin(a) * 18.5, z0, z0 + 14, 1.7, 1.7, tan);
      }
    };
    S.cyl(0, 0, -2, 0, 14, 14, woodD);
    disc(0, 3.5);
    shelf(3.5, 0);
    disc(17.5, 20.5);
    shelf(20.5, 4);
    disc(34.5, 38);
    // 天板の鉢植え
    S.cyl(0, 0, 38, 45, 4.5, 5.6, books[1]);
    S.cyl(0, 0, 45, 46, 6, 6, ramp("#4d9eee"));
    const leaf = ramp("#77aa2e");
    for (const [x, y, z] of [[-6, 2, 52], [0, -1, 55], [6, -3, 51], [2, 5, 50]]) S.rod([0, 0, 45], [x, y, z], 1, 2.6, leaf);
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
return rotating_bookcase_iso;
},
function(){
const baby_high_chair_iso = (() => {
  // ベビーチェア　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 61;
  ZOOM = 0.855;
  const wood = ramp("#e0ae6a", 0.45), woodHi = ramp("#f6d294", 0.35), yellow = ramp("#f8c820", 0.4), orange = ramp("#f07a24");
  const blue = ramp("#356ccc"), silver = ramp("#b4bcd8"), red = ramp("#d02432");
  function build(t) {
    const j = [0, 1, 0, -1, 0, 1, -1, 0][t % 8] * 1.2, up = t % 4 < 2 ? 1.6 : 0;
    // 高い脚と横木
    for (const a of [-1, 1]) for (const b of [-1, 1]) S.rod([a * 13, b * 13, 0], [a * 8, b * 7, 27], 2, 2, wood);
    for (const a of [-1, 1]) S.rod([a * 11.4, -11, 8], [a * 11.4, 11, 8], 1.3, 1.3, wood);
    S.box(0, 11, 9.5, 12, 3, 1.2, woodHi);
    // 座面と黄色い座布
    S.box(0, 0, 27, 10, 9, 1.8, wood);
    S.box(0, 0.5, 30, 8.4, 7.6, 1.6, yellow);
    // 背もたれ
    for (const s of [-1, 1]) S.rod([s * 9, -8, 27], [s * 10, -10.5, 52], 1.8, 1.8, woodHi);
    S.box(0, -10.6, 51, 11.5, 1.6, 4, woodHi, (x, y, z) => (Math.hypot(x, (z - 51) * 1.4) < 2.2 ? wood : woodHi));
    S.box(0, -8.8, 40, 7.6, 1.2, 6.6, yellow, (x, y, z) => ((Math.floor(x + 40) % 6 < 2 && Math.floor(z + 1) % 5 < 2) ? orange : yellow));
    // 食卓板の支えと丸い板
    for (const s of [-1, 1]) S.rod([s * 9, 3, 28], [s * 11, 12, 34], 1.4, 1.4, wood);
    S.cyl(0, 14, 33, 36, 13, 13.4, woodHi, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y - 14) < 11 ? ramp("#fff0c0", 0.25) : woodHi));
    // 青い器
    S.cyl(-6, 13, 36, 39, 3.6, 5, blue);
    S.ell(-6, 13, 39, 3.6, 3.6, 1.2, orange);
    // かたかた揺れる匙
    S.rod([3, 17, 37.2 + Math.max(0, j)], [11, 9, 37.2 - Math.min(0, j) + up], 1, 1, silver);
    S.rod([7.5, 12.5, 37.2 + up / 2], [11.4, 8.6, 37.4 - Math.min(0, j) + up], 1.6, 1.6, red);
    S.ell(2.4, 17.6, 37.4 + Math.max(0, j), 3, 3, 1.4, silver);
    if (up) {
      const c = hex("#6f7999");
      for (const [x, y, s] of [[-1, 20, -1], [6, 19, 1], [13, 7, 1]]) { const q = S.proj(x, y, 41); S.line([q[0], q[1]], [q[0] + 2 * s, q[1] - 2], c); }
    }
    if (t % 24 < 8) S.spark(62, 14, t % 8 < 4 ? 2 : 1, hex("#ffd84a"));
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
return baby_high_chair_iso;
},
function(){
const camping_folding_chair_iso = (() => {
  // キャンプチェア　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 59;
  ZOOM = 0.855;
  const cloth = ["#1a4a30", "#276a40", "#3a8a50"].map(c => ramp(c, 0.45)), stitch = ramp("#62b06c", 0.3), frame = ramp("#45405a", 0.55);
  const black = ramp("#35304a"), silver = ramp("#9fa9c4"), red = ramp("#d02432"), tan = ramp("#dfae70");
  const warm = [ramp("#d8781c", 0.4), ramp("#f07a24", 0.3)];
  function build(t) {
    const sag = 2.5 + 2.5 * Math.sin(t * TAU / N * 2), glow = warm[t % 6 < 3 ? 1 : 0];
    // X字の骨組み
    for (const s of [-1, 1]) {
      S.rod([s * 15, -13, 0], [s * 15, 11, 27], 1.3, 1.3, frame);
      S.rod([s * 15, 13, 0], [s * 15, -10, 25], 1.3, 1.3, frame);
      S.rod([s * 15, -10, 22], [s * 14, -15, 49], 1.3, 1.3, frame);
      for (const b of [-13, 13]) S.box(s * 15, b, 0.8, 2.2, 2.2, 1, black);
      S.ell(s * 16, 0, 12.4, 1.8, 1.8, 1.8, silver);
    }
    S.rod([-15, 13, 0.8], [15, 13, 0.8], 1, 1, frame);
    // 背布
    for (let i = 0; i < 14; i++) {
      const x = -13 + i * 2, u = (x + 1) / 14, d = (1 - u * u) * sag;
      S.box(x + 1, -12.6 - d * 0.5, 39 - d * 0.35, 1.05, 1, 8.5, cloth[1], (px, py, pz) => {
        if (Math.abs(pz - 45 + d * 0.35) < 0.6 || Math.abs(pz - 33 + d * 0.35) < 0.6) return stitch;
        if (Math.abs(px) < 4.5 && Math.abs(pz - 39 + d * 0.35) < 2.6) return tan;
        return px > 9 && (Math.floor(px + pz) & 1) ? glow : px < -6 ? cloth[2] : cloth[1];
      });
    }
    // 座面（沈んで戻る）
    for (let i = 0; i < 14; i++) {
      const x = -14 + i * 2, u = (x + 1) / 15, d = (1 - u * u) * sag;
      S.box(x + 1, 0, 22 - d, 1.05, 11, 1.4, cloth[1], (px, py, pz) => {
        if (py > 9.6) return stitch;
        return px > 9 && (Math.floor(px + py) & 1) ? glow : px < -6 ? cloth[2] : cloth[1];
      });
    }
    // 肘掛け
    for (const s of [-1, 1]) {
      S.rod([s * 15.5, 10, 24], [s * 15.5, 9, 32], 1.3, 1.3, frame);
      S.box(s * 16, -1, 32.5, 3, 12, 1.2, black);
    }
    // 飲み物入れと缶
    S.cyl(17, 13, 27, 34, 4.6, 4.6, cloth[0], (x, y, z) => (z > 32.6 ? cloth[2] : cloth[0]));
    S.cyl(17, 13, 34, 39, 3, 3, red, (x, y, z) => (Math.abs(z - 36) < 0.8 ? silver : red));
    S.cyl(17, 13, 39, 40, 2.4, 2.4, silver);
    // 焚き火の火の粉
    for (let i = 0; i < 3; i++) {
      const u = (t + i * 16) % N;
      if (u < 32) {
        const x = 67 + Math.round(Math.sin(u * 0.4) * 2), y = 66 - Math.floor(u / 2), c = hex(u < 16 ? "#ffa23c" : "#f07a24");
        S.dot(x, y, c); S.dot(x, y - 1, c); if (u < 16) S.dot(x + 1, y, hex("#ffd078"));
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
return camping_folding_chair_iso;
}
]);
