window.pixelBatch("4351-iso",[
function(){
const graduation_cap_iso = (() => {
  // 角帽　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 51;
  const black = ramp("#4a4560"), under = ramp("#2e2a3e"), gold = ramp("#eeb02c"), goldD = ramp("#c2821c");
  function build(t) {
    const ph = t * TAU / N;
    const lift = k => 13 * Math.max(0, Math.sin(k * TAU / N));
    const z = lift(t), lag = lift(t - 5);
    const a = ph + 0.2;
    // 頭を入れる丸い部分
    S.cyl(0, 0, z, z + 11, 10, 11.5, under, (x, y, lz) => (lz < z + 2.5 ? black : under));
    // 回る四角い天板
    S.xf(mul(Rz(a), Rx(0.09 * Math.sin(ph))), [0, 0, z + 12]);
    S.box(0, 0, 0, 16, 16, 1.6, black, (x, y, lz) => (lz > 1.2 && (Math.abs(x) > 14.6 || Math.abs(y) > 14.6) ? ramp("#66607e") : black));
    S.cyl(0, 0, 1.6, 3.4, 3, 2.4, gold);
    S.xf(null);
    // 房紐：天板の端まで這ってから、遅れて垂れる
    const b = a + 0.7, ex = Math.cos(b) * 15.5, ey = Math.sin(b) * 15.5;
    S.chain([[0, 0, z + 15.5], [ex * 0.6, ey * 0.6, z + 15], [ex, ey, z + 14]], 1, 1, gold);
    const sw = 2.5 * Math.sin(ph - 1.2);
    const tx = ex * 1.08 + sw, ty = ey * 1.08 - sw, tz = Math.min(z + 6, lag + 3);
    S.chain([[ex, ey, z + 14], [tx, ty, tz]], 0.9, 0.9, gold);
    S.ell(tx, ty, tz, 2.4, 2.4, 2, goldD);
    S.cyl(tx, ty, tz - 10, tz - 1, 4, 2, gold, (x, y) => (Math.floor(Math.atan2(y - ty, x - tx) * 4) & 1 ? goldD : gold));
    if (t % 24 < 8) { const q = S.proj(13, -13, z + 21); S.spark(q[0], q[1], t % 8 < 4 ? 2 : 1, hex("#ffd84a")); }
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
return graduation_cap_iso;
},
function(){
const junihitoe_iso = (() => {
  // 十二単　12fps・48コマ（アイソメトリック立体）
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

  const OX = 35, OY = 58;
  const red = ramp("#d02432"), purple = ramp("#7a42c4"), black = ramp("#35304a"), gold = flat("#ffd84a");
  const skin = [hex("#d9a98c"), hex("#f0c8a8"), hex("#ffe0c4"), hex("#ffeedc"), hex("#fff8ee")];
  const layers = ["#dde3f6", "#f072a6", "#f8c820", "#77aa2e"].map(c => ramp(c, 0.4));
  const layersLit = ["#ffffff", "#ffb4d4", "#fff08a", "#c4ee60"].map(c => ramp(c, 0.3));
  function build(t) {
    const ph = t * TAU / N, sw = 2 * Math.sin(ph), lit = Math.floor(t / 6) % 4;
    const tone = i => (lit === i ? layersLit[i] : layers[i]);
    // 後ろへ流れる長い裾（重なる色）
    for (let i = 3; i >= 0; i--) {
      const w = i * 1.7, h = 2 + (3 - i) * 1.5;
      S.vpr(0, h, [[-9 - w, 4], [9 + w, 4], [13 + w + sw, -16 - w], [6 + sw, -20 - w], [-6 + sw, -20 - w], [-13 - w + sw, -16 - w]], tone(i));
    }
    S.vpr(6.5, 8, [[-8, 2], [8, 2], [10 + sw, -15], [-10 + sw, -15]], red, (x, y) => (Math.hypot(((x - sw * 0.6 + 40) % 9) - 4.5, ((y + 40) % 8) - 4) < 1.6 ? gold : red));
    // 裳の重ね
    for (let i = 0; i < 4; i++) S.cyl(0, 0, i * 2, i * 2 + 2, 15 - i * 1.3, 14.4 - i * 1.3, tone(i));
    S.cyl(0, 0, 8, 29, 10, 5.5, purple, (x, y, z) => (y > 0 && Math.abs(x) < 2.6 ? red : purple));
    // 左右の大きな袖
    for (const s of [-1, 1]) {
      S.fpr(-4, 4, [[s * 3, 29], [s * 10, 28], [s * 22, 17 + sw * s * 0.4], [s * 22, 8], [s * 8, 8]], purple, (x, y, z) => {
        const a = Math.abs(x);
        if (a > 18.5) return tone(Math.min(3, Math.floor((a - 18.5))));
        if (z < 16) return tone(Math.max(0, Math.min(3, Math.floor((z - 8) / 2))));
        return Math.hypot(a - 13, z - 20) < 2 ? gold : purple;
      });
    }
    // 重ね襟
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) S.rod([s * (6 - i * 1.6), 3 + i * 1.6, 29], [0, 7.6 + i * 0.3, 19 + i * 1.5], 0.9, 0.9, tone(i));
    // 黒髪と顔
    S.fpr(-9, -4, [[-7, 38], [7, 38], [8, 14], [4, 9], [-4, 9], [-8, 14]], black);
    S.ell(0, -1.6, 37, 8.2, 7.4, 8.4, black);
    S.ell(0, 1.6, 35.4, 6, 5.4, 6.4, skin, (x, y, z) => (z > 38.6 || (z > 37 && Math.abs(x) > 4) ? black : skin));
    const blink = t % 24 < 2;
    for (const s of [-1, 1]) {
      const q = S.proj(s * 2.4, 6.6, 35.6);
      S.dot(q[0], q[1], OUT);
      if (!blink) S.dot(q[0], q[1] + 1, OUT);
      S.dot(q[0] + s, q[1] + 3, hex("#f072a6"));
    }
    const m = S.proj(0, 6.8, 31.6);
    S.dot(m[0], m[1], hex("#d02432"));
    S.ell(0, 0, 45, 3, 3, 2, ramp("#eeb02c"));
    S.ell(0, 0, 48, 1.1, 1.1, 1.4, red);
    // 檜扇
    const a0 = 0.05 * Math.sin(ph), fan = [[0, 14]];
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.16 + 0.085 * i) + a0; fan.push([Math.cos(a) * 12, 14 + Math.sin(a) * 12]); }
    S.fpr(11, 12.6, fan, ramp("#f4d097", 0.3), (x, y, z) => {
      if (Math.hypot(x + 3.5, z - 22) < 2) return ramp("#f072a6");
      if (Math.hypot(x - 4, z - 21) < 1.6) return red;
      const a = Math.atan2(z - 14, x);
      return Math.floor(a * 9) & 1 ? ramp("#dfae70", 0.3) : ramp("#fff0c4", 0.3);
    });
    S.ell(0, 12, 13.6, 2.2, 1.8, 1.8, skin);
    const q = S.proj(-22 + lit * 14, 6, 14 + (lit % 2) * 22);
    S.spark(q[0], q[1], t % 6 < 3 ? 2 : 1, hex("#ffd84a"));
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
return junihitoe_iso;
},
function(){
const wetsuit_iso = (() => {
  // ウェットスーツ　12fps・48コマ（アイソメトリック立体）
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
  const black = ramp("#3a364e"), blue = ramp("#3d86e0"), silver = ramp("#9fa9c4"), wood = ramp("#c8793e");
  const gloss = ramp("#8894c8", 0.4);
  function build(t) {
    const sweep = -40 + (t % 48) * 2.6;
    const shine = (x, z, r) => (Math.abs(x + z - sweep - 10) < 2 ? gloss : r);
    // ハンガー
    S.chain([[0, 0, 50], [0, 0, 53], [3.5, 0, 55], [3.5, 0, 58.5], [0, 0, 60], [-3.5, 0, 58]], 1, 1, silver);
    S.chain([[-12, 0, 41], [0, 0, 49.5], [12, 0, 41]], 1.5, 1.5, wood);
    // 胴
    S.ell(0, 0, 34, 11.5, 6, 13, black, (x, y, z) => shine(x, z, Math.abs(Math.abs(x) - 6 - (z - 34) * (z - 34) / 40) < 1.2 ? blue : black));
    S.ell(0, 0, 22, 9.5, 5.4, 7, black, (x, y, z) => shine(x, z, z > 22 && z < 24.6 ? blue : black));
    S.cyl(0, 0, 44, 48, 4.6, 4.2, blue);
    for (const s of [-1, 1]) {
      // 脚
      S.rod([s * 5, 0, 22], [s * 7.5, 0, 2], 4.8, 3.3, black, (x, y, z) => (Math.abs(y) < 0.9 || Math.abs(z - 13) < 1.3 ? blue : black));
      S.cyl(s * 7.5, 0, 0, 3.5, 3.8, 3.8, blue);
      // 腕
      S.rod([s * 9, 0, 43], [s * 18, 0, 22], 4.4, 2.9, black, (x, y, z) => (Math.abs(z - 9) < 1.2 ? blue : black));
      S.rod([s * 17.4, 0, 23.4], [s * 18.6, 0, 20.6], 3.3, 3.3, blue);
    }
    // 前ファスナー
    for (let z = 28; z <= 45; z++) { const q = S.proj(0, 6.2 * Math.sqrt(Math.max(0, 1 - (z - 34) * (z - 34) / 169)), z); S.dot(q[0], q[1], hex(z % 3 ? "#9fa9c4" : "#cfd8ea")); }
    const zt = S.proj(0, 5, 45);
    S.blob(zt[0], zt[1] + 1, 1, WHITE);
    // 滑り落ちる水滴
    for (const [x, z, d] of [[-7, 40, 0], [6, 34, 17], [-2, 28, 31], [7, 17, 9], [-6, 13, 24], [14, 34, 39]]) {
      const u = (t + d) % N, q = S.proj(x, x === 14 ? 4 : 6, z - Math.max(0, u - 16) / 3);
      S.dot(q[0], q[1], WHITE);
      S.dot(q[0], q[1] + 1, hex("#86e2e2"));
      if (u > 16) S.dot(q[0], q[1] - 2, hex("#48bccb"));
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
return wetsuit_iso;
},
function(){
const playing_card_tower_iso = (() => {
  // トランプタワー　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 56;
  const white = ramp("#e8ecfa", 0.35), red = ramp("#d8303c"), blue = ramp("#356ccc");
  function build(t) {
    const lift = t >= 28 && t < 42 ? 7 * Math.sin((t - 28) * Math.PI / 14) : 0;
    const since = (t - 42 + N) % N;
    const amp = since < 30 ? 2.6 * (1 - since / 30) * Math.sin(since * TAU / 10) : 0;
    const sx = (x, z) => x + amp * z / 42;
    const back = (main, z0, z1) => (x, y, z) => {
      if (Math.abs(y) > 5.6 || z < z0 + 0.8 || z > z1 - 0.8) return edge;
      if (Math.abs(y) > 4.2 || z < z0 + 2.2 || z > z1 - 2.2) return white;
      return (Math.floor((y + z + 60) / 2) + Math.floor((y - z + 60) / 2)) % 3 === 0 ? white : main;
    };
    const edge = ramp("#8e94c0", 0.4);
    const lean = (xa, za, xb, zb, c) => S.fpr(-6.5, 6.5, [[sx(xa - 0.9, za), za], [sx(xa + 0.9, za), za], [sx(xb + 0.9, zb), zb], [sx(xb - 0.9, zb), zb]], c, back(c, za, zb));
    const house = (x, z, main, other) => {
      lean(x - 6.5, z, x - 0.6, z + 13, main);
      lean(x + 6.5, z, x + 0.6, z + 13, other);
    };
    const floor = (xa, xb, z, c) => S.box(sx((xa + xb) / 2, z), 0, z, (xb - xa) / 2, 6.5, 0.8, c,
      (x, y) => (Math.abs(y) > 5 || Math.abs(x - sx((xa + xb) / 2, z)) > (xb - xa) / 2 - 1.5 ? white : (Math.floor((x + y + 60) / 2) % 2 ? c : white)));
    house(-17, 0, red, blue);
    house(0, 0, blue, red);
    house(17, 0, red, blue);
    floor(-18, -0.4, 13.8, blue);
    floor(0.4, 18, 13.8, red);
    house(-8.5, 14.6, blue, red);
    house(8.5, 14.6, red, blue);
    floor(-9.5, 9.5, 28.4, red);
    house(0, 29.2 + lift, blue, red);
    const gold = hex("#ffd84a");
    if (lift > 1) for (const s of [-1, 1]) { const q = S.proj(s * 10, 0, 40 + lift); S.spark(q[0], q[1], 1, gold); }
    if (since > 2 && since < 14) for (const s of [-1, 1]) S.line(S.proj(s * 13, 0, 36), S.proj(s * 16, 0, 28), hex("#cfd8ea"));
    if (t % 16 < 6) S.spark(62, 20, t % 16 < 3 ? 2 : 1, gold);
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
return playing_card_tower_iso;
},
function(){
const hopping_pogo_iso = (() => {
  // ホッピング　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 68;
  const red = ramp("#d82c36"), silver = ramp("#aab4d0"), black = ramp("#403b53"), dk = ramp("#6f7999");
  function build(t) {
    const u = (t % 24) / 24;
    const air = u > 0.45 ? Math.sin((u - 0.45) / 0.55 * Math.PI) : 0;
    const comp = u <= 0.45 ? 7 * Math.sin(u / 0.45 * Math.PI) : 0;
    const tip = 6 * air;
    const foot = tip + 27 - comp, top = foot + 21;
    // ゴム足と下の軸
    S.cyl(0, 0, tip, tip + 4, 4.6, 3, black);
    S.cyl(0, 0, tip + 4, tip + 6, 5.6, 5.6, silver);
    S.cyl(0, 0, tip + 5, foot, 1.8, 1.8, dk);
    // 大きなばね（らせん）
    const z0 = tip + 7, z1 = foot - 2, pts = [];
    for (let i = 0; i <= 30; i++) {
      const a = i * TAU / 10;
      pts.push([Math.cos(a) * 6.8, Math.sin(a) * 6.8, z0 + (z1 - z0) * i / 30]);
    }
    for (let i = 0; i < 30; i++) S.rod(pts[i], pts[i + 1], 1.1, 1.1, silver);
    // 足乗せ
    S.cyl(0, 0, foot - 1.5, foot + 3, 7, 7, silver);
    for (const s of [-1, 1]) S.box(s * 11, 0, foot + 0.5, 6, 4.5, 2, red, (x, y, z) => (z > foot + 2 && Math.abs(x) % 3 < 1 ? black : red));
    // 本体と持ち手
    S.cyl(0, 0, foot + 3, top - 1, 4.2, 4.2, silver);
    S.cyl(0, 0, foot + 7, top - 4, 5.2, 5.2, red, (x, y, z) => (Math.abs(z - foot - 12) < 1 ? silver : red));
    S.rod([-13, 0, top], [13, 0, top], 2.4, 2.4, red);
    S.ell(0, 0, top, 4.2, 4.2, 4, red);
    for (const s of [-1, 1]) {
      S.rod([s * 10, 0, top], [s * 17, 0, top], 3.2, 3.2, black, (x, y, z) => (Math.abs(z - 2) < 0.6 || Math.abs(z - 5) < 0.6 ? dk : black));
      S.ell(s * 17, 0, top, 2.4, 2.4, 2.4, black);
    }
    if (tip > 3) for (const [x, y] of [[-8, 4], [0, 7], [7, -3]]) S.line(S.proj(x, y, tip + 2), S.proj(x, y, tip - 4), hex("#9fa9c4"));
    if (u < 0.12) {
      const c = hex("#dfae70");
      for (const s of [-1, 1]) {
        S.line(S.proj(s * 8, -s * 8, 1), S.proj(s * 12, -s * 12, 4), c);
        S.line(S.proj(s * 9, -s * 9, -1), S.proj(s * 14, -s * 14, -1), c);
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
return hopping_pogo_iso;
},
function(){
const amidakuji_iso = (() => {
  // あみだくじ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 42;
  const paper = ramp("#f4ecd8", 0.3), side = ramp("#cbbd9c", 0.4), red = ramp("#d02432"), wood = ramp("#a1552c"), gold = ramp("#eeb02c");
  const ink = flat("#4a4668"), path = flat("#ec4a40"), glow = flat("#ffe44c"), cross = flat("#8f93b8");
  const dots = ["#356ccc", "#2f8a44", "#f07a24", "#8246d0"].map(flat);
  const xs = [-10, -3.3, 3.3, 10];
  function build(t) {
    const u = (t + 22) % N, win = u >= 34;
    const rungs = [[0, 17], [2, 21], [1, 27], [0, 34], [2, 37], [1, 42]].map(r => [r[0], -15 + (r[1] - 11) * 0.67]);
    const yy = v => -15 + (v - 11) * 0.67;
    const way = [[0, 11], [0, 17], [1, 17], [1, 27], [2, 27], [2, 37], [3, 37], [3, 47]].map(p => [xs[p[0]], yy(p[1])]);
    const segs = [];
    let dist = Math.min(u, 34) / 34 * 82, pos = way[0];
    for (let i = 1; i < way.length && dist > 0; i++) {
      const a = way[i - 1], b = way[i], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), k = Math.min(1, dist / l);
      pos = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      segs.push([a, pos]);
      dist -= l;
    }
    const near = (x, y, a, b, w) => x >= Math.min(a[0], b[0]) - w && x <= Math.max(a[0], b[0]) + w && y >= Math.min(a[1], b[1]) - w && y <= Math.max(a[1], b[1]) + w;
    S.box(0, 0, 2, 14.5, 19, 2, side, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return side;
      if (segs.some(s => near(x, y, s[0], s[1], 1.1))) return path;
      if (xs.some(v => Math.abs(x - v) < 0.7) && y > -15.5 && y < yy(47)) return ink;
      if (rungs.some(r => Math.abs(y - r[1]) < 0.7 && x > xs[r[0]] && x < xs[r[0] + 1])) return ink;
      for (let i = 0; i < 4; i++) if (Math.hypot(x - xs[i], y + 16.6) < 2) return dots[i];
      if (win && u % 4 < 2 && Math.hypot(x - xs[3], y - 13) < 7) return glow;
      for (const i of [0, 2]) {
        const a = x - xs[i], b = y - 13;
        if (Math.abs(a) < 2.6 && Math.abs(b) < 2.6 && Math.abs(Math.abs(a) - Math.abs(b)) < 0.9) return cross;
      }
      // 星の印
      const a = x - xs[1], b = y - 13.5, rr = Math.hypot(a, b), k = Math.abs((((Math.atan2(b, a) + Math.PI / 2) / (TAU / 5)) % 1 + 1) % 1 - 0.5) * 2;
      if (rr < 1.8 + 3 * k * k) return flat("#f8b818");
      return paper;
    });
    // 宝箱
    const cx = xs[3];
    S.box(cx, 14, 7, 4.2, 3.6, 3, wood, x => (Math.abs(Math.abs(x - cx) - 2.6) < 0.7 ? gold : wood));
    S.box(cx, 14, 11.2, 4.4, 3.8, 1.4, red, x => (Math.abs(Math.abs(x - cx) - 2.6) < 0.7 ? gold : red));
    S.box(cx, 17.8, 8.6, 1.2, 0.5, 1.4, gold);
    if (win) {
      const q = S.proj(cx - 2, 8, 17), r = S.proj(cx + 6, 17, 10);
      S.spark(q[0], q[1], u % 4 < 2 ? 3 : 2, hex("#eeb02c"));
      S.spark(r[0], r[1], u % 4 < 2 ? 1 : 2, hex("#eeb02c"));
    } else S.ell(pos[0], pos[1], 6.6, 2.8, 2.8, 2.8, red);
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
return amidakuji_iso;
},
function(){
const electric_blanket_iso = (() => {
  // 電気毛布　12fps・48コマ（アイソメトリック立体）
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
  const plaid = [ramp("#8a1426"), ramp("#c02430"), ramp("#e2504a", 0.4)], cream = ramp("#f4d097", 0.35);
  const white = ramp("#e8ecfa", 0.4), silver = ramp("#9fa9c4"), black = ramp("#403b53");
  function weave(x, y, z) {
    const a = ((Math.floor(x + y * 0 + 100)) % 9) < 3, b = ((Math.floor(y + z * 1.6 + 100)) % 8) < 3;
    if (Math.floor(x + 100) % 9 === 6 || Math.floor(y + z * 1.6 + 100) % 8 === 6) return cream;
    return a && b ? plaid[0] : a || b ? plaid[1] : plaid[2];
  }
  function build(t) {
    const cx = -4, cy = 4;
    const slab = (z0, z1, hx, hy, ox) => {
      const c = 4.5, x = cx + ox, pts = [[x - hx + c, cy - hy], [x + hx - c, cy - hy], [x + hx, cy - hy + c], [x + hx, cy + hy - c], [x + hx - c, cy + hy], [x - hx + c, cy + hy], [x - hx, cy + hy - c], [x - hx, cy - hy + c]];
      S.vpr(z0, z1, pts, plaid[1], (px, py, pz) => weave(px, py, pz));
    };
    slab(0, 7, 16, 14, 0);
    slab(7.6, 14, 15.4, 13.4, -0.4);
    slab(14.6, 20.5, 14.6, 12.6, -0.8);
    // 折り目の端と房
    S.rod([cx - 12, cy + 13, 7.3], [cx + 12, cy + 13, 7.3], 1.2, 1.2, cream);
    for (let x = -11; x <= 11; x += 3.6) S.ell(cx + x, cy + 14.6, 1.4, 1.1, 1.1, 1.8, cream);
    // 操作器と線
    S.chain([[cx + 14, cy - 2, 3], [cx + 20, cy, 1], [18, 3, 1], [19, -4, 1], [16, -10, 2]], 1, 1, black);
    const on = t % 16 < 12;
    S.cyl(15, -12, 0, 6, 6, 6, white, (x, y, z) => (z > 5.4 && Math.hypot(x - 15, y + 12) > 4.4 ? silver : white));
    S.ell(15, -12, 6.6, 2.8, 2.8, 1.8, on ? [hex("#c4501c"), hex("#f07a24"), hex("#ffa23c"), hex("#ffd078"), hex("#fff0c4")] : ramp("#a0501c"));
    if (on) {
      const q = S.proj(15, -12, 8);
      for (const [a, b] of [[-5, -1], [5, -1], [0, -5]]) S.line([q[0] + a, q[1] + b], [q[0] + a * 1.4, q[1] + b * 1.4], hex("#f07a24"));
    }
    // 立ち昇る温かい波線
    const cols = [hex("#f07a24"), hex("#ffa23c"), hex("#ffd078")];
    for (let i = 0; i < 3; i++) {
      const rise = (t + i * 5) % 12, b = S.proj(cx - 10 + i * 10, cy + 2 - i * 4, 23);
      for (let k = 0; k < 13; k++) {
        const y = b[1] - k - Math.floor(rise / 2), x = b[0] + Math.round(2.2 * Math.sin((k + t / 2) * 0.7 + i));
        S.dot(x, y, cols[Math.min(2, Math.floor(k / 4.5))]);
        S.dot(x + 1, y, cols[Math.min(2, Math.floor(k / 4.5))]);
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
return electric_blanket_iso;
},
function(){
const mosquito_zapper_iso = (() => {
  // 電撃殺虫灯　12fps・48コマ（アイソメトリック立体）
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
  const black = ramp("#403b53"), roofC = ramp("#4a4560"), silver = ramp("#9fa9c4");
  const glowA = flat("#5c2c9e"), glowB = flat("#8440cc");
  function build(t) {
    const p = Math.round(1.5 + 1.5 * Math.sin(t * TAU / N * 4));
    const tube = [hex("#6a32b4"), hex("#8a46dc"), hex("#b070ff"), hex(p > 1 ? "#f4e8ff" : "#d8b0ff"), hex("#ffffff")];
    // 受け皿
    S.frustum(0, 3, 9, 9, 13, 13, black);
    S.box(0, 0, 4.6, 15, 15, 1.8, black);
    // 奥の壁（紫の光が脈打つ）
    const wall = (x, y, z) => (Math.hypot((x - y) * 0.7, z - 18) < 9 + p * 1.6 ? glowB : glowA);
    S.box(-12.4, 0, 18, 0.6, 13, 12, glowA, wall);
    S.box(0, -12.4, 18, 13, 0.6, 12, glowA, wall);
    S.layer();
    // 蛍光管
    for (const s of [-1, 1]) {
      S.cyl(s * 4, -s * 4, 9, 27, 3.3, 3.3, tube);
      S.cyl(s * 4, -s * 4, 7, 9.4, 3.8, 3.8, silver);
      S.cyl(s * 4, -s * 4, 26.6, 29, 3.8, 3.8, silver);
    }
    S.layer();
    // 格子
    for (const k of [-4.6, 4.6]) {
      S.box(13, k, 18.5, 0.5, 0.5, 12.5, black);
      S.box(k, 13, 18.5, 0.5, 0.5, 12.5, black);
    }
    S.box(13, 0, 18, 0.6, 13, 0.6, black);
    S.box(0, 13, 18, 13, 0.6, 0.6, black);
    for (const [a, b] of [[13, 13], [13, -13], [-13, 13]]) S.box(a, b, 18.5, 1.3, 1.3, 12.5, black);
    // 屋根と吊り輪
    S.box(0, 0, 31.6, 16.5, 16.5, 1.2, black);
    S.frustum(32.8, 40, 15.5, 15.5, 4.5, 4.5, roofC);
    S.box(0, 0, 41, 3.6, 3.6, 1.2, silver);
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = i * TAU / 12; pts.push([Math.cos(a) * 3.2, -Math.cos(a) * 3.2, 46 + Math.sin(a) * 4]); }
    S.chain(pts, 1, 1, silver);
    // ぱちっと走る青い火花
    const s = t % 12;
    if (s < 4) {
      const i = Math.floor(t / 12) % 4;
      const c = S.proj(...[[15, 5, 22], [6, 15, 13], [14, -5, 12], [-5, 15, 24]][i]);
      const zig = [[-4, -6], [0, -2], [-2, 1], [3, 3], [1, 7]];
      for (let k = 1; k < zig.length; k++) S.line([c[0] + zig[k - 1][0], c[1] + zig[k - 1][1]], [c[0] + zig[k][0], c[1] + zig[k][1]], s < 2 ? WHITE : hex("#a4daff"));
      S.spark(c[0], c[1], s < 2 ? 5 : 2, hex("#4d9eee"));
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
return mosquito_zapper_iso;
},
function(){
const water_flosser_iso = (() => {
  // 口腔洗浄器　12fps・48コマ（アイソメトリック立体）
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

  const OX = 41, OY = 64;
  const white = ramp("#e8ecfa", 0.4), blue = ramp("#356ccc"), silver = ramp("#9fa9c4"), glass = ramp("#c4e4f6", 0.3), water = ramp("#48bccb", 0.4);
  const round = (cx, cy, hx, hy, c) => [[cx - hx + c, cy - hy], [cx + hx - c, cy - hy], [cx + hx, cy - hy + c], [cx + hx, cy + hy - c], [cx + hx - c, cy + hy], [cx - hx + c, cy + hy], [cx - hx, cy + hy - c], [cx - hx, cy - hy + c]];
  function build(t) {
    const cx = -6, cy = 6;
    // 本体
    S.vpr(0, 22, round(cx, cy, 10, 10, 3.5), white);
    S.vpr(17, 20, round(cx, cy, 10.3, 10.3, 3.6), blue);
    // 操作つまみ
    const dial = (x, y, z) => { const r = Math.hypot(x - cx, z - 10); return r < 2.6 ? blue : r < 4.6 ? silver : null; };
    S.box(cx, cy + 10.4, 10, 5, 0.6, 5, silver, dial);
    const q = S.proj(cx, cy + 11, 13);
    S.dot(q[0], q[1], WHITE); S.dot(q[0], q[1] + 1, WHITE);
    const led = S.proj(cx + 10, cy + 3, 8);
    S.blob(led[0], led[1], 1, hex(t % 16 < 10 ? "#d8f27c" : "#77aa2e"));
    // 水タンク
    const wl = 38 + Math.sin(t * TAU / 24) * 1.1;
    S.vpr(22, 42, round(cx, cy, 9, 9, 3), glass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return glass;
      if (Math.abs(x - cx + 5) < 0.8 && z < 40 && z > 25) return flat("#ffffff");
      for (let i = 0; i < 3; i++) if (Math.hypot(x - y - (cx - cy) - (i * 5 - 5), z - 24 - ((t + i * 16) % 48) / 4) < 1.1) return flat("#d6fffa");
      return z < wl - (x - cx) * 0.03 ? (z > wl - 1.6 ? flat("#d6fffa") : water) : glass;
    });
    S.vpr(42, 46, round(cx, cy, 9.6, 9.6, 3.5), white);
    // ホース
    const hose = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, v = 1 - u;
      hose.push([v * v * (cx + 9) + 2 * u * v * 14 + u * u * 9, v * v * (cy + 2) + 2 * u * v * 10 + u * u * -7, v * v * 4 + 2 * u * v * -3 + u * u * 8]);
    }
    S.chain(hose, 1.3, 1.3, silver);
    // 手持ちノズル
    S.cyl(9, -7, 8, 30, 3.8, 3.8, white, (x, y, z) => (Math.abs(z - 16) < 1.6 ? silver : white));
    S.cyl(9, -7, 24, 28, 4.3, 4.3, blue);
    S.ell(9 + 2.6, -7 + 2.6, 19, 1.5, 1.5, 2.2, blue);
    S.cyl(9, -7, 30, 34, 3, 2.4, silver);
    S.chain([[9, -7, 34], [9, -7, 40], [10.5, -8.5, 43], [13, -11, 43]], 1.2, 1, silver);
    // 水流と弾ける泡
    const s = S.proj(13.6, -11.6, 43);
    for (let i = 0; i <= 10; i++) {
      const x = s[0] + i, y = s[1] + Math.round(i * i / 9), k = (i - t * 2 + 200) % 6;
      S.dot(x, y, k < 3 ? WHITE : hex("#48bccb"));
      S.dot(x, y + 1, k < 3 ? hex("#86e2e2") : hex("#2b8ea8"));
    }
    const c = hex("#48bccb");
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 3) % 12;
      const x = s[0] + [9, 4, 10, 6][i], y = s[1] + [14, 14, 6, -4][i];
      if (u < 4) {
        const r = 1 + (u >> 1);
        for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) S.dot(x + a, y + b, c);
        S.dot(x, y, WHITE);
      } else if (u < 8) S.spark(x, y, 2, c);
      else if (u < 10) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) S.dot(x + a, y + b, c);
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
return water_flosser_iso;
},
function(){
const coconut_water_iso = (() => {
  // ココナッツジュース　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 62;
  const husk = ramp("#549a28", 0.55), huskHi = ramp("#82c236", 0.4), pulp = ramp("#fff4dc", 0.25), juice = flat("#bfe4dc");
  const red = ramp("#ec4a40"), white = ramp("#f3f6ff", 0.3), pink = ramp("#f072a6"), yellow = ramp("#f8c820"), leaf = ramp("#77aa2e");
  function build(t) {
    const ph = t * TAU / N, d = 1.2 * Math.sin(ph * 2), dx = d, dy = -d;
    // 若い椰子の実（上を平らに切る）
    S.ell(dx, dy, 18, 18, 18, 20, husk, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x - dx, y - dy);
      if (z > 31.3) return r < 5 ? flat("#ffffff") : r < 8.5 ? juice : r < 11.5 ? pulp : huskHi;
      const a = Math.atan2(y - dy, x - dx);
      return Math.abs((a * 5 / TAU + 10) % 1 - 0.5) < 0.05 ? huskHi : husk;
    }, 31.5);
    // 縞ストロー（透明な汁が昇る）
    const run = (t * 2) % 24;
    const stripe = base => (x, y, z) => {
      const u = base + z;
      if (Math.abs(u - run * 1.5) < 2.6) return flat(u < run * 1.5 ? "#86e2e2" : "#ffffff");
      return Math.floor((u + Math.atan2(y, x) * 2) / 4) & 1 ? red : white;
    };
    S.rod([dx + 1, dy - 1, 30], [dx + 6, dy - 7, 49], 2, 2, red, stripe(0));
    S.rod([dx + 6, dy - 7, 49], [dx + 13, dy - 14, 50], 2, 2, red, stripe(20));
    S.ell(dx + 6, dy - 7, 49, 2, 2, 2, white);
    // 蘭の花
    const c = [dx - 3, dy + 17, 27];
    S.rod([c[0], c[1], c[2] - 1], [c[0] - 9, c[1] + 1, c[2] - 8], 2.6, 0.6, leaf);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + i * TAU / 5 + 0.1 * Math.sin(ph);
      S.ell(c[0] + Math.cos(a) * 5, c[1] + 0.6, c[2] + Math.sin(a) * 5, 3.6, 2.2, 3.6, pink, (x, y, z) => (Math.hypot(x - c[0], z - c[2]) < 4 ? ramp("#cf4a86") : pink));
    }
    S.ell(c[0], c[1] + 2.6, c[2], 2.2, 1.6, 2.2, yellow);
    const q = S.proj(c[0], c[1] + 4, c[2]);
    S.dot(q[0], q[1], hex("#d02432"));
    if (t % 16 < 8) { const g = S.proj(dx + 16, dy + 6, 24); S.spark(g[0], g[1], t % 16 < 4 ? 2 : 1, hex("#bde660")); }
    if (run > 16) { const g = S.proj(dx + 15, dy - 16, 52); S.spark(g[0], g[1], 1, hex("#86e2e2")); }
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
return coconut_water_iso;
}
]);
